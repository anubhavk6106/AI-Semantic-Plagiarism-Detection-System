import fitz  # PyMuPDF
from docx import Document
import aiofiles
import io
from datetime import datetime
from database.mongodb import Database
from bson import ObjectId

class DocumentProcessor:
    def __init__(self):
        self.db = Database()
    
    async def process_upload(self, file, student_name, batch_id=None,
                             registration_no=None, section=None, subject=None):
        """Extract text from uploaded document"""
        content = await file.read()
        
        # Extract text based on file type
        if file.filename.endswith('.pdf'):
            text = self._extract_pdf(content)
        elif file.filename.endswith('.docx'):
            text = self._extract_docx(content)
        else:
            text = content.decode('utf-8')
        
        # Clean text
        text = self._clean_text(text)
        
        # Store in MongoDB
        submission_data = {
            'student_name': student_name,
            'registration_no': registration_no,
            'section': section,
            'subject': subject,
            'batch_id': batch_id,
            'filename': file.filename,
            'text': text,
            'text_length': len(text),
            'submitted_at': datetime.utcnow(),
            'status': 'pending',
            'plagiarism_score': None
        }
        
        result = self.db.submissions.insert_one(submission_data)
        submission_id = str(result.inserted_id)
        
        return {
            "submission_id": submission_id,
            "student_name": student_name,
            "text_length": len(text),
            "filename": file.filename
        }
    
    def _extract_pdf(self, content):
        """Extract text from PDF"""
        try:
            doc = fitz.open(stream=content, filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text()
            doc.close()
            return text
        except Exception as e:
            print(f"PDF extraction error: {e}")
            return ""
    
    def _extract_docx(self, content):
        """Extract text from DOCX"""
        try:
            doc = Document(io.BytesIO(content))
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text
        except Exception as e:
            print(f"DOCX extraction error: {e}")
            return ""
    
    def _clean_text(self, text):
        """Clean extracted text"""
        # Remove extra whitespace
        text = ' '.join(text.split())
        # Remove special characters but keep punctuation
        return text.strip()
