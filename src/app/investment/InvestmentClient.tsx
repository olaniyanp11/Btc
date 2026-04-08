"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { toast } from "react-hot-toast";
import { userService } from "@/api/userService";
import Wallet from "@/components/Wallet";

const slugify = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

interface InvestmentPlan {
  name: string;
  minimum: number;
  maximum: number;
  referral: string;
  duration: string;
  profit: string;
  category: string;
}

interface RelatedPlan {
  name: string;
  category: string;
}

export default function InvestmentClient({ 
  plan, 
  relatedPlans 
}: { 
  plan: InvestmentPlan; 
  relatedPlans: RelatedPlan[]; 
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  
  const wallets = {
    BTC: {
      address: "bc1qha5jmjwr6rwyruchvy8zcyaqm48vjfyr6djr2l",
      label: "Bitcoin (BTC)",
    },
    TRC20: {
      address: "TKNfwpKQkzP8BvHg2QyAMXqKrKSap3Aaj7",
      label: "USDT (TRC20)",
    },
    ETH: {
      address: "0x000b19DCa6cA399E608BE12929ba47b9b8acBff6",
      label: "Ethereum (ERC20)",
    },
  };

  type WalletKey = keyof typeof wallets;
  const [selectedWallet, setSelectedWallet] = useState<WalletKey>("BTC");

  const handleInvest = async () => {
    const investAmount = Number(amount);
    if (!investAmount || investAmount < plan.minimum || investAmount > plan.maximum) {
      toast.error(`Enter an amount between $${plan.minimum} and $${plan.maximum}`);
      return;
    }

    try {
      const data = await userService.deposit({
        plan: plan.name,
        amount: investAmount,
      });

      if (data.success) {
        toast.success(data.raw?.message || "Investment created successfully!");
        router.push("/dashboard");
      } else {
        toast.error(data.error?.message || "Failed to create investment");
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong. Try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Nav />
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 space-y-10">
        <div className="flex flex-col md:flex-row items-center gap-10 w-full max-w-4xl">
          <div className="bg-primary text-white rounded-lg shadow-lg p-6 w-full max-w-md flex flex-col items-center">
            <Image src="/images/plan.png" width={150} height={150} alt={plan.name} className="mb-4" />
            <h1 className="text-3xl font-bold mb-2">{plan.name}</h1>
            <div className="flex flex-col gap-2 w-full text-left mb-4">
              <p>Minimum: ${plan.minimum}</p>
              <p>Maximum: ${plan.maximum}</p>
              <p>Referral: {plan.referral}</p>
              <p>Duration: {plan.duration}</p>
              <p>Profit: {plan.profit}</p>
              <p>Category: {plan.category}</p>
            </div>
            <div className="w-full mb-4">
              <label htmlFor="amount" className="block mb-1 font-semibold">Enter Your Amount $</label>
              <Input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Amount between ${plan.minimum} - ${plan.maximum}`}
                className="w-full border border-gray-300 rounded p-2 text-white"
              />
            </div>
            <Button className="w-full bg-accent text-white" onClick={handleInvest}>Invest Now</Button>
          </div>

          <div className="flex flex-col gap-6 w-full max-w-sm">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <label className="block text-sm font-semibold mb-3 text-gray-700">Select Payment Method</label>
              <div className="flex flex-col gap-2">
                {(Object.keys(wallets) as WalletKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setSelectedWallet(key)}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                      selectedWallet === key
                        ? "border-accent bg-accent/5 text-accent shadow-sm"
                        : "border-gray-200 hover:border-gray-300 text-gray-600"
                    }`}
                  >
                    <span className="font-medium text-sm">{wallets[key].label}</span>
                    {selectedWallet === key && (
                      <div className="w-2 h-2 rounded-full bg-accent" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <Wallet walletAddress={wallets[selectedWallet].address} />
          </div>
        </div>

        <div className="space-y-4 w-full max-w-4xl">
          <h2 className="text-2xl font-bold">Related Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedPlans.map((p) => (
              <div key={p.name} className="bg-primary text-white p-4 rounded-lg shadow-md text-center">
                <Image src="/images/plan.png" width={150} height={150} alt={p.name} className="mb-4 mx-auto" />
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm mb-2">Category: {p.category}</p>
                <Link href={`/investment/${slugify(p.name)}/`} className="text-white bg-accent px-3 py-1 rounded mt-2 inline-block">Quick View</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}