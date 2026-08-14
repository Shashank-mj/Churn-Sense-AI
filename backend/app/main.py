import io
import pandas as pd
from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List, Optional

from app.data.telco_dataset import generate_ibm_telco_dataset
from app.ml.pipeline import ChurnMLPipeline
from app.ml.explainer import ExplainableAI
from app.ml.segmentation import CustomerSegmentationEngine
from app.ml.retention import RetentionRecommendationEngine
from app.ml.assistant import ChurnBotAssistant

app = FastAPI(
    title="ChurnSense AI API",
    description="Customer Churn Prediction & Business Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global State Singletons
pipeline = ChurnMLPipeline()
explainer = ExplainableAI(pipeline)
segmentation = CustomerSegmentationEngine()
assistant = ChurnBotAssistant(pipeline, explainer)

# Input Pydantic Schemas
class SingleCustomerPredictionInput(BaseModel):
    customerID: Optional[str] = "7590-WBKGD"
    gender: Optional[str] = "Female"
    SeniorCitizen: Optional[int] = 0
    Partner: Optional[str] = "Yes"
    Dependents: Optional[str] = "No"
    tenure: Optional[int] = 1
    PhoneService: Optional[str] = "No"
    MultipleLines: Optional[str] = "No phone service"
    InternetService: Optional[str] = "DSL"
    OnlineSecurity: Optional[str] = "No"
    OnlineBackup: Optional[str] = "Yes"
    DeviceProtection: Optional[str] = "No"
    TechSupport: Optional[str] = "No"
    StreamingTV: Optional[str] = "No"
    StreamingMovies: Optional[str] = "No"
    Contract: Optional[str] = "Month-to-month"
    PaperlessBilling: Optional[str] = "Yes"
    PaymentMethod: Optional[str] = "Electronic check"
    MonthlyCharges: Optional[float] = 29.85
    TotalCharges: Optional[float] = 29.85

class ModelSwitchInput(BaseModel):
    model_name: str

class ChatQueryInput(BaseModel):
    query: str

@app.on_event("startup")
def startup_event():
    print("[INFO] Initializing ChurnSense AI ML Models & Dataset...")
    df_raw = generate_ibm_telco_dataset(n_samples=1400, seed=42)
    pipeline.train_models(df_raw)
    explainer.initialize()
    print("[SUCCESS] ChurnSense AI Pipeline Trained & Ready!")

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "ChurnSense AI",
        "active_model": pipeline.active_model_name,
        "total_records": len(pipeline.df_raw) if pipeline.df_raw is not None else 0
    }

# 1. Prediction Endpoints
@app.post("/api/predict/single")
def predict_single_customer(data: SingleCustomerPredictionInput, model_name: Optional[str] = None):
    rec_dict = data.dict()
    prob, pred, risk_score = pipeline.predict_single(rec_dict, model_name)
    explanation = explainer.explain_customer(rec_dict, model_name)
    retention = RetentionRecommendationEngine.generate_recommendations(rec_dict, risk_score, prob * 100)

    risk_level = "Low"
    if risk_score > 75:
        risk_level = "Critical"
    elif risk_score > 50:
        risk_level = "High"
    elif risk_score > 25:
        risk_level = "Medium"

    return {
        "customerID": data.customerID,
        "churn_probability": round(prob * 100, 1),
        "churn_prediction": "Yes" if pred == 1 else "No",
        "risk_score": risk_score,
        "risk_level": risk_level,
        "confidence": round(max(prob, 1 - prob) * 100, 1),
        "explanation": explanation,
        "retention": retention
    }

