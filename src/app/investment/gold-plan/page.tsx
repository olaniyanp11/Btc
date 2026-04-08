import InvestmentClient from "../InvestmentClient";

const plan = {
  name: "Gold plan",
  minimum: 11000,
  maximum: 22000,
  referral: "5%",
  duration: "2 weeks",
  profit: "36% + Investment",
  category: "Investment Plan",
};

const relatedPlans = [
  { name: "Starter plan", category: "Investment Plan" },
  { name: "Silver plan", category: "Investment Plan" },
  { name: "Diamond plan", category: "Investment Plan" },
];

export default function GoldPlanPage() {
  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}