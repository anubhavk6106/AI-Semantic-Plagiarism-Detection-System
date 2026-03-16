from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from services.document_processor import DocumentProcessor
from typing import Optional

router = APIRouter()
processor = DocumentProcessor()

@router.post("/document")
async def upload_document(
    file: UploadFile = File(...),
    student_name: str = Form(...),
    registration_no: Optional[str] = Form(None),
    section: Optional[str] = Form(None),
    subject: Optional[str] = Form(None),
    batch_id: Optional[str] = Form(None)
):
    """Upload student assignment (PDF, DOCX, TXT)"""
    # Validate file type
    if not file.filename.endswith(('.pdf', '.docx', '.txt')):
        raise HTTPException(400, "Only PDF, DOCX, TXT files allowed")
    
    # Validate file size (10MB max)
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(400, "File size exceeds 10MB limit")
    
    # Reset file pointer
    await file.seek(0)
    
    # Process upload
    result = await processor.process_upload(file, student_name, batch_id,
                                            registration_no=registration_no,
                                            section=section,
                                            subject=subject)
    return result

@router.get("/submissions")
async def get_submissions(batch_id: Optional[str] = None):
    """Get all submissions"""
    query = {'batch_id': batch_id} if batch_id else {}
    submissions = list(processor.db.submissions.find(query).limit(50))
    
    # Convert ObjectId to string
    for sub in submissions:
        sub['_id'] = str(sub['_id'])
        if 'submitted_at' in sub:
            sub['submitted_at'] = sub['submitted_at'].isoformat()
    
    return {"submissions": submissions}

@router.get("/submission/{submission_id}")
async def get_submission(submission_id: str):
    """Get single submission"""
    submission = processor.db.get_submission(submission_id)
    if not submission:
        raise HTTPException(404, "Submission not found")
    
    submission['_id'] = str(submission['_id'])
    if 'submitted_at' in submission:
        submission['submitted_at'] = submission['submitted_at'].isoformat()
    
    return submission

@router.delete("/submission/{submission_id}")
async def delete_submission(submission_id: str):
    """Delete a submission and its related data"""
    from bson import ObjectId
    try:
        oid = ObjectId(submission_id)
    except Exception:
        raise HTTPException(400, "Invalid submission ID")

    result = processor.db.submissions.delete_one({'_id': oid})
    if result.deleted_count == 0:
        raise HTTPException(404, "Submission not found")

    # Clean up related data
    processor.db.similarity_pairs.delete_many({
        '$or': [{'student_a': submission_id}, {'student_b': submission_id}]
    })
    processor.db.embedding_cache.delete_many({'submission_id': submission_id})

    return {"message": "Submission deleted successfully"}
