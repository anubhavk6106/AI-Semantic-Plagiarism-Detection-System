from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from core.detection_layers import DetectionLayers
from core.vector_search import VectorSearch
from core.embedding_cache import EmbeddingCache
from database.mongodb import Database
from utils.text_processor import TextProcessor
from utils.source_credibility import SourceCredibility
from utils.ai_feedback import AIFeedback
from config import settings
import numpy as np
import re


class PlagiarismDetector:

    def __init__(self):
        self.detector = DetectionLayers()
        self.db = Database()
        self.text_processor = TextProcessor()
        self.vector_search = VectorSearch()
        self.cache = EmbeddingCache(self.db.db)
        self.model = None

    def _load_model(self):
        if self.model is None:
            print("Loading SBERT model...")
            self.model = SentenceTransformer(settings.SBERT_MODEL)
        return self.model

    def _build_corpus_from_submissions(self, exclude_id: str):
        """
        Build the search corpus from all OTHER submissions in MongoDB.
        This ensures detection works even without running populate_corpus.py.
        Returns list of (sentence, source_label) tuples.
        """
        from bson import ObjectId
        corpus_sentences = []
        corpus_meta = []

        other_submissions = list(
            self.db.submissions.find(
                {'_id': {'$ne': ObjectId(exclude_id)}, 'text': {'$exists': True, '$ne': ''}},
                {'text': 1, 'student_name': 1, '_id': 1}
            ).limit(50)  # cap to avoid memory issues
        )

        for sub in other_submissions:
            sents = self.text_processor.tokenize_sentences(sub.get('text', ''))
            name = sub.get('student_name', 'Unknown')
            sub_id = str(sub['_id'])
            for s in sents:
                corpus_sentences.append(s)
                corpus_meta.append({'url': f'submission://{sub_id}', 'student': name})

        return corpus_sentences, corpus_meta

    def _get_corpus_count(self):
        return self.vector_search.corpus_count()

    async def analyze(self, submission_id):
        submission = self.db.get_submission(submission_id)
        if not submission:
            return {"error": "Submission not found"}

        text = submission.get("text", "")
        print(f"[Detector] Text length: {len(text)} chars")

        sentences = self.text_processor.tokenize_sentences(text)
        print(f"[Detector] Sentences: {len(sentences)}")

        language = self.text_processor.detect_language(text)
        model = self._load_model()

        # ── Step 1: Check if corpus has data; if not, build from other submissions ──
        corpus_count = self._get_corpus_count()
        print(f"[Detector] Corpus size before: {corpus_count}")

        if corpus_count == 0:
            print("[Detector] Corpus empty — building from other submissions in DB...")
            corpus_sentences, corpus_meta = self._build_corpus_from_submissions(submission_id)

            if corpus_sentences:
                corpus_embeddings = model.encode(corpus_sentences, convert_to_numpy=True)
                self.vector_search.add_to_corpus(corpus_sentences, corpus_embeddings, corpus_meta)
                print(f"[Detector] Added {len(corpus_sentences)} sentences from other submissions")
            else:
                print("[Detector] No other submissions found — running self-comparison mode")

        # ── Step 2: If still empty (first-ever upload), do self-comparison ──
        corpus_count = self._get_corpus_count()

        if corpus_count == 0:
            # Self-comparison: compare each sentence against all other sentences
            # in the same document to detect internal repetition / copy-paste
            return await self._self_compare(submission_id, sentences, model, language, text)

        # ── Step 3: Normal corpus-based detection ──
        embeddings = model.encode(sentences, convert_to_numpy=True)

        flagged_sentences = []
        layer_stats = {"layer1": 0, "layer2": 0, "layer3": 0}

        for idx, (sentence, embedding) in enumerate(zip(sentences, embeddings)):
            try:
                results = self.vector_search.search(embedding, k=3)
                documents = results.get("documents", [[]])

                if not documents or not documents[0]:
                    continue

                for i, matched_text in enumerate(documents[0]):
                    if matched_text.strip() == sentence.strip():
                        continue  # skip exact self-match

                    detection = self.detector.cascade_detection(sentence, matched_text)
                    print(f"[Detector] Sentence {idx}: score={detection['score']:.3f} method={detection['method']}")

                    if detection["score"] > settings.SEMANTIC_LOW_THRESHOLD:
                        metadata = results.get("metadatas", [[{}]])[0][i]
                        source_url = metadata.get("url", "Unknown")
                        student_name = metadata.get("student", "")

                        # Format source label nicely
                        if source_url.startswith("submission://"):
                            display_source = f"Student submission: {student_name}" if student_name else source_url
                        else:
                            display_source = source_url

                        credibility = SourceCredibility.rank(source_url)
                        feedback = AIFeedback.generate_feedback(sentence, display_source, detection["confidence"])

                        flagged_sentences.append({
                            "id": idx + 1,
                            "text": sentence,
                            "score": round(detection["score"] * 100, 2),
                            "confidence": detection["confidence"],
                            "layer": detection["layer"],
                            "method": detection["method"],
                            "matched_text": matched_text,
                            "source": display_source,
                            "sourceUrl": source_url if not source_url.startswith("submission://") else "",
                            "sourceRef": source_url,   # always keep raw ref for network graph
                            "credibility": credibility,
                            "suggestion": feedback["rewrite"]
                        })

                        layer_stats[f"layer{detection['layer']}"] += 1
                        break  # one match per sentence is enough

            except Exception as e:
                print(f"[Detector] Error on sentence {idx}: {e}")

        # ── Step 4: Also add THIS submission's sentences to corpus for future checks ──
        try:
            sub_embeddings = model.encode(sentences, convert_to_numpy=True)
            sub_meta = [{'url': f'submission://{submission_id}', 'student': submission.get('student_name', '')}
                        for _ in sentences]
            self.vector_search.add_to_corpus(sentences, sub_embeddings, sub_meta)
            print(f"[Detector] Added {len(sentences)} sentences from current submission to corpus")
        except Exception as e:
            print(f"[Detector] Warning: could not add to corpus: {e}")

        total_sentences = len(sentences)
        overall_score = (len(flagged_sentences) / total_sentences * 100) if total_sentences > 0 else 0

        high_count = sum(1 for s in flagged_sentences if s["confidence"] == "High")
        overall_confidence = "High" if (flagged_sentences and high_count > len(flagged_sentences) / 2) else "Medium"

        sections = self._compute_sections(text, flagged_sentences, total_sentences)

        return {
            "submission_id": submission_id,
            "overall_score": round(overall_score, 2),
            "confidence": overall_confidence,
            "total_sentences": total_sentences,
            "flagged_sentences": flagged_sentences,
            "layer_stats": layer_stats,
            "sections": sections,
            "language": language
        }

    async def _self_compare(self, submission_id, sentences, model, language, text):
        """
        Fallback when corpus is empty (first upload ever).
        Compares sentences within the document using SBERT cosine similarity
        to detect internal repetition, then adds them to corpus for future use.
        """
        print("[Detector] Running self-comparison (first upload)")
        flagged_sentences = []
        layer_stats = {"layer1": 0, "layer2": 0, "layer3": 0}

        if len(sentences) < 2:
            embeddings = model.encode(sentences, convert_to_numpy=True)
            meta = [{'url': f'submission://{submission_id}', 'student': ''}  for _ in sentences]
            self.vector_search.add_to_corpus(sentences, embeddings, meta)
            return self._build_result(submission_id, 0, "Medium", len(sentences), [], layer_stats, text, None, language)

        embeddings = model.encode(sentences, convert_to_numpy=True)
        sim_matrix = cosine_similarity(embeddings)

        for i, sentence in enumerate(sentences):
            best_score = 0.0
            best_match = ""
            for j, other in enumerate(sentences):
                if i == j:
                    continue
                score = float(sim_matrix[i][j])
                if score > best_score:
                    best_score = score
                    best_match = other

            if best_score > settings.SEMANTIC_LOW_THRESHOLD:
                layer = 1 if best_score > settings.EXACT_MATCH_THRESHOLD else 2
                confidence = "High" if best_score > settings.SEMANTIC_HIGH_THRESHOLD else "Medium"
                flagged_sentences.append({
                    "id": i + 1,
                    "text": sentence,
                    "score": round(best_score * 100, 2),
                    "confidence": confidence,
                    "layer": layer,
                    "method": "Internal Similarity",
                    "matched_text": best_match,
                    "source": "Internal document repetition",
                    "sourceUrl": "",
                    "credibility": "N/A",
                    "suggestion": AIFeedback.generate_feedback(sentence, "internal", confidence)["rewrite"]
                })
                layer_stats[f"layer{layer}"] += 1

        # Add to corpus for future uploads
        meta = [{'url': f'submission://{submission_id}', 'student': ''} for _ in sentences]
        self.vector_search.add_to_corpus(sentences, embeddings, meta)

        total = len(sentences)
        overall_score = (len(flagged_sentences) / total * 100) if total > 0 else 0
        high_count = sum(1 for s in flagged_sentences if s["confidence"] == "High")
        overall_confidence = "High" if (flagged_sentences and high_count > len(flagged_sentences) / 2) else "Medium"
        sections = self._compute_sections(text, flagged_sentences, total)

        return self._build_result(submission_id, overall_score, overall_confidence, total, flagged_sentences, layer_stats, text, sections, "en")

    def _compute_sections(self, text, flagged_sentences, total_sentences):
        sections = self.text_processor.extract_sections(text)
        text_lower = text.lower()
        section_patterns = {
            'Introduction': r'(introduction|abstract)',
            'Literature Review': r'(literature review|related work|background)',
            'Methodology': r'(methodology|methods|approach)',
            'Results': r'(results|findings|experiments)',
            'Conclusion': r'(conclusion|summary|discussion)',
        }
        if flagged_sentences and total_sentences > 0:
            base_score = round((len(flagged_sentences) / total_sentences) * 100, 1)
            for name, pattern in section_patterns.items():
                score = base_score if re.search(pattern, text_lower) else 0
                sections[name]['score'] = score
                sections[name]['status'] = 'Warning' if score > 50 else 'Caution' if score > 20 else 'Safe'
        return sections

    def _build_result(self, submission_id, overall_score, confidence, total_sentences,
                      flagged_sentences, layer_stats, text, sections=None, language="en"):
        if sections is None:
            sections = self._compute_sections(text, flagged_sentences, total_sentences)
        return {
            "submission_id": submission_id,
            "overall_score": round(overall_score, 2),
            "confidence": confidence,
            "total_sentences": total_sentences,
            "flagged_sentences": flagged_sentences,
            "layer_stats": layer_stats,
            "sections": sections,
            "language": language
        }

    async def get_network_graph(self, batch_id=None):
        """
        Build a DIRECTED network graph showing who copied from whom and how much.

        Edge direction: source → target means source copied FROM target.
        Edge data includes:
          - similarity: fraction (0-1) of source's sentences that matched target
          - copied_count: number of sentences source copied from target
          - copied_sentences: list of {text, score, matched_text} for the panel
        """
        query = {'status': 'completed'}
        if batch_id:
            query['batch_id'] = batch_id

        submissions = list(self.db.submissions.find(
            query,
            {'_id': 1, 'student_name': 1, 'plagiarism_score': 1,
             'submitted_at': 1, 'batch_id': 1, 'analysis_result': 1,
             'total_sentences': 1}
        ))

        if len(submissions) < 2:
            return {"nodes": [], "edges": []}

        nodes = {}
        # directed_edges[copier_id][source_id] = list of matched sentence dicts
        directed_edges = {}

        for sub in submissions:
            sid = str(sub['_id'])
            score = sub.get('plagiarism_score') or 0
            submitted = sub.get('submitted_at', '')
            if hasattr(submitted, 'isoformat'):
                submitted = submitted.isoformat()

            nodes[sid] = {
                "id": sid,
                "name": sub.get('student_name', f'Student {sid[:6]}'),
                "score": round(score, 1),
                "batch_id": sub.get('batch_id', ''),
                "submitted": str(submitted),
                "total_sentences": sub.get('total_sentences') or 1
            }

        # Build directed edges from flagged_sentences
        # Each flagged sentence has sourceRef = submission://<original_author_id>
        # So: current submission (copier) → source submission (original)
        for sub in submissions:
            copier_id = str(sub['_id'])
            analysis = sub.get('analysis_result') or {}
            flagged = analysis.get('flagged_sentences') or []
            total = sub.get('total_sentences') or max(len(flagged), 1)

            for fs in flagged:
                # Try sourceRef first (new field), fall back to sourceUrl for old data
                source_url = fs.get('sourceRef', '') or fs.get('sourceUrl', '') or ''
                if not source_url.startswith('submission://'):
                    continue

                original_id = source_url.replace('submission://', '')
                if original_id not in nodes or original_id == copier_id:
                    continue

                if copier_id not in directed_edges:
                    directed_edges[copier_id] = {}
                if original_id not in directed_edges[copier_id]:
                    directed_edges[copier_id][original_id] = []

                directed_edges[copier_id][original_id].append({
                    "text": fs.get('text', ''),
                    "score": fs.get('score', 0),
                    "matched_text": fs.get('matched_text', '')
                })

        # ── Fallback: if no edges found from sourceRef, compute pairwise SBERT similarity ──
        # This handles old submissions analyzed before the sourceRef field was added.
        if not directed_edges:
            print("[NetworkGraph] No sourceRef edges found — computing pairwise SBERT similarity")
            model = self._load_model()
            sub_list = list(submissions)  # already fetched above

            # Fetch text for each submission
            texts = {}
            for sub in sub_list:
                sid = str(sub['_id'])
                full = self.db.get_submission(sid)
                texts[sid] = full.get('text', '') if full else ''

            sid_list = [str(s['_id']) for s in sub_list]
            for i in range(len(sid_list)):
                for j in range(i + 1, len(sid_list)):
                    a_id, b_id = sid_list[i], sid_list[j]
                    text_a = texts.get(a_id, '')
                    text_b = texts.get(b_id, '')
                    if not text_a or not text_b:
                        continue

                    sents_a = self.text_processor.tokenize_sentences(text_a)
                    sents_b = self.text_processor.tokenize_sentences(text_b)
                    if not sents_a or not sents_b:
                        continue

                    emb_a = model.encode(sents_a, convert_to_numpy=True)
                    emb_b = model.encode(sents_b, convert_to_numpy=True)
                    sim_matrix = cosine_similarity(emb_a, emb_b)

                    threshold_val = settings.SEMANTIC_LOW_THRESHOLD
                    matched_a = []  # sentences in A that match something in B
                    matched_b = []

                    for ai, row in enumerate(sim_matrix):
                        best_j = int(np.argmax(row))
                        best_score = float(row[best_j])
                        if best_score > threshold_val:
                            matched_a.append({
                                "text": sents_a[ai],
                                "score": round(best_score * 100, 2),
                                "matched_text": sents_b[best_j]
                            })

                    for bi, col in enumerate(sim_matrix.T):
                        best_i = int(np.argmax(col))
                        best_score = float(col[best_i])
                        if best_score > threshold_val:
                            matched_b.append({
                                "text": sents_b[bi],
                                "score": round(best_score * 100, 2),
                                "matched_text": sents_a[best_i]
                            })

                    # Determine direction: whoever has more matched sentences is the "copier"
                    if matched_a or matched_b:
                        if len(matched_a) >= len(matched_b):
                            copier, original, matches = a_id, b_id, matched_a
                        else:
                            copier, original, matches = b_id, a_id, matched_b

                        if copier not in directed_edges:
                            directed_edges[copier] = {}
                        directed_edges[copier][original] = matches[:10]

        # Convert to edge list with real similarity %
        edges = []
        seen_pairs = set()

        for copier_id, sources in directed_edges.items():
            total_sentences = nodes[copier_id]['total_sentences']
            for original_id, matches in sources.items():
                copied_count = len(matches)
                # similarity = fraction of copier's sentences that came from this source
                similarity = round(copied_count / max(total_sentences, 1), 3)

                edges.append({
                    "source": copier_id,          # who copied
                    "target": original_id,         # copied from whom
                    "similarity": similarity,
                    "copied_count": copied_count,
                    "total_sentences": total_sentences,
                    "copied_sentences": matches[:10]  # cap for payload size
                })
                seen_pairs.add(tuple(sorted([copier_id, original_id])))

        # Also pull from similarity_pairs collection (from batch compare)
        sp_query = {}
        if batch_id:
            sp_query['batch_id'] = batch_id
        stored_pairs = list(self.db.similarity_pairs.find(sp_query))
        for pair in stored_pairs:
            sa = str(pair.get('student_a', ''))
            sb = str(pair.get('student_b', ''))
            sim = float(pair.get('similarity_score', 0))
            pair_key = tuple(sorted([sa, sb]))
            if pair_key in seen_pairs:
                continue
            seen_pairs.add(pair_key)
            for sid in [sa, sb]:
                if sid and sid not in nodes:
                    sub = self.db.get_submission(sid) or {}
                    score = sub.get('plagiarism_score') or 0
                    submitted = sub.get('submitted_at', '')
                    if hasattr(submitted, 'isoformat'):
                        submitted = submitted.isoformat()
                    nodes[sid] = {
                        "id": sid,
                        "name": sub.get('student_name', f'Student {sid[:6]}'),
                        "score": round(score, 1),
                        "batch_id": sub.get('batch_id', ''),
                        "submitted": str(submitted),
                        "total_sentences": 1
                    }
            if sa and sb:
                edges.append({
                    "source": sa,
                    "target": sb,
                    "similarity": round(sim / 100.0 if sim > 1 else sim, 3),
                    "copied_count": 0,
                    "total_sentences": 0,
                    "copied_sentences": []
                })

        # Only include nodes that have at least one edge
        connected_ids = set()
        for e in edges:
            connected_ids.add(e['source'])
            connected_ids.add(e['target'])

        if not edges:
            connected_ids = set(nodes.keys())

        # Remove total_sentences from node payload (frontend doesn't need it)
        final_nodes = []
        for n in nodes.values():
            if n['id'] in connected_ids:
                node_copy = {k: v for k, v in n.items() if k != 'total_sentences'}
                final_nodes.append(node_copy)

        return {
            "nodes": final_nodes,
            "edges": edges
        }
