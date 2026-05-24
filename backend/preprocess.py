"""
preprocess.py - Text Preprocessing Pipeline
NLP Steps: Text Cleaning → Tokenization → Stopword Removal → Lemmatization

Uses NLTK when available (production), falls back to built-in implementation
for environments without pip access.
"""

import re

# ── Try NLTK, fall back to built-ins ──────────────────────────────────────────
try:
    import nltk
    for res in ['punkt', 'stopwords', 'wordnet', 'omw-1.4', 'punkt_tab']:
        try:
            nltk.download(res, quiet=True)
        except Exception:
            pass
    from nltk.corpus import stopwords as _sw
    from nltk.tokenize import word_tokenize as _wt
    from nltk.stem import WordNetLemmatizer as _WNL

    _lemmatizer = _WNL()
    _stop_words = set(_sw.words('english'))

    def _tokenize(text):
        return _wt(text)

    def _lemmatize(token):
        return _lemmatizer.lemmatize(token)

    NLTK_AVAILABLE = True

except ImportError:
    # Built-in fallback (same logic, no external deps)
    NLTK_AVAILABLE = False

    _STOPWORDS = {
        'a','an','the','and','or','but','in','on','at','to','for','of','with',
        'by','from','as','is','was','are','were','be','been','being','have',
        'has','had','do','does','did','will','would','could','should','may',
        'might','shall','can','need','dare','ought','used','am','it','its',
        'this','that','these','those','i','me','my','we','our','you','your',
        'he','him','his','she','her','they','them','their','what','which','who',
        'whom','not','no','nor','so','yet','both','either','neither','each',
        'few','more','most','other','some','such','than','too','very','just',
        'about','above','after','again','against','all','also','any','because',
        'before','between','during','here','how','if','into','only','out','over',
        'own','same','then','there','through','under','until','up','while',
    }

    _LEMMA_RULES = [
        (r'ies$', 'y'), (r'ves$', 'f'), (r'oes$', 'o'),
        (r'ses$', 's'), (r'xes$', 'x'), (r'zes$', 'z'),
        (r'ches$', 'ch'), (r'shes$', 'sh'), (r'men$', 'man'),
        (r'(?<=[aeiou])ing$', ''), (r'(?<=[^aeiou])ing$', ''),
        (r'(?<=[aeiou])ed$', ''), (r'(?<=[^aeiou])ed$', ''),
        (r'(?<=s)s$', ''), (r'(?<=[^s])s$', ''),
        (r'er$', ''), (r'est$', ''), (r'ly$', ''),
    ]

    _stop_words = _STOPWORDS

    def _tokenize(text):
        # Simple whitespace + punctuation split
        return re.findall(r'\b[a-zA-Z]+\b', text)

    def _lemmatize(token):
        for pattern, replacement in _LEMMA_RULES:
            result = re.sub(pattern, replacement, token)
            if result != token and len(result) > 2:
                return result
        return token


# ── Pipeline Steps ─────────────────────────────────────────────────────────────

def clean_text(text: str) -> str:
    """Step 1 - Text Cleaning: lowercase, remove URLs/emails/symbols/numbers."""
    text = text.lower()
    text = re.sub(r'http\S+|www\S+', '', text)
    text = re.sub(r'\S+@\S+', '', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def tokenize(text: str) -> list:
    """Step 2 - Tokenization: split text into word tokens."""
    return _tokenize(text)


def remove_stopwords(tokens: list) -> list:
    """Step 3 - Stopword Removal: filter common English function words."""
    return [t for t in tokens if t not in _stop_words and len(t) > 2]


def lemmatize_tokens(tokens: list) -> list:
    """Step 4 - Lemmatization: reduce words to their base/root form."""
    return [_lemmatize(t) for t in tokens]


def preprocess(text: str) -> str:
    """Full NLP Pipeline: Raw Text → Clean → Tokenize → Stopwords → Lemmatize."""
    cleaned = clean_text(text)
    tokens  = tokenize(cleaned)
    tokens  = remove_stopwords(tokens)
    tokens  = lemmatize_tokens(tokens)
    return ' '.join(tokens)


if __name__ == '__main__':
    sample = "The government announced new economic policies affecting millions of citizens in 2024!"
    print(f"NLTK available : {NLTK_AVAILABLE}")
    print(f"Original  : {sample}")
    print(f"Processed : {preprocess(sample)}")
