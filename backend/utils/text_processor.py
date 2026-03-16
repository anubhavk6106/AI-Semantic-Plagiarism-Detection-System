import nltk
import re
from langdetect import detect

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')


class TextProcessor:

    @staticmethod
    def tokenize_sentences(text):
        """Split text into sentences"""
        try:
            sentences = nltk.sent_tokenize(text)
            # Filter out very short sentences
            return [s for s in sentences if len(s.split()) > 3]
        except Exception as e:
            print(f"Tokenization error: {e}")
            # Fallback: split by periods
            return [s.strip() + '.' for s in text.split('.') if len(s.strip()) > 10]

    @staticmethod
    def detect_language(text):
        """Detect text language"""
        try:
            return detect(text)
        except:
            return 'en'

    @staticmethod
    def extract_sections(text):
        """Auto-detect sections and return them with placeholder scores (updated after analysis)"""

        sections = {
            'Introduction': {'score': 0, 'status': 'Safe'},
            'Literature Review': {'score': 0, 'status': 'Safe'},
            'Methodology': {'score': 0, 'status': 'Safe'},
            'Results': {'score': 0, 'status': 'Safe'},
            'Conclusion': {'score': 0, 'status': 'Safe'}
        }

        text_lower = text.lower()

        # Mark detected sections
        if re.search(r'(introduction|abstract)', text_lower):
            sections['Introduction']['detected'] = True
        if re.search(r'(literature review|related work|background)', text_lower):
            sections['Literature Review']['detected'] = True
        if re.search(r'(methodology|methods|approach)', text_lower):
            sections['Methodology']['detected'] = True
        if re.search(r'(results|findings|experiments)', text_lower):
            sections['Results']['detected'] = True
        if re.search(r'(conclusion|summary|discussion)', text_lower):
            sections['Conclusion']['detected'] = True

        return sections

    @staticmethod
    def remove_citations(text):
        """Remove citations from text"""

        text = re.sub(r'\([^)]*\d{4}[^)]*\)', '', text)
        text = re.sub(r'\[\d+\]', '', text)

        return text.strip()

    @staticmethod
    def is_quoted(sentence, full_text):
        """Check if sentence is inside quotation marks"""

        return sentence in full_text and (
            f'"{sentence}"' in full_text or
            f"'{sentence}'" in full_text
        )