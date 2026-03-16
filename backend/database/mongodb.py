from pymongo import MongoClient
from config import settings
from bson import ObjectId

class Database:
    def __init__(self):
        self.client = MongoClient(settings.MONGODB_URL)
        self.db = self.client[settings.DATABASE_NAME]
        
        # Collections
        self.submissions = self.db['submissions']
        self.similarity_pairs = self.db['similarity_pairs']
        self.embedding_cache = self.db['embedding_cache']
        self.reports = self.db['reports']
        
        # Create indexes
        self._create_indexes()
    
    def _create_indexes(self):
        """Create database indexes for performance"""
        try:
            self.submissions.create_index('batch_id')
            self.submissions.create_index('student_name')
            self.submissions.create_index('submitted_at')
            self.similarity_pairs.create_index([('student_a', 1), ('student_b', 1)])
            self.embedding_cache.create_index('_id')
        except Exception as e:
            print(f"Index creation warning: {e}")
    
    def get_submission(self, submission_id):
        """Get submission by ID"""
        try:
            if isinstance(submission_id, str):
                submission_id = ObjectId(submission_id)
            return self.submissions.find_one({'_id': submission_id})
        except Exception as e:
            print(f"Error getting submission: {e}")
            return None
    
    def store_similarity_pair(self, student_a, student_b, score):
        """Store similarity pair"""
        self.similarity_pairs.insert_one({
            'student_a': student_a,
            'student_b': student_b,
            'similarity_score': score
        })
