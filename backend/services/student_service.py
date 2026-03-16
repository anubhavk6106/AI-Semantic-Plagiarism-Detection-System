from database.mongodb import Database
from core.clustering import SemanticClustering
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from config import settings
import numpy as np

class StudentService:
    def __init__(self):
        self.db = Database()
        self.clustering = SemanticClustering()
        self.model = None
    
    def _load_model(self):
        if self.model is None:
            self.model = SentenceTransformer(settings.SBERT_MODEL)
        return self.model
    
    async def batch_compare(self, batch_id):
        """Compare all students in a batch"""
        # Get all submissions in batch
        submissions = list(self.db.submissions.find({'batch_id': batch_id}))
        
        if len(submissions) < 2:
            return {"pairs": [], "clusters": []}
        
        model = self._load_model()
        
        # Generate embeddings for each submission
        embeddings = []
        student_ids = []
        
        for sub in submissions:
            text = sub.get('text', '')
            embedding = model.encode(text)
            embeddings.append(embedding)
            student_ids.append(str(sub['_id']))
        
        # Calculate pairwise similarities
        pairs = []
        embeddings_array = np.array(embeddings)
        similarity_matrix = cosine_similarity(embeddings_array)
        
        for i in range(len(submissions)):
            for j in range(i + 1, len(submissions)):
                similarity = similarity_matrix[i][j]
                
                if similarity > 0.6:  # Threshold
                    # Determine direction based on submission time
                    sub_i = submissions[i]
                    sub_j = submissions[j]
                    
                    if sub_i['submitted_at'] < sub_j['submitted_at']:
                        source = student_ids[j]
                        target = student_ids[i]
                    else:
                        source = student_ids[i]
                        target = student_ids[j]
                    
                    pair = {
                        'student_a': source,
                        'student_b': target,
                        'similarity_score': float(similarity)
                    }
                    
                    pairs.append(pair)
                    
                    # Store in database
                    self.db.store_similarity_pair(source, target, float(similarity))
        
        # Detect clusters
        clusters = self.clustering.detect_clusters(embeddings_array, student_ids)
        
        return {
            "pairs": pairs,
            "clusters": clusters,
            "total_submissions": len(submissions)
        }
