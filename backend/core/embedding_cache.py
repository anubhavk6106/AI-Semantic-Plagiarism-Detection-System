import hashlib
from pymongo import MongoClient

class EmbeddingCache:
    def __init__(self, db):
        self.cache = db['embedding_cache']
        self.cache.create_index('_id')
    
    def get_embedding(self, sentence, model):
        """Hash-based embedding cache"""
        key = hashlib.sha256(sentence.encode()).hexdigest()
        cached = self.cache.find_one({'_id': key})
        
        if cached:
            self.cache.update_one({'_id': key}, {'$inc': {'hit_count': 1}})
            return cached['embedding']
        
        embedding = model.encode(sentence).tolist()
        self.cache.insert_one({
            '_id': key,
            'sentence': sentence,
            'embedding': embedding,
            'hit_count': 0
        })
        return embedding
