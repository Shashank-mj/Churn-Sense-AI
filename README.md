# ChurnSense AI 🔮  
> **Predict Customer Churn Before It Happens Using Machine Learning & Explainable AI (XAI)**

ChurnSense AI is an enterprise-grade Customer Churn Prediction and Business Intelligence platform powered by **FastAPI**, **LightGBM**, **Scikit-Learn**, **SHAP (SHapley Additive exPlanations)**, **React 19**, **TypeScript**, and **Tailwind CSS**.

---

## ✨ Features

- **📊 Executive Business Intelligence Dashboard**: Real-time KPI statistics, projected annual revenue loss, churn rate breakdown by contract type, and tenure cohort analytics.
- **⚡ Single & Batch Churn Risk Inference**: Evaluate individual customer profiles or upload bulk CSV files for fast batch inference.
- **🔍 Explainable AI (XAI) Inspector**: Waterfall attribution charts powered by SHAP values to explain exact feature risk drivers for every customer.
- **🎯 Automated Retention Recommendation Engine**: Calculates personalized retention playbooks with estimated costs, revenue saved, and ROI multipliers.
- **🧩 Customer Segmentation (K-Means Clustering)**: Interactive 2D cluster analysis of customer cohorts (VIP Enterprise, At-Risk Fiber Users, Loyal Subscribers, etc.).
- **📈 ML Model Studio**: Performance metrics comparison across LightGBM, Random Forest, XGBoost, and Logistic Regression with live ROC and Precision-Recall curves.
- **🤖 ChurnBot AI Assistant**: Interactive natural language assistant for querying retention playbooks and risk breakdowns.

---

## 🛠️ Tech Stack

### **Backend**
- **Framework**: FastAPI (Python 3.10+)
- **Machine Learning**: LightGBM, Scikit-Learn, Pandas, NumPy
- **Explainability**: SHAP (SHapley Additive exPlanations)
- **Clustering**: K-Means (`sklearn.cluster`)
- **Server**: Uvicorn

### **Frontend**
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Icons**: Lucide React
- **Visualization**: Recharts, Canvas Confetti

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

FastAPI server runs at `http://127.0.0.1:8000`  
Swagger API Docs available at `http://127.0.0.1:8000/docs`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

React application runs at `http://127.0.0.1:5173`

---

## 📄 License

MIT License. Built for Enterprise Customer Success & Retention Teams.
