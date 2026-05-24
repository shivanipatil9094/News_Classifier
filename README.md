# News Category Classification System
### Final-Year NLP Project

A complete end-to-end **News Article Classification** system using traditional NLP techniques. Classifies BBC-style news articles into 5 categories: **Business, Entertainment, Politics, Sport, Tech**.

---

## Tech Stack

| Layer      | Technology                                     |
|------------|------------------------------------------------|
| Backend    | Python 3.10+, Flask                            |
| NLP        | NLTK (tokenize, stopwords, lemmatize)          |
| ML Model   | Scikit-learn: TF-IDF + Logistic Regression     |
| Storage    | Pickle (.pkl) for model serialization          |
| Frontend   | Angular 17 (Standalone Components)             |
| UI Library | Angular Material                               |
| API        | REST (JSON), Flask-CORS                        |

---

## Project Structure

```
news-classifier/
│
├── backend/
│   ├── app.py                  # Flask REST API
│   ├── train_model.py          # Training pipeline
│   ├── preprocess.py           # NLTK NLP pipeline
│   ├── generate_dataset.py     # BBC-style dataset generator
│   ├── requirements.txt        # Python dependencies
│   ├── dataset/
│   │   └── bbc_news.csv        # Generated after training
│   └── model/
│       ├── classifier.pkl      # Trained LR model (generated)
│       ├── vectorizer.pkl      # TF-IDF vectorizer (generated)
│       └── metrics.json        # Evaluation results (generated)
│
├── frontend/
│   ├── angular.json
│   ├── package.json
│   ├── proxy.conf.json         # Proxy to Flask API
│   ├── tsconfig.json
│   └── src/
│       ├── main.ts
│       ├── index.html
│       ├── styles.scss
│       └── app/
│           ├── app.component.ts
│           ├── app.config.ts
│           ├── app.routes.ts
│           ├── services/
│           │   └── api.service.ts
│           ├── components/
│           │   └── navbar/
│           │       └── navbar.component.ts
│           └── pages/
│               ├── home/
│               │   └── home.component.ts
│               ├── prediction/
│               │   └── prediction.component.ts
│               └── performance/
│                   └── performance.component.ts
│
└── README.md
```

---

## NLP Pipeline

```
Raw Text
   │
   ▼ Step 1: Text Cleaning (lowercase, remove URLs/numbers/special chars)
   │
   ▼ Step 2: Tokenization (NLTK word_tokenize)
   │
   ▼ Step 3: Stopword Removal (NLTK English stopwords)
   │
   ▼ Step 4: Lemmatization (NLTK WordNetLemmatizer)
   │
   ▼ Step 5: TF-IDF Vectorization (max_features=10000, ngram=(1,2))
   │
   ▼ Step 6: Logistic Regression → Predicted Category + Confidence
```

**Example:**

| Stage         | Text                                                  |
|---------------|-------------------------------------------------------|
| Original      | The government announced new policies for growth 2024! |
| Cleaned       | the government announced new policies for growth      |
| Tokenized     | ["the", "government", "announced", "policies", ...]  |
| No Stopwords  | ["government", "announced", "policies", "growth"]    |
| Lemmatized    | ["government", "announce", "policy", "growth"]       |
| TF-IDF        | Sparse vector → Logistic Regression → **Politics**   |

---

## Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

---

### Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Download NLTK resources (first time only)
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('punkt_tab')"

# 4. Train the model
python train_model.py

# 5. Start Flask API
python app.py
```

Flask will run at: **http://localhost:5000**

---

### Frontend Setup

```bash
cd frontend

# Install Angular dependencies
npm install

# Start Angular dev server
npm start
```

Angular will run at: **http://localhost:4200**

> The `proxy.conf.json` forwards `/api/*` requests to Flask on port 5000.

---

## API Reference

### `POST /predict`

Classify a news article.

**Request:**
```json
{
  "text": "The prime minister announced sweeping healthcare reforms..."
}
```

**Response:**
```json
{
  "category": "Politics",
  "confidence": 92.5,
  "all_probabilities": {
    "business": 1.2,
    "entertainment": 0.8,
    "politics": 92.5,
    "sport": 2.1,
    "tech": 3.4
  }
}
```

### `GET /metrics`

Returns accuracy, confusion matrix, and classification report.

### `GET /health`

Health check — returns model status.

---

## Dataset

The system uses a BBC-style dataset with **200 articles** across 5 balanced categories (40 each). 

> **For higher accuracy (95%+)**: Download the real BBC News Dataset from Kaggle:
> `https://www.kaggle.com/datasets/pariza/bbc-news-summary`
> 
> Place the CSV with `text` and `category` columns at `backend/dataset/bbc_news.csv`
> and re-run `python train_model.py`.

---

## Frontend Pages

| Page         | Route          | Description                               |
|--------------|----------------|-------------------------------------------|
| Home         | `/`            | Project intro, NLP workflow diagram       |
| Prediction   | `/predict`     | Text input → category + confidence        |
| Performance  | `/performance` | Accuracy, confusion matrix, report table  |

---

## Model Performance

With the built-in dataset (200 articles):

| Category      | Notes                        |
|---------------|------------------------------|
| Sport         | Highest accuracy (~95%+)     |
| Business      | Most confusion with Tech     |
| Overall       | ~65–75% (small dataset)      |

With full BBC dataset (2,225 articles): **~97% accuracy**

---

## Academic Notes

This project demonstrates:
1. **Text Preprocessing** — cleaning, normalization, tokenization
2. **Feature Engineering** — TF-IDF with N-grams
3. **Multi-class Classification** — Logistic Regression (One-vs-Rest)
4. **Model Evaluation** — precision, recall, F1, confusion matrix
5. **Serialization** — pickle for model persistence
6. **REST API** — Flask serving ML predictions
7. **Frontend Integration** — Angular consuming the API

All NLP steps use **traditional methods only** — no LLMs, no transformers, no pre-trained embeddings.
