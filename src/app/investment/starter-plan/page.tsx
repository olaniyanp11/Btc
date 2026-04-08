import InvestmentClient from "../InvestmentClient";

const plan = {
  name: "Starter plan",
  minimum: 200,
  maximum: 5000,
  referral: "5%",
  duration: "7 days",
  profit: "16% + Investment",
  category: "Investment Plan",
};

const relatedPlans = [
  { name: "Silver plan", category: "Investment Plan" },
  { name: "Gold plan", category: "Investment Plan" },
  { name: "Diamond plan", category: "Investment Plan" },
];

export default function StarterPlanPage() {
  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}