"""
train_model.py - Model Training Pipeline
Trains a Logistic Regression classifier on BBC News categories using TF-IDF features.
Saves model artifacts using pickle for later use in the Flask API.
"""

import os
import json
import pickle
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

from preprocess import preprocess
from generate_dataset import generate_dataset

# ─── Paths ────────────────────────────────────────────────────────────────────
DATASET_PATH = 'dataset/bbc_news.csv'
MODEL_DIR    = 'model'
MODEL_PATH   = os.path.join(MODEL_DIR, 'classifier.pkl')
VECTORIZER_PATH = os.path.join(MODEL_DIR, 'vectorizer.pkl')
METRICS_PATH = os.path.join(MODEL_DIR, 'metrics.json')

CATEGORIES = ['business', 'entertainment', 'politics', 'sport', 'tech']


def load_or_generate_dataset() -> pd.DataFrame:
    """Load dataset, generating it first if not present."""
    if not os.path.exists(DATASET_PATH):
        print("[INFO] Dataset not found. Generating...")
        generate_dataset(DATASET_PATH)
    df = pd.read_csv(DATASET_PATH)
    print(f"[INFO] Loaded {len(df)} articles.")
    return df


def train():
    os.makedirs(MODEL_DIR, exist_ok=True)

    # ── 1. Load Data ──────────────────────────────────────────────────────────
    print("\n[STEP 1] Loading dataset...")
    df = load_or_generate_dataset()
    df = df.dropna(subset=['text', 'category'])
    df['category'] = df['category'].str.lower().str.strip()
    df = df[df['category'].isin(CATEGORIES)]
    print(f"  Articles after filtering: {len(df)}")
    print(f"  Class distribution:\n{df['category'].value_counts().to_string()}\n")

    # ── 2. Preprocess Text ────────────────────────────────────────────────────
    print("[STEP 2] Preprocessing text (Clean → Tokenize → Remove Stopwords → Lemmatize)...")
    df['processed'] = df['text'].apply(preprocess)
    print("  Sample processed text:")
    print(f"  Original : {df['text'].iloc[0][:80]}...")
    print(f"  Processed: {df['processed'].iloc[0][:80]}...\n")

    # ── 3. Train / Test Split ─────────────────────────────────────────────────
    print("[STEP 3] Splitting data (80% train / 20% test)...")
    X_train, X_test, y_train, y_test = train_test_split(
        df['processed'], df['category'],
        test_size=0.2, random_state=42, stratify=df['category']
    )
    print(f"  Train: {len(X_train)} | Test: {len(X_test)}\n")

    # ── 4. TF-IDF Vectorization ───────────────────────────────────────────────
    print("[STEP 4] Fitting TF-IDF Vectorizer...")
    vectorizer = TfidfVectorizer(
        max_features=10000,
        ngram_range=(1, 2),      # unigrams + bigrams
        sublinear_tf=True,       # apply log(tf) scaling
        min_df=2                 # ignore very rare terms
    )
    X_train_tfidf = vectorizer.fit_transform(X_train)
    X_test_tfidf  = vectorizer.transform(X_test)
    print(f"  Vocabulary size: {len(vectorizer.vocabulary_):,}")
    print(f"  Feature matrix shape: {X_train_tfidf.shape}\n")

    # ── 5. Train Logistic Regression ──────────────────────────────────────────
    print("[STEP 5] Training Logistic Regression classifier...")
    model = LogisticRegression(
        max_iter=1000,
        C=1.0,
        solver='lbfgs',
        random_state=42
    )
    model.fit(X_train_tfidf, y_train)
    print("  Training complete.\n")

    # ── 6. Evaluate ───────────────────────────────────────────────────────────
    print("[STEP 6] Evaluating model on test set...")
    y_pred = model.predict(X_test_tfidf)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"\n  ✓ Accuracy: {accuracy * 100:.2f}%\n")

    report_dict = classification_report(y_test, y_pred, output_dict=True)
    report_str  = classification_report(y_test, y_pred)
    print("  Classification Report:")
    print(report_str)

    cm = confusion_matrix(y_test, y_pred, labels=CATEGORIES)
    print("  Confusion Matrix (rows=actual, cols=predicted):")
    print(f"  Labels: {CATEGORIES}")
    print(f"  {cm}\n")

    # ── 7. Save Metrics ───────────────────────────────────────────────────────
    print("[STEP 7] Saving metrics...")
    metrics = {
        "accuracy": round(accuracy * 100, 2),
        "categories": CATEGORIES,
        "classification_report": report_dict,
        "confusion_matrix": cm.tolist(),
        "confusion_matrix_labels": CATEGORIES,
        "train_size": len(X_train),
        "test_size": len(X_test),
    }
    with open(METRICS_PATH, 'w') as f:
        json.dump(metrics, f, indent=2)
    print(f"  Saved: {METRICS_PATH}")

    # ── 8. Save Model & Vectorizer ────────────────────────────────────────────
    print("[STEP 8] Saving model and vectorizer...")
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)
    with open(VECTORIZER_PATH, 'wb') as f:
        pickle.dump(vectorizer, f)
    print(f"  Saved: {MODEL_PATH}")
    print(f"  Saved: {VECTORIZER_PATH}")

    print("\n✓ Training complete! Model is ready for serving.\n")
    return accuracy


if __name__ == '__main__':
    train()
