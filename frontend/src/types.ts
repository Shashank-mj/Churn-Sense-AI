export interface CustomerProfile {
  customerID: string;
  gender: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges: number;
  Churn?: string;
  Risk_Score?: number;
  Risk_Level?: 'Low' | 'Medium' | 'High' | 'Critical';
  Churn_Probability?: number;
}

export interface WaterfallItem {
  feature: string;
  feature_value: string;
  shap_value: number;
  impact_pct: number;
  direction: 'Increases Risk' | 'Decreases Risk' | 'Neutral';
  badge: 'danger' | 'success' | 'secondary';
}

export interface ExplanationData {
  risk_score: number;
  churn_probability: number;
  base_value: number;
  waterfall: WaterfallItem[];
  top_positive_drivers: WaterfallItem[];
  top_negative_drivers: WaterfallItem[];
  narrative_explanation: string[];
}

export interface RetentionAction {
  id: string;
  title: string;
  category: string;
  urgency: 'Immediate' | 'High' | 'Medium' | 'Low' | 'Standard';
  badge_color: string;
  action_type: 'Discount Offer' | 'Free Upgrade' | 'Call Customer' | 'Loyalty Reward';
  details: string;
  est_cost: number;
  est_saved_revenue: number;
  roi_multiplier: string;
  success_probability: string;
}

export interface RetentionSummary {
  risk_score: number;
  churn_probability: number;
  recommended_actions: RetentionAction[];
  financial_summary: {
    total_estimated_cost: number;
    total_retained_revenue: number;
    net_value_saved: number;
    overall_roi: string;
  };
}

export interface SinglePredictionResponse {
  customerID: string;
  churn_probability: number;
  churn_prediction: 'Yes' | 'No';
  risk_score: number;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  confidence: number;
  explanation: ExplanationData;
  retention: RetentionSummary;
}

export interface AnalyticsOverview {
  total_customers: number;
  churn_rate_pct: number;
  retention_rate_pct: number;
  total_mrr: number;
  at_risk_mrr: number;
  projected_annual_loss: number;
  risk_level_breakdown: {
    Low: number;
    Medium: number;
    High: number;
    Critical: number;
  };
  contract_analytics: Array<{
    contract: string;
    stay_count: number;
    churn_count: number;
    churn_rate: number;
  }>;
  tenure_cohort_churn: Record<string, number>;
  monthly_trend: Array<{
    month: string;
    churn_rate: number;
    retained_revenue: number;
    lost_revenue: number;
  }>;
}

export interface ModelMetrics {
  model_name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  auc_roc: number;
  roc_curve: Array<{ fpr: number; tpr: number }>;
  precision_recall_curve: Array<{ precision: number; recall: number }>;
  confusion_matrix: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
  };
  feature_importance: Array<{
    feature: string;
    importance: number;
  }>;
}

export interface SegmentPoint {
  customerID: string;
  x: number;
  y: number;
  cluster_id: number;
  cluster_name: string;
  color: string;
  tenure: number;
  monthly_charges: number;
  churn: string;
}

export interface SegmentSummary {
  cluster_id: number;
  name: string;
  color: string;
  description: string;
  customer_count: number;
  percentage: number;
}

export interface SegmentationResponse {
  scatter_points: SegmentPoint[];
  segments: SegmentSummary[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  data?: any;
}
