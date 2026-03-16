from urllib.parse import urlparse

class SourceCredibility:
    HIGH = ['arxiv.org', 'ieee.org', 'acm.org', 'ncbi.nlm.nih.gov']
    MEDIUM = ['wikipedia.org', 'britannica.com', 'bbc.com']
    LOW = ['blogspot.com', 'reddit.com', 'medium.com', 'quora.com']
    
    @classmethod
    def rank(cls, url):
        """Rank source credibility"""
        domain = urlparse(url).netloc
        
        if any(h in domain for h in cls.HIGH):
            return 'High'
        if any(m in domain for m in cls.MEDIUM):
            return 'Medium'
        return 'Low'
