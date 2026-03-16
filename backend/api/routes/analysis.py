from fastapi import APIRouter, HTTPException, BackgroundTasks
from services.plagiarism_detector import PlagiarismDetector
from typing import Optional
from pydantic import BaseModel

router = APIRouter()
detector = PlagiarismDetector()

# In-memory settings store (persists for server lifetime)
_current_settings = {
    "exact_match_threshold": 0.95,
    "semantic_high_threshold": 0.70,
    "semantic_low_threshold": 0.40,
}

class DetectionSettings(BaseModel):
    exactMatchThreshold: float
    semanticHighThreshold: float
    semanticLowThreshold: float

@router.get("/settings")
def get_settings():
    """Get current detection settings"""
    return {
        "exactMatchThreshold": int(_current_settings["exact_match_threshold"] * 100),
        "semanticHighThreshold": int(_current_settings["semantic_high_threshold"] * 100),
        "semanticLowThreshold": int(_current_settings["semantic_low_threshold"] * 100),
    }

@router.post("/settings")
def update_settings(body: DetectionSettings):
    """Update detection thresholds at runtime"""
    from config import settings as cfg
    cfg.EXACT_MATCH_THRESHOLD = body.exactMatchThreshold / 100
    cfg.SEMANTIC_HIGH_THRESHOLD = body.semanticHighThreshold / 100
    cfg.SEMANTIC_LOW_THRESHOLD = body.semanticLowThreshold / 100
    _current_settings["exact_match_threshold"] = cfg.EXACT_MATCH_THRESHOLD
    _current_settings["semantic_high_threshold"] = cfg.SEMANTIC_HIGH_THRESHOLD
    _current_settings["semantic_low_threshold"] = cfg.SEMANTIC_LOW_THRESHOLD
    return {"message": "Settings updated", **body.dict()}

@router.post("/detect/{submission_id}")
async def detect_plagiarism(submission_id: str, background_tasks: BackgroundTasks):
    """Run 3-layer plagiarism detection"""
    try:
        result = await detector.analyze(submission_id)
        
        # Update submission with results
        from bson import ObjectId
        detector.db.submissions.update_one(
            {'_id': ObjectId(submission_id)},
            {'$set': {
                'plagiarism_score': result['overall_score'],
                'total_sentences': result.get('total_sentences', 0),
                'status': 'completed',
                'analysis_result': result
            }}
        )
        
        return result
    except Exception as e:
        raise HTTPException(500, f"Analysis failed: {str(e)}")

@router.get("/network")
async def get_network_graph(batch_id: Optional[str] = None):
    """Get student similarity network graph data"""
    try:
        graph_data = await detector.get_network_graph(batch_id)
        return graph_data
    except Exception as e:
        raise HTTPException(500, f"Network graph generation failed: {str(e)}")

@router.get("/stats")
async def get_statistics(batch_id: Optional[str] = None):
    """Get overall statistics"""
    try:
        query = {'batch_id': batch_id} if batch_id else {}
        
        total = detector.db.submissions.count_documents(query)
        flagged = detector.db.submissions.count_documents({
            **query,
            'plagiarism_score': {'$gt': 70}
        })
        clean = detector.db.submissions.count_documents({
            **query,
            'plagiarism_score': {'$lt': 40}
        })
        
        # Calculate average score
        pipeline = [
            {'$match': query},
            {'$group': {
                '_id': None,
                'avg_score': {'$avg': '$plagiarism_score'}
            }}
        ]
        
        avg_result = list(detector.db.submissions.aggregate(pipeline))
        avg_score = avg_result[0]['avg_score'] if avg_result and avg_result[0].get('avg_score') else 0
        
        return {
            'total': total,
            'flagged': flagged,
            'clean': clean,
            'avg_score': round(avg_score, 2) if avg_score else 0
        }
    except Exception as e:
        # Return default values if MongoDB is not available
        print(f"Stats error: {e}")
        return {
            'total': 0,
            'flagged': 0,
            'clean': 0,
            'avg_score': 0
        }
