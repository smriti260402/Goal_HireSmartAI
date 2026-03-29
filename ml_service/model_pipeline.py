import pandas as pd
import numpy as np
import re
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split, GridSearchCV, cross_val_score
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
from keybert import KeyBERT
import joblib

# Initialize models
st_model = SentenceTransformer('all-MiniLM-L6-v2')
kw_model = KeyBERT()

def clean_text(text):
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def extract_experience(text):
    # Regex to extract X years/yrs of experience
    pattern = r'(\d+)\+?\s*(?:years|yrs|year|yr)'
    matches = re.findall(pattern, text)
    if matches:
        return max([int(m) for m in matches])
    return 0
    
def get_keywords(text):
    # Extract keywords
    keywords_with_scores = kw_model.extract_keywords(text, keyphrase_ngram_range=(1, 2), stop_words='english', top_n=10)
    return [kw[0] for kw in keywords_with_scores]

def compute_features(jd, resume):
    jd_clean = clean_text(jd)
    res_clean = clean_text(resume)
    
    # 1. Semantic Similarity
    jd_emb = st_model.encode([jd_clean])
    res_emb = st_model.encode([res_clean])
    sim = cosine_similarity(jd_emb, res_emb)[0][0]
    
    # 2. Keyword Match Score
    jd_kws = set(get_keywords(jd_clean))
    res_kws = set(get_keywords(res_clean))
    
    matched_kws = jd_kws.intersection(res_kws)
    missing_kws = jd_kws - res_kws
    
    kw_score = len(matched_kws) / len(jd_kws) if len(jd_kws) > 0 else 0
    
    # 3. Experience Match
    jd_exp = extract_experience(jd_clean)
    res_exp = extract_experience(res_clean)
    
    if jd_exp == 0:
        exp_score = 1.0 # assume 0 experience required
    else:
        exp_score = min(res_exp / jd_exp, 1.0)
        
    return {
        'semantic_score': float(sim),
        'keyword_score': float(kw_score),
        'experience_score': float(exp_score),
        'matched_keywords': list(matched_kws),
        'missing_keywords': list(missing_kws)
    }

def process_dataset(df):
    features = []
    labels = []
    
    # Caching dictionary for JD features to avoid redundant BERT/KeyBERT runs
    jd_cache = {}
    
    print(f"Processing {len(df)} samples...")
    for i, row in df.iterrows():
        jd = row['job_description']
        res = row['resume']
        label = row['label']
        
        # Check if JD features are already computed
        if jd in jd_cache:
            jd_feat = jd_cache[jd]
        else:
            # Pre-calculate JD part of the features
            jd_clean = clean_text(jd)
            jd_emb = st_model.encode([jd_clean])
            jd_kws = set(get_keywords(jd_clean))
            jd_exp = extract_experience(jd_clean)
            jd_feat = {
                'emb': jd_emb,
                'kws': jd_kws,
                'exp': jd_exp
            }
            jd_cache[jd] = jd_feat
        
        # Calculate Resume features
        res_clean = clean_text(res)
        res_emb = st_model.encode([res_clean])
        res_kws = set(get_keywords(res_clean))
        res_exp = extract_experience(res_clean)
        
        # 1. Semantic Similarity
        sim = cosine_similarity(jd_feat['emb'], res_emb)[0][0]
        
        # 2. Keyword Match Score
        matched_kws = jd_feat['kws'].intersection(res_kws)
        kw_score = len(matched_kws) / len(jd_feat['kws']) if len(jd_feat['kws']) > 0 else 0
        
        # 3. Experience Match
        if jd_feat['exp'] == 0:
            exp_score = 1.0
        else:
            exp_score = min(res_exp / jd_feat['exp'], 1.0)
            
        features.append([
            float(sim),
            float(kw_score),
            float(exp_score)
        ])
        labels.append(label)
        
        if (i + 1) % 10 == 0:
            print(f"Computed features for {i + 1}/{len(df)} samples...")
            
    return np.array(features), np.array(labels)

def train_and_evaluate(X, y):
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Switch to Regressor for granular strength-of-match prediction
    reg = RandomForestRegressor(random_state=42)
    param_grid = {
        'max_depth': [3, 5, 10, None],
        'n_estimators': [100, 200]
    }
    
    grid = GridSearchCV(reg, param_grid, cv=5, scoring='neg_mean_squared_error')
    grid.fit(X_train, y_train)
    
    best_model = grid.best_estimator_
    
    # Evaluation
    print("====================================")
    print("REGRESSION EVALUATION METRICS")
    print("====================================")
    
    # 5-fold CV score (R2)
    cv_scores = cross_val_score(best_model, X, y, cv=5, scoring='r2')
    print(f"Cross-validation R2 score (5-fold): {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    
    y_pred = best_model.predict(X_test)
    
    mse = mean_squared_error(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"Mean Squared Error (MSE): {mse:.4f}")
    print(f"Mean Absolute Error (MAE): {mae:.4f}")
    print(f"R-squared Score (R2): {r2:.4f}")
    print("====================================")
    
    # Save model
    joblib.dump(best_model, 'model.pkl')
    print("Regression model saved to model.pkl")

