from typing import Dict, Any, List

class RetentionRecommendationEngine:
    @staticmethod
    def generate_recommendations(customer_dict: Dict[str, Any], risk_score: int, churn_prob: float) -> Dict[str, Any]:
        monthly = float(customer_dict.get("MonthlyCharges", 70.0))
        contract = str(customer_dict.get("Contract", "Month-to-month"))
        tech_support = str(customer_dict.get("TechSupport", "No"))
        payment = str(customer_dict.get("PaymentMethod", ""))
        tenure = int(customer_dict.get("tenure", 12))

        recommendations = []
        
        # Action 1: Contract Lock-in / Discount
        if contract == "Month-to-month":
            discount_pct = 15 if risk_score > 70 else 10
            new_monthly = round(monthly * (1.0 - discount_pct / 100.0), 2)
            monthly_savings_offer = round(monthly - new_monthly, 2)
            annual_revenue_saved = round(new_monthly * 12, 2)

            recommendations.append({
                "id": "rec-1",
                "title": f"Offer {discount_pct}% Discount on 1-Year Contract Switch",
                "category": "Contract Retention",
                "urgency": "High" if risk_score > 75 else "Medium",
                "badge_color": "#EF4444" if risk_score > 75 else "#F59E0B",
                "action_type": "Discount Offer",
                "details": f"Transition customer from Month-to-month to 1-Year plan at ${new_monthly}/mo (save ${monthly_savings_offer}/mo).",
                "est_cost": round(monthly_savings_offer * 12, 2),
                "est_saved_revenue": annual_revenue_saved,
                "roi_multiplier": "4.2x",
                "success_probability": "78%"
            })

        # Action 2: Premium Support Upgrade
        if tech_support == "No":
            recommendations.append({
                "id": "rec-2",
                "title": "Upgrade to Complimentary VIP 24/7 Tech Support",
                "category": "Service Enhancement",
                "urgency": "High" if risk_score > 60 else "Low",
                "badge_color": "#3B82F6",
                "action_type": "Free Upgrade",
                "details": "Attach free 3-month Priority Support package to resolve setup & technical friction.",
                "est_cost": 25.0,
                "est_saved_revenue": round(monthly * 12, 2),
                "roi_multiplier": "12.0x",
                "success_probability": "84%"
            })

        # Action 3: Executive Account Manager Call
        if risk_score >= 75 or (monthly > 85.0 and tenure < 12):
            recommendations.append({
                "id": "rec-3",
                "title": "Trigger Priority Customer Success Outreach Call",
                "category": "Executive Touchpoint",
                "urgency": "Immediate",
                "badge_color": "#DC2626",
                "action_type": "Call Customer",
                "details": "Schedule 1-on-1 call with Senior Relationship Specialist to review billing feedback.",
                "est_cost": 15.0,
                "est_saved_revenue": round(monthly * 12, 2),
                "roi_multiplier": "20.5x",
                "success_probability": "91%"
            })

        # Action 4: Auto-pay incentive
        if "Electronic check" in payment:
            recommendations.append({
                "id": "rec-4",
                "title": "$15 One-time Credit for Switching to Auto-Pay Credit Card",
                "category": "Payment Optimization",
                "urgency": "Standard",
                "badge_color": "#10B981",
                "action_type": "Loyalty Reward",
                "details": "Offer $15 statement credit to enroll in automated credit card/bank billing.",
                "est_cost": 15.0,
                "est_saved_revenue": round(monthly * 6, 2),
                "roi_multiplier": "5.0x",
                "success_probability": "65%"
            })

        # Fallback if no specific condition triggered
        if len(recommendations) == 0:
            recommendations.append({
                "id": "rec-def",
                "title": "Send VIP Loyalty Perks & Annual Account Review",
                "category": "Relationship Maintenance",
                "urgency": "Low",
                "badge_color": "#10B981",
                "action_type": "Loyalty Reward",
                "details": "Send personalized thank-you message with early access to upcoming features.",
                "est_cost": 5.0,
                "est_saved_revenue": round(monthly * 12, 2),
                "roi_multiplier": "15.0x",
                "success_probability": "95%"
            })

        total_saved = sum(r["est_saved_revenue"] for r in recommendations)
        total_cost = sum(r["est_cost"] for r in recommendations)
        net_value = round(total_saved - total_cost, 2)

        return {
            "risk_score": risk_score,
            "churn_probability": churn_prob,
            "recommended_actions": recommendations,
            "financial_summary": {
                "total_estimated_cost": total_cost,
                "total_retained_revenue": total_saved,
                "net_value_saved": net_value,
                "overall_roi": f"{round(total_saved / max(1.0, total_cost), 1)}x"
            }
        }
