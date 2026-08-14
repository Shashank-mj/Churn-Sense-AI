import re
from typing import Dict, Any, List
import pandas as pd
from app.ml.pipeline import ChurnMLPipeline
from app.ml.explainer import ExplainableAI
from app.ml.retention import RetentionRecommendationEngine

class ChurnBotAssistant:
    def __init__(self, pipeline: ChurnMLPipeline, explainer: ExplainableAI):
        self.pipeline = pipeline
        self.explainer = explainer

    def process_query(self, query_text: str) -> Dict[str, Any]:
        text = query_text.strip().lower()
        df = self.pipeline.df_raw

        # 1. Customer specific query (e.g. "Why is customer 7590-WBKGD likely to churn?" or "7590-WBKGD")
        id_match = re.search(r'\b[0-9]{4}-[a-z]{4}\b|\bcustomer\s+([0-9a-z-]+)\b|\b([0-9a-z-]+-[0-9a-z-]+)\b', text)
        target_customer = None

        if id_match:
            raw_id = id_match.group(0).upper().replace("CUSTOMER ", "").strip()
            # Match customer in dataset
            matched_row = df[df['customerID'].str.upper() == raw_id]
            if len(matched_row) > 0:
                target_customer = matched_row.iloc[0].to_dict()

        if target_customer is not None:
            c_id = target_customer["customerID"]
            prob, pred, risk = self.pipeline.predict_single(target_customer)
            explanation = self.explainer.explain_customer(target_customer)
            retention = RetentionRecommendationEngine.generate_recommendations(target_customer, risk, prob * 100)

            top_recs = retention["recommended_actions"][:2]
            rec_titles = ", ".join([r["title"] for r in top_recs])

            answer = (
                f"**Customer {c_id} Analysis**:\n\n"
                f"• **Risk Level**: **{risk}% Risk Score** ({'HIGH / CRITICAL' if risk > 50 else 'LOW / MEDIUM'})\n"
                f"• **Contract**: {target_customer.get('Contract')}\n"
                f"• **Monthly Charges**: ${target_customer.get('MonthlyCharges')}/mo | **Tenure**: {target_customer.get('tenure')} months\n\n"
                f"**Primary Churn Risk Drivers**:\n"
                + "\n".join([f"  - {exp}" for exp in explanation["narrative_explanation"]]) + "\n\n"
                f"**Recommended Retention Action**:\n{rec_titles} (Est. Revenue Saved: ${retention['financial_summary']['total_retained_revenue']:,.2f})"
            )

            return {
                "answer": answer,
                "customer_id": c_id,
                "risk_score": risk,
                "churn_probability": round(prob * 100, 1),
                "actions": top_recs
            }

        # 2. High Risk query
        if "high risk" in text or "high-risk" in text or "top churn" in text or "at risk" in text:
            df_scored = self.pipeline.predict_batch(df)
            high_risk_df = df_scored[df_scored['Risk_Score'] >= 60].sort_values('Risk_Score', ascending=False)
            
            top_5 = high_risk_df.head(5)[['customerID', 'Contract', 'MonthlyCharges', 'Risk_Score', 'Risk_Level']].to_dict('records')
            
            total_high = len(high_risk_df)
            monthly_loss = high_risk_df['MonthlyCharges'].sum()

            answer = (
                f"Found **{total_high} high-risk customers** representing **${monthly_loss:,.2f}/mo** in vulnerable recurring revenue.\n\n"
                f"**Top At-Risk Accounts**:\n"
                + "\n".join([f"• **{c['customerID']}** - {c['Contract']} | ${c['MonthlyCharges']}/mo | **Risk Score: {c['Risk_Score']}%** ({c['Risk_Level']})" for c in top_5])
                + "\n\n*Tip: Click any customer ID in the dashboard to open 360 XAI Driver Inspection.*"
            )

            return {
                "answer": answer,
                "high_risk_count": total_high,
                "monthly_at_risk_revenue": round(monthly_loss, 2),
                "customers": top_5
            }

        # 3. How to reduce churn / strategies
        if "reduce" in text or "strategy" in text or "how to" in text or "recommendation" in text:
            answer = (
                "**Executive Action Plan to Reduce Churn**:\n\n"
                "1. **Convert Month-to-Month Contracts**: Offer a 10–15% annual discount incentive to lock high-risk users into 1-Year or 2-Year contracts (reduces churn probability by ~45%).\n"
                "2. **Proactive Technical Onboarding**: Automatically attach free Priority Support to Fiber Optic subscribers who haven't selected TechSupport.\n"
                "3. **Auto-Pay Enrolment**: Offer a $15 statement credit for switching from Electronic Check to automatic Credit Card payments (reduces payment failure friction).\n"
                "4. **High-Value Account Outreach**: Trigger immediate phone calls from Customer Success for accounts with Monthly Charges > $85 and tenure < 12 months."
            )
            return {"answer": answer}

        # General response
        answer = (
            f"I am your **ChurnSense AI Assistant**. You can ask me:\n"
            f"• *Why is customer [ID] likely to churn?*\n"
            f"• *Show high-risk customers*\n"
            f"• *How can we reduce churn?*\n"
            f"• *Generate retention plan for customer [ID]*\n\n"
            f"Currently monitoring **{len(df)} customer records** with active model **{self.pipeline.active_model_name}**."
        )

        return {"answer": answer}
