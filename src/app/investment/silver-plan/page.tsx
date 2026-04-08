import InvestmentClient from "../InvestmentClient";

const plan = {
  name: "Silver plan",
  minimum: 5000,
  maximum: 11000,
  referral: "5%",
  duration: "2 weeks",
  profit: "25% + Investment",
  category: "Investment Plan",
};

const relatedPlans = [
  { name: "Starter plan", category: "Investment Plan" },
  { name: "Gold plan", category: "Investment Plan" },
  { name: "Diamond plan", category: "Investment Plan" },
];

export default function SilverPlanPage() {
  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}