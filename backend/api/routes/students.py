from fastapi import APIRouter
from services.student_service import StudentService

router = APIRouter()
service = StudentService()

@router.get("/compare")
async def compare_students(batch_id: str = None):
    """Compare all submissions in a batch"""
    results = await service.batch_compare(batch_id)
    return results
