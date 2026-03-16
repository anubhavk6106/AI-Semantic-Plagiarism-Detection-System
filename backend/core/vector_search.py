import chromadb
import numpy as np
import os
from config import settings

CHROMA_PERSIST_DIR = os.path.join(
    os.path.dirname(__file__), '..', settings.CHROMA_PERSIST_DIR
)

class VectorSearch:
    def __init__(self, use_faiss=False):
        self.use_faiss = use_faiss
        if use_faiss:
            import faiss
            self.faiss = faiss
            self.index = None
            self.corpus_texts = []
        else:
            # Persistent client so corpus survives restarts
            self.client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
            try:
                self.collection = self.client.get_collection('corpus')
            except Exception:
                self.collection = self.client.create_collection('corpus')

    def add_to_corpus(self, texts, embeddings, metadatas=None):
        """Add texts and embeddings to corpus"""
        if self.use_faiss:
            self._add_to_faiss(embeddings, texts)
        else:
            self._add_to_chroma(texts, embeddings, metadatas)

    def corpus_count(self):
        """Return number of documents in corpus"""
        if self.use_faiss:
            return self.index.ntotal if self.index else 0
        return self.collection.count()

    def search(self, query_vector, k=5):
        """Search top-k similar vectors"""
        if self.use_faiss:
            return self._faiss_search(query_vector, k)
        return self._chroma_search(query_vector, k)

    def _add_to_chroma(self, texts, embeddings, metadatas):
        """Add to ChromaDB with unique IDs to avoid duplicates"""
        import hashlib

        if metadatas is None:
            metadatas = [{'url': 'Unknown'} for _ in texts]

        # Use content hash as ID to avoid duplicates
        ids = [hashlib.md5(t.encode()).hexdigest() for t in texts]

        emb_list = embeddings.tolist() if hasattr(embeddings, 'tolist') else embeddings

        # Upsert to handle re-runs without crashing
        self.collection.upsert(
            embeddings=emb_list,
            documents=texts,
            metadatas=metadatas,
            ids=ids
        )

    def _chroma_search(self, query_vec, k):
        """Search in ChromaDB"""
        try:
            count = self.collection.count()
            if count == 0:
                return {'documents': [[]], 'metadatas': [[]], 'distances': [[]]}

            # k cannot exceed number of documents
            k = min(k, count)

            if hasattr(query_vec, 'tolist'):
                query_vec = query_vec.tolist()

            results = self.collection.query(
                query_embeddings=[query_vec],
                n_results=k
            )
            return results
        except Exception as e:
            print(f"ChromaDB search error: {e}")
            return {'documents': [[]], 'metadatas': [[]], 'distances': [[]]}

    def _add_to_faiss(self, embeddings, texts):
        """Add to FAISS index"""
        if self.index is None:
            dimension = embeddings.shape[1]
            self.index = self.faiss.IndexFlatL2(dimension)

        self.index.add(embeddings)
        self.corpus_texts.extend(texts)

    def _faiss_search(self, query_vec, k):
        """Search in FAISS"""
        if self.index is None or self.index.ntotal == 0:
            return {'documents': [[]], 'metadatas': [[]], 'distances': [[]]}

        query_vec = np.array([query_vec]).astype('float32')
        distances, indices = self.index.search(query_vec, k)

        documents = [[self.corpus_texts[i] for i in indices[0] if i < len(self.corpus_texts)]]
        metadatas = [[{'url': 'Unknown'} for _ in indices[0]]]

        return {
            'documents': documents,
            'metadatas': metadatas,
            'distances': distances.tolist()
        }
