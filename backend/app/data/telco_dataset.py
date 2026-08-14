import pandas as pd
import numpy as np
import random
from typing import Tuple, List, Dict, Any

def generate_ibm_telco_dataset(n_samples: int = 1200, seed: int = 42) -> pd.DataFrame:
    """
    Generates a realistic synthetic version of the IBM Telecom Customer Churn Dataset.
    Features align strictly with IBM Telco benchmark attributes.
    """
    np.random.seed(seed)
    random.seed(seed)

    genders = ["Female", "Male"]
    yes_no = ["No", "Yes"]
    internet_services = ["DSL", "Fiber optic", "No"]
    contracts = ["Month-to-month", "One year", "Two year"]
    payment_methods = [
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)"
    ]

    records = []

    for i in range(1, n_samples + 1):
        cust_id = f"{random.randint(1000, 9999)}-{random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}{random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}{random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}{random.choice('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}"
        gender = np.random.choice(genders)
        senior = int(np.random.choice([0, 1], p=[0.84, 0.16]))
        partner = np.random.choice(yes_no, p=[0.52, 0.48])
        dependents = np.random.choice(yes_no, p=[0.70, 0.30])
        
        # Tenure in months (1 to 72)
        tenure = int(np.random.choice(np.arange(1, 73)))
        
        phone = np.random.choice(yes_no, p=[0.10, 0.90])
        if phone == "No":
            multiple_lines = "No phone service"
        else:
            multiple_lines = np.random.choice(["No", "Yes"], p=[0.52, 0.48])

        internet = np.random.choice(internet_services, p=[0.34, 0.44, 0.22])

        if internet == "No":
            sec = back = dev = tech = tv = movies = "No internet service"
            base_charge = 20.0 + np.random.normal(2, 1)
        else:
            sec = np.random.choice(yes_no, p=[0.72 if internet == "Fiber optic" else 0.50, 0.28 if internet == "Fiber optic" else 0.50])
            back = np.random.choice(yes_no, p=[0.60, 0.40])
            dev = np.random.choice(yes_no, p=[0.60, 0.40])
            tech = np.random.choice(yes_no, p=[0.75 if internet == "Fiber optic" else 0.55, 0.25 if internet == "Fiber optic" else 0.45])
            tv = np.random.choice(yes_no, p=[0.55, 0.45])
            movies = np.random.choice(yes_no, p=[0.55, 0.45])
            
            base = 50.0 if internet == "DSL" else 75.0
            addons = sum([1 for item in [sec, back, dev, tech, tv, movies] if item == "Yes"]) * 6.5
            base_charge = base + addons + np.random.normal(0, 3)

        contract = np.random.choice(contracts, p=[0.55, 0.24, 0.21])
        paperless = np.random.choice(yes_no, p=[0.40, 0.60])
        payment = np.random.choice(payment_methods, p=[0.34, 0.23, 0.22, 0.21])

        monthly_charges = round(max(18.25, min(118.75, base_charge)), 2)
        total_charges = round(monthly_charges * tenure + np.random.uniform(-10, 10), 2)
        if tenure == 0:
            total_charges = 0.0

        # Calculate empirical churn likelihood based on classic Telco predictors
        churn_score = 0.0
        if contract == "Month-to-month":
            churn_score += 0.45
        elif contract == "One year":
            churn_score += 0.15
        
        if internet == "Fiber optic":
            churn_score += 0.25
        
        if tech == "No":
            churn_score += 0.20
        
        if sec == "No":
            churn_score += 0.15
        
        if payment == "Electronic check":
            churn_score += 0.18
        
        if tenure < 12:
            churn_score += 0.25
        elif tenure > 48:
            churn_score -= 0.30
        
        if monthly_charges > 85.0:
            churn_score += 0.15

        churn_prob = 1.0 / (1.0 + np.exp(-churn_score + 0.5))
        churn = "Yes" if (np.random.random() < churn_prob) else "No"

        records.append({
            "customerID": cust_id,
            "gender": gender,
            "SeniorCitizen": senior,
            "Partner": partner,
            "Dependents": dependents,
            "tenure": tenure,
            "PhoneService": phone,
            "MultipleLines": multiple_lines,
            "InternetService": internet,
            "OnlineSecurity": sec,
            "OnlineBackup": back,
            "DeviceProtection": dev,
            "TechSupport": tech,
            "StreamingTV": tv,
            "StreamingMovies": movies,
            "Contract": contract,
            "PaperlessBilling": paperless,
            "PaymentMethod": payment,
            "MonthlyCharges": monthly_charges,
            "TotalCharges": total_charges,
            "Churn": churn
        })

    df = pd.DataFrame(records)
    
    # Inject hardcoded demo customer expected by the frontend
    demo_cust = {
        "customerID": "7590-WBKGD",
        "gender": "Female",
        "SeniorCitizen": 0,
        "Partner": "Yes",
        "Dependents": "No",
        "tenure": 1,
        "PhoneService": "No",
        "MultipleLines": "No phone service",
        "InternetService": "DSL",
        "OnlineSecurity": "No",
        "OnlineBackup": "Yes",
        "DeviceProtection": "No",
        "TechSupport": "No",
        "StreamingTV": "No",
        "StreamingMovies": "No",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check",
        "MonthlyCharges": 29.85,
        "TotalCharges": 29.85,
        "Churn": "Yes"
    }
    df = pd.concat([df, pd.DataFrame([demo_cust])], ignore_index=True)
    
    return df
