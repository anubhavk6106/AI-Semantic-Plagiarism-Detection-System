class AIFeedback:
    @staticmethod
    def generate_feedback(sentence, source, confidence):
        """Generate rewrite suggestions for flagged sentences"""
        return {
            'original': sentence,
            'flag_reason': f'Similar to {source} ({confidence} confidence)',
            'rewrite': f'{sentence.rstrip(".")} (Author, Year).',
            'tip': 'Rephrase by leading with your own analysis first.'
        }
