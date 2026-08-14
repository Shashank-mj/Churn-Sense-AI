import pandas as pd
import numpy as np
from typing import Dict, Any, List, Tuple
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    roc_curve, auc, precision_recall_curve, confusion_matrix,
    accuracy_score, precision_score, recall_score, f1_score
)
import lightgbm as lgb
import warnings
warnings.filterwarnings('ignore')

class ChurnMLPipeline:
    def __init__(self):
        self.models: Dict[str, Any] = {}
        self.encoders: Dict[str, LabelEncoder] = {}
        self.scaler = StandardScaler()
        self.feature_names: List[str] = []
        self.active_model_name: str = "LightGBM"
        self.is_trained: bool = False
        self.X_test: pd.DataFrame = None
        self.y_test: np.ndarray = None
        self.df_raw: pd.DataFrame = None

    def preprocess_df(self, df: pd.DataFrame, is_training: bool = False) -> Tuple[pd.DataFrame, np.ndarray]:
        df_clean = df.copy()
        
        # Coerce TotalCharges
        if 'TotalCharges' in df_clean.columns:
            df_clean['TotalCharges'] = pd.to_numeric(df_clean['TotalCharges'], errors='coerce').fillna(0.0)

        # Separate target if present
        y = None
        if 'Churn' in df_clean.columns:
            y = (df_clean['Churn'] == 'Yes').astype(int).values
            df_clean = df_clean.drop(columns=['Churn'])

        # Drop ID
        if 'customerID' in df_clean.columns:
            df_clean = df_clean.drop(columns=['customerID'])

        categorical_cols = [
            'gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines',
            'InternetService', 'OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
            'TechSupport', 'StreamingTV', 'StreamingMovies', 'Contract',
            'PaperlessBilling', 'PaymentMethod'
        ]
        
        numeric_cols = ['SeniorCitizen', 'tenure', 'MonthlyCharges', 'TotalCharges']

        for col in categorical_cols:
            if col in df_clean.columns:
                if is_training:
                    le = LabelEncoder()
                    df_clean[col] = le.fit_transform(df_clean[col].astype(str))
                    self.encoders[col] = le
                else:
                    if col in self.encoders:
                        le = self.encoders[col]
                        # Handle unknown classes safely
                        df_clean[col] = df_clean[col].astype(str).map(
                            lambda s: le.transform([s])[0] if s in le.classes_ else 0
                        )
                    else:
                        df_clean[col] = 0

        for col in numeric_cols:
            if col not in df_clean.columns:
                df_clean[col] = 0

        # Feature order consistency
        if is_training:
            self.feature_names = list(df_clean.columns)
        else:
            df_clean = df_clean.reindex(columns=self.feature_names, fill_value=0)

        # Scaling numeric
        if is_training:
            df_scaled_num = self.scaler.fit_transform(df_clean[['tenure', 'MonthlyCharges', 'TotalCharges']])
        else:
            df_scaled_num = self.scaler.transform(df_clean[['tenure', 'MonthlyCharges', 'TotalCharges']])

        df_clean[['tenure', 'MonthlyCharges', 'TotalCharges']] = df_scaled_num

        return df_clean, y

    def train_models(self, df_raw: pd.DataFrame):
        self.df_raw = df_raw.copy()
        X, y = self.preprocess_df(df_raw, is_training=True)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.25, random_state=42, stratify=y
        )

        self.X_test = X_test
        self.y_test = y_test

        # 1. LightGBM
        lgb_model = lgb.LGBMClassifier(
            n_estimators=150,
            learning_rate=0.05,
            num_leaves=31,
            random_state=42,
            verbose=-1
        )
        lgb_model.fit(X_train, y_train)
        self.models['LightGBM'] = lgb_model

        # 2. Random Forest
        rf_model = RandomForestClassifier(
            n_estimators=150,
            max_depth=8,
            random_state=42
        )
        rf_model.fit(X_train, y_train)
        self.models['Random Forest'] = rf_model

        # 3. Gradient Boosting
        gb_model = GradientBoostingClassifier(
            n_estimators=120,
            learning_rate=0.08,
            max_depth=5,
            random_state=42
        )
        gb_model.fit(X_train, y_train)
        self.models['XGBoost / GradientBoost'] = gb_model

        # 4. Logistic Regression
        lr_model = LogisticRegression(max_iter=500, random_state=42)
        lr_model.fit(X_train, y_train)
        self.models['Logistic Regression'] = lr_model

        self.is_trained = True

    def get_active_model(self):
        return self.models.get(self.active_model_name, self.models.get('LightGBM'))

    def predict_single(self, record_dict: Dict[str, Any], model_name: str = None) -> Tuple[float, int, int]:
        df_single = pd.DataFrame([record_dict])
        X_single, _ = self.preprocess_df(df_single, is_training=False)
        
        target_model = self.models.get(model_name or self.active_model_name, self.get_active_model())
        prob = float(target_model.predict_proba(X_single)[0][1])
        prediction = 1 if prob >= 0.5 else 0
        
        # Risk score 0-100 scale
        risk_score = int(round(prob * 100))
        return prob, prediction, risk_score

    def predict_batch(self, df_input: pd.DataFrame, model_name: str = None) -> pd.DataFrame:
        df_out = df_input.copy()
        X_batch, _ = self.preprocess_df(df_input, is_training=False)
        
        target_model = self.models.get(model_name or self.active_model_name, self.get_active_model())
        probs = target_model.predict_proba(X_batch)[:, 1]
        
        df_out['Churn_Probability'] = np.round(probs * 100, 1)
        df_out['Risk_Score'] = (probs * 100).astype(int)
        
        def assign_risk_category(score):
            if score <= 25:
                return 'Low'
            elif score <= 50:
                return 'Medium'
            elif score <= 75:
                return 'High'
            else:
                return 'Critical'

        df_out['Risk_Level'] = df_out['Risk_Score'].apply(assign_risk_category)
        df_out['Churn_Prediction'] = np.where(probs >= 0.5, 'Yes', 'No')
        return df_out

    def get_model_evaluation_metrics(self, model_name: str = None) -> Dict[str, Any]:
        target_name = model_name or self.active_model_name
        model = self.models.get(target_name, self.get_active_model())

        y_probs = model.predict_proba(self.X_test)[:, 1]
        y_preds = (y_probs >= 0.5).astype(int)

        # ROC Curve
        fpr, tpr, roc_thresh = roc_curve(self.y_test, y_probs)
        roc_auc_val = float(auc(fpr, tpr))

        # Precision-Recall
        precision, recall, pr_thresh = precision_recall_curve(self.y_test, y_probs)

        # Confusion Matrix
        cm = confusion_matrix(self.y_test, y_preds)
        tn, fp, fn, tp = int(cm[0][0]), int(cm[0][1]), int(cm[1][0]), int(cm[1][1])

        # Feature Importance
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
        elif hasattr(model, 'coef_'):
            importances = np.abs(model.coef_[0])
        else:
            importances = np.zeros(len(self.feature_names))

        feat_imp = [
            {"feature": feat, "importance": float(imp)}
            for feat, imp in zip(self.feature_names, importances)
        ]
        feat_imp.sort(key=lambda x: x["importance"], reverse=True)

        return {
            "model_name": target_name,
            "accuracy": round(float(accuracy_score(self.y_test, y_preds)), 4),
            "precision": round(float(precision_score(self.y_test, y_preds)), 4),
            "recall": round(float(recall_score(self.y_test, y_preds)), 4),
            "f1_score": round(float(f1_score(self.y_test, y_preds)), 4),
            "auc_roc": round(roc_auc_val, 4),
            "roc_curve": [
                {"fpr": float(f), "tpr": float(t)} for f, t in zip(fpr[::max(1, len(fpr)//50)], tpr[::max(1, len(tpr)//50)])
            ],
            "precision_recall_curve": [
                {"precision": float(p), "recall": float(r)} for p, r in zip(precision[::max(1, len(precision)//50)], recall[::max(1, len(recall)//50)])
            ],
            "confusion_matrix": {
                "tn": tn, "fp": fp, "fn": fn, "tp": tp
            },
            "feature_importance": feat_imp
        }
