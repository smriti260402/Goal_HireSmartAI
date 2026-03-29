from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import os
from model_pipeline import compute_features

app = Flask(__name__)
CORS(app)

model = None
try:
    if os.path.exists('model.pkl'):
        model = joblib.load('model.pkl')
        print("Model loaded successfully.")
    else:
        print("WARNING: model.pkl not found. Predictions will not be available. Please train the model first.")
except Exception as e:
    print(f"Error loading model: {e}")

@app.route('/rank', methods=['POST'])
def rank_resumes():
    data = request.get_json()
    if not data or 'job_description' not in data or 'resumes' not in data:
        return jsonify({"error": "Invalid input. job_description and resumes are required."}), 400

    job_desc = data['job_description']
    resumes = data['resumes']

    if not job_desc or not resumes:
        return jsonify({"results": []})

    results = []
    
    try:
        for i, res in enumerate(resumes):
            # 1. Feature Extraction
            feat_dict = compute_features(job_desc, res)
            
            final_score = 0.0
            prediction = 0
            confidence = 0.0
            
            if model is not None:
                # Prepare feature vector
                features = np.array([[
                    feat_dict['semantic_score'],
                    feat_dict['keyword_score'],
                    feat_dict['experience_score']
                ]])
                
                # Multiplier from the Regression Model (Learned Quality Adjustment)
                # Instead of a binary Yes/No, it now provides a precision strength score
                reg_score = float(model.predict(features)[0])
                
                # High-Accuracy Semantic Weighting (85% Semantic dominance)
                # This aligns the results with deep contextual models like ChatGPT
                weighted_score = (
                    0.85 * feat_dict['semantic_score'] + 
                    0.10 * feat_dict['keyword_score'] + 
                    0.05 * feat_dict['experience_score']
                )
                
                # Dynamic Industry Boost (FMCG, Cosmetic, Beauty, Personal Care)
                industry_keywords = ['cosmetic', 'beauty', 'fmcg', 'personal care', 'skin care']
                res_text = res.lower()
                industry_match = any(kw in res_text for kw in industry_keywords)
                
                if industry_match:
                    weighted_score = min(weighted_score + 0.05, 1.0) # +5% boost for industry fit
                
                final_score = weighted_score * (0.7 + 0.3 * reg_score) # Quality modifier
            else:
                # Fallback: high weight on semantic
                industry_match = False
                reg_score = 0.0
                final_score = (
                    0.85 * feat_dict['semantic_score'] + 
                    0.10 * feat_dict['keyword_score'] + 
                    0.05 * feat_dict['experience_score']
                )
            results.append({
                "resume_id": i,
                "semantic_score": round(feat_dict['semantic_score'], 4),
                "keyword_score": round(feat_dict['keyword_score'], 4),
                "experience_score": round(feat_dict['experience_score'], 4),
                "final_score": round(final_score, 4),
                "industry_match": industry_match, 
                "reg_score": round(reg_score, 4) if model is not None else 0.0,
                "prediction": 1 if (reg_score > 0.6 if model is not None else True) else 0, # Conceptual relevance
                "confidence": round(reg_score, 4) if model is not None else 0,
                "matched_keywords": feat_dict['matched_keywords'],
                "missing_keywords": feat_dict['missing_keywords']
            })
            
        # Optional: Rank results by final_score descending
        results = sorted(results, key=lambda x: x['final_score'], reverse=True)
            
        return jsonify({
            "results": results,
            "model_status": "loaded" if model is not None else "missing model.pkl"
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
