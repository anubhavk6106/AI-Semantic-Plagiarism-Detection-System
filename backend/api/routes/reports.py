from fastapi import APIRouter
from fastapi.responses import FileResponse
from services.report_generator import ReportGenerator

router = APIRouter()
generator = ReportGenerator()

@router.get("/generate/{submission_id}")
async def generate_report(submission_id: str):
    """Generate downloadable PDF report"""
    pdf_path = await generator.create_pdf_report(submission_id)
    return FileResponse(pdf_path, media_type="application/pdf")
