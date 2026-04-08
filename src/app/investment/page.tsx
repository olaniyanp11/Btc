import InvestmentClient from "./InvestmentClient";
import { notFound } from "next/navigation";

const plans = [
  {
    name: "Starter plan",
    minimum: 200,
    maximum: 5000,
    referral: "5%",
    duration: "7 days",
    profit: "16% + Investment",
    category: "Investment Plan",
  },
  {
    name: "Silver plan",
    minimum: 5000,
    maximum: 11000,
    referral: "5%",
    duration: "2 weeks",
    profit: "25% + Investment",
    category: "Investment Plan",
  },
  {
    name: "Gold plan",
    minimum: 11000,
    maximum: 22000,
    referral: "5%",
    duration: "2 weeks",
    profit: "36% + Investment",
    category: "Investment Plan",
  },
  {
    name: "Diamond plan",
    minimum: 22000,
    maximum: 40000,
    referral: "5%",
    duration: "3 weeks",
    profit: "45% + Investment",
    category: "Investment Plan",
  },
  {
    name: "Platinum plan",
    minimum: 40000,
    maximum: 60000,
    referral: "5%",
    duration: "3 weeks",
    profit: "56% + Investment",
    category: "Investment Plan",
  },
];

const slugify = (name: string): string => 
  name.toLowerCase().replace(/\s+/g, "-");

export async function generateStaticParams() {
  return plans.map((p) => ({
    plan: slugify(p.name),
  }));
}

// Important for static export (output: 'export')
export const dynamicParams = false;

export default async function InvestmentPlanPage({
  params,
}: {
  params: Promise<{ plan: string }>;
}) {
  const { plan: planSlug } = await params;

  const plan = plans.find((p) => slugify(p.name) === planSlug);

  if (!plan) {
    notFound();
  }

  const relatedPlans = plans.filter((p) => p.name !== plan.name);

  return <InvestmentClient plan={plan} relatedPlans={relatedPlans} />;
}