from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import upload, analysis, reports, students
from config import settings

app = FastAPI(
    title=settings.APP_TITLE,
    description="Multi-layer plagiarism detection with semantic analysis",
    version=settings.APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(reports.router, prefix="/api/reports", tags=["reports"])
app.include_router(students.router, prefix="/api/students", tags=["students"])

@app.get("/")
def root():
    return {"message": "AI Semantic Plagiarism Detector API"}
