import pandas as pd
import numpy as np
from typing import Dict, Any, List
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA

class CustomerSegmentationEngine:
    def __init__(self):
        self.kmeans = KMeans(n_clusters=5, random_state=42, n_init=10)
        self.pca = PCA(n_components=2)
        self.cluster_labels_map = {
            0: {"name": "VIP Enterprise Customers", "color": "#10B981", "desc": "High tenure, high monthly spend, low churn risk"},
            1: {"name": "Loyal Value Subscribers", "color": "#3B82F6", "desc": "Long-term contract, steady revenue, reliable engagement"},
            2: {"name": "At-Risk Fiber Customers", "color": "#EF4444", "desc": "High charges, month-to-month contract, low tech support usage"},
            3: {"name": "New Onboarding Cohort", "color": "#8B5CF6", "desc": "Tenure < 6 months, high initial support requests"},
            4: {"name": "Dormant Budget Users", "color": "#F59E0B", "desc": "Low monthly charges, basic tier service, moderate inactivity"}
        }

    def fit_transform(self, df_raw: pd.DataFrame) -> Dict[str, Any]:
        features = df_raw[['tenure', 'MonthlyCharges', 'TotalCharges']].copy()
        features['TotalCharges'] = pd.to_numeric(features['TotalCharges'], errors='coerce').fillna(0)

        # Scale for clustering
        from sklearn.preprocessing import StandardScaler
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(features)

        clusters = self.kmeans.fit_predict(X_scaled)
        pca_coords = self.pca.fit_transform(X_scaled)

        points = []
        cluster_counts = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0}

        for idx, row in df_raw.iterrows():
            c_id = int(clusters[idx])
            cluster_counts[c_id] += 1
            info = self.cluster_labels_map[c_id]
            points.append({
                "customerID": row["customerID"],
                "x": float(np.round(pca_coords[idx, 0], 3)),
                "y": float(np.round(pca_coords[idx, 1], 3)),
                "cluster_id": c_id,
                "cluster_name": info["name"],
                "color": info["color"],
                "tenure": int(row["tenure"]),
                "monthly_charges": float(row["MonthlyCharges"]),
                "churn": row["Churn"]
            })

        segment_summaries = []
        total = len(df_raw)
        for c_id, info in self.cluster_labels_map.items():
            cnt = cluster_counts[c_id]
            pct = round((cnt / total) * 100, 1) if total > 0 else 0
            segment_summaries.append({
                "cluster_id": c_id,
                "name": info["name"],
                "color": info["color"],
                "description": info["desc"],
                "customer_count": cnt,
                "percentage": pct
            })

        return {
            "scatter_points": points[:250],  # Sample points for performance
            "segments": segment_summaries
        }
