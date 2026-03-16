from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.units import inch
from database.mongodb import Database
from config import settings
from datetime import datetime
import os

class ReportGenerator:
    def __init__(self):
        self.db = Database()
        os.makedirs(settings.REPORTS_DIR, exist_ok=True)
    
    async def create_pdf_report(self, submission_id):
        """Generate PDF report with ReportLab"""
        submission = self.db.get_submission(submission_id)
        if not submission:
            return None
        
        filename = f"{settings.REPORTS_DIR}/report_{submission_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        doc = SimpleDocTemplate(filename, pagesize=letter)
        
        elements = []
        styles = getSampleStyleSheet()
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#1e40af'),
            spaceAfter=30
        )
        elements.append(Paragraph("Plagiarism Detection Report", title_style))
        elements.append(Spacer(1, 0.2*inch))
        
        # Student Info
        student_name = submission.get('student_name', 'Unknown')
        submitted_at_raw = submission.get('submitted_at', datetime.now())
        if isinstance(submitted_at_raw, str):
            submitted_at = submitted_at_raw[:19].replace('T', ' ')
        else:
            submitted_at = submitted_at_raw.strftime('%Y-%m-%d %H:%M')
        
        info_data = [
            ['Student Name:', student_name],
            ['Registration No:', submission.get('registration_no', 'N/A')],
            ['Section:', submission.get('section', 'N/A')],
            ['Subject:', submission.get('subject', 'N/A')],
            ['Submission Date:', submitted_at],
            ['Document:', submission.get('filename', 'N/A')],
            ['Batch ID:', submission.get('batch_id', 'N/A')]
        ]
        
        info_table = Table(info_data, colWidths=[2*inch, 4*inch])
        info_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f3f4f6')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey)
        ]))
        
        elements.append(info_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Overall Score
        analysis = submission.get('analysis_result', {})
        overall_score = analysis.get('overall_score', 0)
        confidence = analysis.get('confidence', 'N/A')
        
        score_style = ParagraphStyle(
            'Score',
            parent=styles['Normal'],
            fontSize=48,
            textColor=colors.red if overall_score > 70 else colors.orange if overall_score > 40 else colors.green,
            alignment=1
        )
        
        elements.append(Paragraph(f"{overall_score}%", score_style))
        elements.append(Paragraph(f"Confidence: {confidence}", styles['Normal']))
        elements.append(Spacer(1, 0.3*inch))
        
        # Build PDF
        doc.build(elements)
        return filename
