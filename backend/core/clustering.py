from sklearn.cluster import DBSCAN
import numpy as np

class SemanticClustering:
    def detect_clusters(self, embeddings, student_ids):
        """DBSCAN clustering for collaboration detection"""
        db = DBSCAN(eps=0.25, min_samples=2, metric='cosine')
        labels = db.fit_predict(embeddings)
        
        clusters = {}
        for idx, label in enumerate(labels):
            if label == -1:
                continue
            if label not in clusters:
                clusters[label] = []
            clusters[label].append(student_ids[idx])
        
        return clusters
