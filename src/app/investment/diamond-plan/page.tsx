import InvestmentClient from "../InvestmentClient";

const plan = {
  name: "Diamond plan",
  minimum: 22000,
  maximum: 40000,
  referral: "5%",
  duration: "3 weeks",
  profit: "45% + Investment",
  category: "Investment Plan",
};

const relatedPlans = [
  { name: "Starter plan", category: "Investment Plan" },
  { name: "Silver plan", category: "Investment Plan" },
  { name: "Gold plan", category: "Investment Plan" },
];

export default function DiamondPlanPage() {
  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}