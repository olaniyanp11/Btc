import InvestmentClient from "../InvestmentClient";

const plan = {
  name: "Platinum plan",
  minimum: 40000,
  maximum: 60000,
  referral: "5%",
  duration: "3 weeks",
  profit: "56% + Investment",
  category: "Investment Plan",
};

const relatedPlans = [
  { name: "Starter plan", category: "Investment Plan" },
  { name: "Silver plan", category: "Investment Plan" },
  { name: "Gold plan", category: "Investment Plan" },
];

export default function PlatinumPlanPage() {
  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}