@app.post("/api/predict/batch")
async def predict_batch_csv(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files supported.")
    
    contents = await file.read()
    try:
        df_uploaded = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CSV file format: {str(e)}")

    df_results = pipeline.predict_batch(df_uploaded)
    records = df_results.to_dict(orient="records")

    high_risk_cnt = int((df_results['Risk_Score'] >= 50).sum())
    total_cnt = len(df_results)

    return {
        "total_customers": total_cnt,
        "high_risk_count": high_risk_cnt,
        "churn_rate_pct": round((high_risk_cnt / max(1, total_cnt)) * 100, 1),
        "records": records[:500]  # Limit returned records for web table responsiveness
    }

# 2. Executive Analytics & Dashboard
@app.get("/api/analytics/overview")
def get_analytics_overview():
    df = pipeline.df_raw
    df_scored = pipeline.predict_batch(df)

    total_customers = len(df_scored)
    churn_yes_cnt = int((df_scored['Churn_Prediction'] == 'Yes').sum())
    churn_rate = round((churn_yes_cnt / max(1, total_customers)) * 100, 1)

    total_mrr = float(df_scored['MonthlyCharges'].sum())
    at_risk_mrr = float(df_scored[df_scored['Risk_Score'] >= 50]['MonthlyCharges'].sum())
    projected_annual_loss = round(at_risk_mrr * 12, 2)

    # Risk Level Breakdown
    risk_counts = df_scored['Risk_Level'].value_counts().to_dict()

    # Contract Distribution
    contract_churn = df_scored.groupby(['Contract', 'Churn_Prediction']).size().unstack(fill_value=0).to_dict(orient='index')
    
    contract_data = []
    for contract, counts in contract_churn.items():
        total_c = counts.get('Yes', 0) + counts.get('No', 0)
        c_rate = round((counts.get('Yes', 0) / max(1, total_c)) * 100, 1)
        contract_data.append({
            "contract": contract,
            "stay_count": counts.get('No', 0),
            "churn_count": counts.get('Yes', 0),
            "churn_rate": c_rate
        })

    # Tenure Cohorts
    df_scored['Tenure_Group'] = pd.cut(df_scored['tenure'], bins=[0, 12, 24, 48, 72], labels=['0-1 Yr', '1-2 Yrs', '2-4 Yrs', '4+ Yrs'])
    tenure_churn = df_scored.groupby('Tenure_Group')['Churn_Prediction'].apply(lambda x: (x == 'Yes').mean() * 100).round(1).to_dict()

    # Monthly Trend mock series
    monthly_trend = [
        {"month": "Jan", "churn_rate": 26.2, "retained_revenue": 142000, "lost_revenue": 41200},
        {"month": "Feb", "churn_rate": 25.8, "retained_revenue": 148500, "lost_revenue": 39800},
        {"month": "Mar", "churn_rate": 24.5, "retained_revenue": 154000, "lost_revenue": 36500},
        {"month": "Apr", "churn_rate": 23.1, "retained_revenue": 161200, "lost_revenue": 32100},
        {"month": "May", "churn_rate": 22.4, "retained_revenue": 168000, "lost_revenue": 29800},
        {"month": "Jun", "churn_rate": 21.0, "retained_revenue": 175400, "lost_revenue": 26400},
    ]

    return {
        "total_customers": total_customers,
        "churn_rate_pct": churn_rate,
        "retention_rate_pct": round(100 - churn_rate, 1),
        "total_mrr": round(total_mrr, 2),
        "at_risk_mrr": round(at_risk_mrr, 2),
        "projected_annual_loss": projected_annual_loss,
        "risk_level_breakdown": {
            "Low": risk_counts.get("Low", 0),
            "Medium": risk_counts.get("Medium", 0),
            "High": risk_counts.get("High", 0),
            "Critical": risk_counts.get("Critical", 0),
        },
        "contract_analytics": contract_data,
        "tenure_cohort_churn": tenure_churn,
        "monthly_trend": monthly_trend
    }

# 3. Customer 360 & Search
@app.get("/api/customers/search")
def search_customers(query: Optional[str] = "", limit: int = 50):
    df = pipeline.df_raw
    df_scored = pipeline.predict_batch(df)

    if query:
        q = query.upper()
        df_scored = df_scored[
            df_scored['customerID'].str.upper().str.contains(q) |
            df_scored['InternetService'].str.upper().str.contains(q) |
            df_scored['Contract'].str.upper().str.contains(q)
        ]

    return df_scored.head(limit).to_dict(orient="records")

@app.get("/api/customers/{customer_id}")
def get_customer_details(customer_id: str):
    df = pipeline.df_raw
    matched = df[df['customerID'].str.upper() == customer_id.upper()]

    if len(matched) == 0:
        raise HTTPException(status_code=404, detail="Customer ID not found.")

    rec = matched.iloc[0].to_dict()
    prob, pred, risk = pipeline.predict_single(rec)
    explanation = explainer.explain_customer(rec)
    retention = RetentionRecommendationEngine.generate_recommendations(rec, risk, prob * 100)

    # Billing & Activity timeline
    billing_history = [
        {"invoice_no": f"INV-2026-06", "date": "2026-06-01", "amount": rec["MonthlyCharges"], "status": "Paid"},
        {"invoice_no": f"INV-2026-05", "date": "2026-05-01", "amount": rec["MonthlyCharges"], "status": "Paid"},
        {"invoice_no": f"INV-2026-04", "date": "2026-04-01", "amount": rec["MonthlyCharges"], "status": "Paid"},
    ]

    return {
        "customerID": customer_id,
        "profile": rec,
        "churn_probability": round(prob * 100, 1),
        "risk_score": risk,
        "risk_level": "Critical" if risk > 75 else ("High" if risk > 50 else ("Medium" if risk > 25 else "Low")),
        "explanation": explanation,
        "retention": retention,
        "billing_history": billing_history
    }

# 4. Customer Segmentation (K-Means)
@app.get("/api/segmentation")
def get_segmentation_clusters():
    df = pipeline.df_raw
    return segmentation.fit_transform(df)

# 5. Advanced Model Metrics Studio
@app.get("/api/metrics")
def get_model_metrics(model_name: Optional[str] = None):
    return pipeline.get_model_evaluation_metrics(model_name)

@app.post("/api/model/switch")
def switch_active_model(input_data: ModelSwitchInput):
    if input_data.model_name not in pipeline.models:
        raise HTTPException(status_code=400, detail=f"Model {input_data.model_name} not found. Available: {list(pipeline.models.keys())}")
    pipeline.active_model_name = input_data.model_name
    return {"status": "success", "active_model": pipeline.active_model_name}

# 6. ChurnBot AI Assistant
@app.post("/api/chat")
def chat_assistant(query_data: ChatQueryInput):
    return assistant.process_query(query_data.query)
