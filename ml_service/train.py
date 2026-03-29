import pandas as pd
import numpy as np
import random
import os
from model_pipeline import process_dataset, train_and_evaluate

def prepare_dataset():
    print("Step 1: Loading and Joining CSV datasets...")
    try:
        # Load datasets with appropriate encodings
        df_jd = pd.read_csv('job_description.csv', encoding='latin1')
        df_res = pd.read_csv('resume.csv')
        df_match = pd.read_csv('matching_results.csv')
        
        # Normalize column names for easier joining
        df_jd.columns = [c.lower().strip() for c in df_jd.columns]
        df_match.columns = [c.lower().strip() for c in df_match.columns]
        df_res.columns = [c.lower().strip() for c in df_res.columns]

        # Clean strings (important for joining)
        for df in [df_jd, df_match]:
            if 'company_name' in df.columns:
                df['company_name'] = df['company_name'].astype(str).str.strip()
            if 'position_title' in df.columns:
                df['position_title'] = df['position_title'].astype(str).str.strip()
        
        # Ensure ID columns are consistent (strings)
        df_res['id'] = df_res['id'].astype(str).str.strip()
        df_match['resume_id'] = df_match['resume_id'].astype(str).str.strip()

        # 1. Join matching_results with job_description
        df_merged = pd.merge(
            df_match, 
            df_jd[['company_name', 'position_title', 'job_description']], 
            on=['company_name', 'position_title'], 
            how='inner'
        )
        print(f"Rows after JD-Match join: {len(df_merged)}")

        # 2. Join the result with resume on resume_id = id
        df_final = pd.merge(
            df_merged, 
            df_res[['id', 'resume_content']], 
            left_on='resume_id', 
            right_on='id', 
            how='inner'
        )
        print(f"Rows after Resume join: {len(df_final)}")
        
        # Rename for the pipeline
        df_final = df_final.rename(columns={'resume_content': 'resume'})
        
        # Use raw similarity_score as the target for regression
        df_final['label'] = df_final['similarity_score']
        
        # Drop duplicates or empty rows
        df_final.dropna(subset=['job_description', 'resume', 'label'], inplace=True)
        
        if len(df_final) > 0:
            print(f"Successfully joined: {len(df_final)} samples for Regression training.")
            print(f"Score Range: {df_final['label'].min():.4f} to {df_final['label'].max():.4f}")
        else:
            print("Error: Join resulted in zero rows. Matching process failed.")
            print("Checking for sample keys...")
            print("Match Keys:", df_match[['company_name', 'position_title']].iloc[0].values)
            print("JD Keys:", df_jd[['company_name', 'position_title']].iloc[0].values)

        return df_final[['job_description', 'resume', 'label']]
        
    except Exception as e:
        print(f"Fatal error during data preparation: {e}")
        import traceback
        traceback.print_exc()
        return None

def main():
    print("Pre-training initialized...")
    
    # Prepare the actual joined dataset
    df = prepare_dataset()
    
    if df is None or len(df) == 0:
        print("Error: Dataset preparation failed. Aborting training.")
        return
    
    print("\nStep 2: Feature Engineering (BERT & KeyBERT embeddings)...")
    X, y = process_dataset(df)
    
    if X is None or len(X) == 0:
        print("Error: Feature extraction failed.")
        return
        
    print("\nStep 3: Training & Evaluating Model (Random Forest)...")
    train_and_evaluate(X, y)
    
    print("\nTraining on multi-CSV dataset complete!")

if __name__ == '__main__':
    main()
