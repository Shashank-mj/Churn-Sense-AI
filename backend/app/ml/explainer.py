import numpy as np
import pandas as pd
from typing import Dict, Any, List
import shap
from app.ml.pipeline import ChurnMLPipeline

class ExplainableAI:
    def __init__(self, pipeline: ChurnMLPipeline):
        self.pipeline = pipeline
        self.explainer = None
        self.shap_values_cache = None

    def initialize(self):
        if not self.pipeline.is_trained:
            return
        
        model = self.pipeline.get_active_model()
        # Create TreeExplainer or KernelExplainer depending on model
        try:
            self.explainer = shap.TreeExplainer(model)
        except Exception:
            # Fallback to LinearExplainer or KernelExplainer
            self.explainer = shap.Explainer(model, self.pipeline.X_test.iloc[:50])

    def explain_customer(self, record_dict: Dict[str, Any], model_name: str = None) -> Dict[str, Any]:
        df_single = pd.DataFrame([record_dict])
        X_single, _ = self.pipeline.preprocess_df(df_single, is_training=False)

        model = self.pipeline.models.get(model_name or self.pipeline.active_model_name, self.pipeline.get_active_model())

        # If explainer is not initialized or model switched
        try:
            explainer = shap.TreeExplainer(model)
        except Exception:
            explainer = shap.Explainer(model, self.pipeline.X_test.iloc[:30])

        shap_vals = explainer(X_single)
        
        # Extract values for class 1 (churn)
        if len(shap_vals.values.shape) == 3:
            # Multi-class output [samples, features, classes]
            vals = shap_vals.values[0, :, 1]
            base_val = float(shap_vals.base_values[0, 1]) if hasattr(shap_vals.base_values, '__len__') else float(shap_vals.base_values)
        else:
            vals = shap_vals.values[0]
            base_val = float(shap_vals.base_values[0]) if hasattr(shap_vals.base_values, '__len__') else float(shap_vals.base_values)

        # Scale SHAP attributions to risk percentage points (-100 to +100)
        prob, _, risk_score = self.pipeline.predict_single(record_dict, model_name)

        waterfall_data = []
        feature_names = self.pipeline.feature_names

        for name, val in zip(feature_names, vals):
            raw_val = record_dict.get(name, X_single[name].values[0] if name in X_single else "N/A")
            # Convert SHAP log-odds to approximate percentage impact
            pct_impact = float(np.round(val * 25.0, 1))

            if pct_impact > 0.5:
                direction = "Increases Risk"
                badge = "danger"
            elif pct_impact < -0.5:
                direction = "Decreases Risk"
                badge = "success"
            else:
                direction = "Neutral"
                badge = "secondary"

            waterfall_data.append({
                "feature": name,
                "feature_value": str(raw_val),
                "shap_value": float(np.round(val, 4)),
                "impact_pct": pct_impact,
                "direction": direction,
                "badge": badge
            })

        # Sort by absolute impact
        waterfall_data.sort(key=lambda x: abs(x["impact_pct"]), reverse=True)

        top_positive_drivers = [w for w in waterfall_data if w["impact_pct"] > 0][:4]
        top_negative_drivers = [w for w in waterfall_data if w["impact_pct"] < 0][:4]

        # Natural language summary breakdown
        explanations = []
        for driver in top_positive_drivers[:3]:
            explanations.append(
                f"**{driver['feature']}** ({driver['feature_value']}) increases churn probability by +{driver['impact_pct']}%."
            )
        for driver in top_negative_drivers[:2]:
            explanations.append(
                f"**{driver['feature']}** ({driver['feature_value']}) protects customer, reducing churn risk by {driver['impact_pct']}-------------".replace("-------------", "%")
            )

        return {
            "risk_score": risk_score,
            "churn_probability": round(prob * 100, 1),
            "base_value": round(base_val, 4),
            "waterfall": waterfall_data,
            "top_positive_drivers": top_positive_drivers,
            "top_negative_drivers": top_negative_drivers,
            "narrative_explanation": explanations
        }
