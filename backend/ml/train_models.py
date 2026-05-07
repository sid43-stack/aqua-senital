import os
import json
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import precision_score, recall_score, f1_score, accuracy_score, classification_report
import joblib

def generate_normal_data(n=5000):
    ph = np.clip(np.random.normal(7.2, 0.4, n), 6.5, 8.5)
    turbidity = np.clip(np.random.normal(1.8, 0.6, n), 0.1, 4.0)
    tds = np.clip(np.random.normal(280, 60, n), 100, 500)
    temp = np.clip(np.random.normal(21, 2, n), 10, 25)
    
    return pd.DataFrame({
        'ph': ph,
        'turbidity': turbidity,
        'tds': tds,
        'temperature': temp,
        'label': 0
    })

def generate_anomalies():
    # Pattern 1: Industrial discharge (200)
    n1 = 200
    p1 = pd.DataFrame({
        'ph': np.random.uniform(4.5, 6.0, n1),
        'turbidity': np.random.uniform(8, 25, n1),
        'tds': np.random.uniform(600, 1200, n1),
        'temperature': np.clip(np.random.normal(21, 2, n1), 10, 25),
        'label': 1
    })
    
    # Pattern 2: Biological contamination (150)
    n2 = 150
    p2 = pd.DataFrame({
        'ph': np.random.uniform(8.8, 10.0, n2),
        'turbidity': np.random.uniform(5, 15, n2),
        'tds': np.clip(np.random.normal(280, 60, n2), 100, 500),
        'temperature': np.random.uniform(28, 35, n2),
        'label': 1
    })
    
    # Pattern 3: Sediment runoff (150)
    n3 = 150
    p3 = pd.DataFrame({
        'ph': np.clip(np.random.normal(7.2, 0.4, n3), 6.5, 8.5),
        'turbidity': np.random.uniform(10, 50, n3),
        'tds': np.random.uniform(550, 900, n3),
        'temperature': np.clip(np.random.normal(21, 2, n3), 10, 25),
        'label': 1
    })
    
    return pd.concat([p1, p2, p3], ignore_index=True)

def main():
    print("=== Generating Data ===")
    # Set seed for reproducibility
    np.random.seed(42)
    
    normal_df = generate_normal_data(5000)
    anomaly_df = generate_anomalies()
    
    print(f"Generated {len(normal_df)} normal samples.")
    print(f"Generated {len(anomaly_df)} anomaly samples.")
    
    # Combined dataset
    df = pd.concat([normal_df, anomaly_df], ignore_index=True)
    
    # Features and labels
    features = ['ph', 'turbidity', 'tds', 'temperature']
    X_normal = normal_df[features]
    X_combined = df[features]
    y_combined = df['label']
    
    print("\n=== Training Isolation Forest ===")
    isolation_forest = IsolationForest(
        contamination=0.05, 
        n_estimators=200, 
        random_state=42
    )
    # Train ONLY on normal data
    isolation_forest.fit(X_normal)
    
    # Evaluate on combined dataset
    # IF returns 1 for inlier (normal) and -1 for outlier (anomaly)
    y_pred_if_raw = isolation_forest.predict(X_combined)
    # Convert predictions: 1 -> 0 (normal), -1 -> 1 (anomaly)
    y_pred_if = np.where(y_pred_if_raw == 1, 0, 1)
    
    if_precision = precision_score(y_combined, y_pred_if)
    if_recall = recall_score(y_combined, y_pred_if)
    if_f1 = f1_score(y_combined, y_pred_if)
    if_accuracy = accuracy_score(y_combined, y_pred_if)
    
    print(f"Isolation Forest Precision: {if_precision:.4f}")
    print(f"Isolation Forest Recall:    {if_recall:.4f}")
    print(f"Isolation Forest F1-Score:  {if_f1:.4f}")
    
    print("\n=== Training Random Forest Classifier ===")
    # Train/Test Split on combined data
    X_train, X_test, y_train, y_test = train_test_split(
        X_combined, y_combined, test_size=0.2, random_state=42, stratify=y_combined
    )
    
    classifier = RandomForestClassifier(n_estimators=100, random_state=42)
    classifier.fit(X_train, y_train)
    
    y_pred_rf = classifier.predict(X_test)
    rf_accuracy = accuracy_score(y_test, y_pred_rf)
    
    print(f"Random Forest Accuracy: {rf_accuracy:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred_rf))
    
    print("Feature Importances:")
    importances = classifier.feature_importances_
    for feat, imp in zip(features, importances):
        print(f"  {feat}: {imp:.4f}")
        
    print("\n=== Training StandardScaler ===")
    scaler = StandardScaler()
    scaler.fit(X_normal)
    print("StandardScaler fitted on normal data.")
    
    print("\n=== Saving Models ===")
    script_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.join(script_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    joblib.dump(isolation_forest, os.path.join(models_dir, 'anomaly_model.pkl'))
    joblib.dump(classifier, os.path.join(models_dir, 'classifier_model.pkl'))
    joblib.dump(scaler, os.path.join(models_dir, 'scaler.pkl'))
    
    model_info = {
        "trained_on": "synthetic water quality dataset",
        "normal_samples": len(normal_df),
        "anomaly_samples": len(anomaly_df),
        "isolation_forest_accuracy": float(if_accuracy),
        "classifier_accuracy": float(rf_accuracy),
        "feature_importances": {
            feat: float(imp) for feat, imp in zip(features, importances)
        },
        "contamination_patterns": [
            "industrial_discharge",
            "biological_contamination", 
            "sediment_runoff"
        ]
    }
    
    info_path = os.path.join(models_dir, 'model_info.json')
    with open(info_path, 'w') as f:
        json.dump(model_info, f, indent=2)
        
    print("Models and info saved successfully to:")
    print(" ", models_dir)

if __name__ == "__main__":
    main()
