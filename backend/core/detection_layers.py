from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
from transformers import pipeline
import numpy as np
from config import settings

class DetectionLayers:
    def __init__(self):
        self.tfidf = TfidfVectorizer(ngram_range=(1, 3))
        self.sbert = None
        self.nli = None
    
    def _load_sbert(self):
        """Lazy load SBERT model"""
        if self.sbert is None:
            self.sbert = SentenceTransformer(settings.SBERT_MODEL)
        return self.sbert
    
    def _load_nli(self):
        """Lazy load NLI model"""
        if self.nli is None:
            self.nli = pipeline('text-classification', 
                               model=settings.NLI_MODEL,
                               device=-1)  # CPU
        return self.nli
    
    def layer1_exact_match(self, text1, text2):
        """TF-IDF exact matching - Layer 1"""
        try:
            # Vectorize both texts
            vectors = self.tfidf.fit_transform([text1, text2])
            similarity = cosine_similarity(vectors[0:1], vectors[1:2])[0][0]
            return float(similarity)
        except Exception as e:
            print(f"Layer 1 error: {e}")
            return 0.0
    
    def layer2_semantic(self, text1, text2):
        """SBERT cosine similarity - Layer 2"""
        try:
            model = self._load_sbert()
            embeddings = model.encode([text1, text2])
            similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
            return float(similarity)
        except Exception as e:
            print(f"Layer 2 error: {e}")
            return 0.0
    
    def layer3_nli(self, text1, text2):
        """BERT NLI paraphrase detection - Layer 3"""
        try:
            nli = self._load_nli()
            # Check if text1 entails text2
            result = nli(f"{text1} [SEP] {text2}")
            
            # If entailment, high similarity
            if result[0]['label'].lower() == 'entailment':
                return result[0]['score']
            return 0.0
        except Exception as e:
            print(f"Layer 3 error: {e}")
            return 0.0
    
    def cascade_detection(self, text1, text2):
        """3-layer cascade detection"""
        # Layer 1: Exact match
        layer1_score = self.layer1_exact_match(text1, text2)
        
        if layer1_score > settings.EXACT_MATCH_THRESHOLD:
            return {
                'score': layer1_score,
                'layer': 1,
                'method': 'Exact Match',
                'confidence': 'High'
            }
        
        # Layer 2: Semantic similarity
        layer2_score = self.layer2_semantic(text1, text2)
        
        if layer2_score > settings.SEMANTIC_HIGH_THRESHOLD:
            return {
                'score': layer2_score,
                'layer': 2,
                'method': 'Semantic Similarity',
                'confidence': 'High'
            }
        
        # Layer 3: NLI paraphrase detection (only if ambiguous)
        if layer2_score > settings.SEMANTIC_LOW_THRESHOLD:
            layer3_score = self.layer3_nli(text1, text2)
            
            # Calculate confidence based on layers
            layers_flagged = sum([
                layer1_score > 0.5,
                layer2_score > 0.5,
                layer3_score > 0.5
            ])
            
            confidence = 'High' if layers_flagged >= 3 else 'Medium' if layers_flagged == 2 else 'Low'
            
            return {
                'score': max(layer1_score, layer2_score, layer3_score),
                'layer': 3,
                'method': 'Paraphrase Detection',
                'confidence': confidence,
                'layer_scores': {
                    'layer1': layer1_score,
                    'layer2': layer2_score,
                    'layer3': layer3_score
                }
            }
        
        return {
            'score': max(layer1_score, layer2_score),
            'layer': 2,
            'method': 'Original',
            'confidence': 'High'
        }
