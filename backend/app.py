"""
app.py - Flask REST API for News Category Classification
Endpoints:
  POST /predict          - Classify a news article
  GET  /metrics          - Return model performance metrics
  GET  /health           - Health check
"""

import os
import json
import pickle
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS

from preprocess import preprocess

# ─── Config ───────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_PATH      = os.path.join('model', 'classifier.pkl')
VECTORIZER_PATH = os.path.join('model', 'vectorizer.pkl')
METRICS_PATH    = os.path.join('model', 'metrics.json')

app = Flask(__name__)
CORS(app)   # Allow Angular frontend to communicate

# ─── Load Model Artifacts ─────────────────────────────────────────────────────
def load_artifacts():
    """Load classifier and vectorizer from disk."""
    if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
        raise FileNotFoundError(
            "Model not found. Please run: python train_model.py"
        )
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    with open(VECTORIZER_PATH, 'rb') as f:
        vectorizer = pickle.load(f)
    logger.info("Model and vectorizer loaded successfully.")
    return model, vectorizer


try:
    model, vectorizer = load_artifacts()
    MODEL_READY = True
except FileNotFoundError as e:
    logger.warning(str(e))
    MODEL_READY = False

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({
        "status": "ok",
        "model_ready": MODEL_READY
    })


@app.route('/predict', methods=['POST'])
def predict():
    """
    Classify a news article into one of 5 BBC categories.

    Request body:
        { "text": "news article text here..." }

    Response:
        {
          "category": "Politics",
          "confidence": 92.5,
          "all_probabilities": { "business": 1.2, ... }
        }
    """
    if not MODEL_READY:
        return jsonify({"error": "Model not trained yet. Run train_model.py first."}), 503

    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({"error": "Missing 'text' field in request body."}), 400

    raw_text = data['text'].strip()
    if len(raw_text) < 10:
        return jsonify({"error": "Text too short. Please provide a meaningful news article."}), 400

    # NLP Pipeline
    processed = preprocess(raw_text)
    if not processed:
        return jsonify({"error": "Text could not be processed. Please try different content."}), 400

    # Vectorize & Predict
    features = vectorizer.transform([processed])
    predicted_category = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]
    classes = model.classes_

    confidence = round(float(max(probabilities)) * 100, 2)
    all_probs = {
        cls: round(float(prob) * 100, 2)
        for cls, prob in zip(classes, probabilities)
    }

    return jsonify({
        "category": predicted_category.capitalize(),
        "confidence": confidence,
        "all_probabilities": all_probs
    })


@app.route('/metrics', methods=['GET'])
def metrics():
    """Return model performance metrics (accuracy, confusion matrix, report)."""
    if not os.path.exists(METRICS_PATH):
        return jsonify({"error": "Metrics not found. Train the model first."}), 404

    with open(METRICS_PATH, 'r') as f:
        metrics_data = json.load(f)

    return jsonify(metrics_data)


# ─── Entry Point ──────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
