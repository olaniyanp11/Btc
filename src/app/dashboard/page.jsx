"use client";

import { useState, useEffect, useContext } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import BitcoinChart from "../../components/BitCoinChart";
import { FiPieChart, FiBarChart } from "react-icons/fi";
import { CgProfile } from "react-icons/cg";
import { MdMoney } from "react-icons/md";
import Profile from "../../components/Profile";
import VerticalSidebar from "../../components/VerticalSidebar";
import VerticalInvestmentPlans from "../../components/VerticalInvestmentPlans";
import { useAuth } from "../../Auth/AuthContext";
import { userService } from "@/api/userService";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import ProtetedRoute from "../ProtectedRoute";
const Dashboard = () => {
  const [balance, setBalance] = useState(0);
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [referralLink, setReferralLink] = useState("");
  const [totalReferrals, setTotalReferrals] = useState(0);

  const copyReferralLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied to clipboard!");
  };

  const dbUrl = process.env.NEXT_PUBLIC_DB_URL;
  
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await userService.getDashboard();
        if (data.success) {
          setUser(data.data.user);
        } else {
          toast.error(data.message);
          setUser(null);
          router.push("/login");
        }
      } catch (err) {
        toast.error(err.message || "Failed to load dashboard");
        if (err.message === 'Unauthorized' || err.message === 'Not logged in') {
          router.push("/login");
        }
      }
    };

    const fetchReferralStats = async () => {
      try {
        const res = await userService.getReferralStats();
        if (res.success) {
          const stats = res.data || res.stats;
          if (stats) {
            setReferralLink(stats.referral_link || "");
            setTotalReferrals(stats.total_referrals || 0);
          }
        }
      } catch (err) {
        console.error("Referral stats fetch failed:", err);
      }
    };

    fetchDashboard();
    fetchReferralStats();
  }, [router, setUser]);

  const loadtransactions = async () => {
    if (!user?.id) return;
    try {  
      const res = await userService.getTransactions(user.id);

      if (res.success) {
        // Normalize to a guaranteed array
        const transactionsArray =
          (Array.isArray(res?.data?.transactions) && res.data.transactions) ||
          (Array.isArray(res?.data) && res.data) ||
          (Array.isArray(res?.raw?.transactions) && res.raw.transactions) ||
          (Array.isArray(res?.raw?.data) && res.raw.data) ||
          [];

        // ✅ Calculate balance for all approved transactions
        const bal = transactionsArray.reduce((sum, tx) => {
          if ((tx.status || tx.transaction_status || "").toLowerCase() === "approved") {
            return sum + Number(tx.amount);
          }
          return sum;
        }, 0);

        setBalance(bal);
        console.log("✅ Balance:", bal);
      } else {
        toast.error(res.error?.message || "Failed to load transactions");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching transactions");
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadtransactions();
    }
  }, [user?.id]);
  // Withdrawal data
  const [withdrawData, setWithdrawData] = useState({
    bitcoinAddress: "",
    amount: "",
  });

  // Sync bitcoin address from user profile when available
  useEffect(() => {
    if (user?.bitcoin_address) {
      setWithdrawData(prev => ({ ...prev, bitcoinAddress: user.bitcoin_address }));
    }
  }, [user]);

  // Update fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setWithdrawData((prev) => ({ ...prev, [name]: value }));
  };

  // Withdraw logic
  const handleWithdraw = async () => {
    if (!withdrawData.bitcoinAddress || !withdrawData.amount) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      const data = await userService.withdraw({
        bitcoin_address: withdrawData.bitcoinAddress.trim(),
        amount: parseFloat(withdrawData.amount),
      });

      if (data.success) {
        toast.success(data.raw?.message || "Withdrawal request submitted successfully!");
        setWithdrawData((prev) => ({
          ...prev,
          bitcoinAddress: "",
          amount: "",
        }));
        await loadtransactions(); // reload balance
      } else {
        toast.error(data.error?.message || data.raw?.message || "Withdrawal failed");
      }
    } catch (error) {
      console.error("Withdrawal error:", error);
      toast.error("Error submitting withdrawal");
    }
  };
if (!user) {
  return <div className="text-center py-20">Loading dashboard...</div>;
}

  const formatAmount = (val) => {
    if (val == null || val === "") return "0";
    const n = Number(val);
    if (!isFinite(n)) return val;
    if (Number.isInteger(n)) return n.toLocaleString();
    return n.toFixed(8).replace(/\.?0+$/, "");
  };

  return (
    <>
      <ProtetedRoute>
        <Nav />
        <section className="min-h-screen bg-white py-10 px-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Available Balance */}
            <div className="bg-gray-50 rounded-2xl shadow p-6 flex items-center justify-between gap-4">
              <div className="bg-primary p-3 rounded-full">
                <MdMoney className="text-white text-xl" />
              </div>
              <div className="text-primary font-bold text-xl">${formatAmount(balance)}</div>
              <div>
                <Button className="text-sm text-white">
                  Available Balance
                </Button>
              </div>
            </div>

            {/* Referral Link */}
            <div className="bg-gray-50 rounded-2xl shadow p-6 flex items-center justify-between gap-4">
              <div className="bg-primary p-3 rounded-full">
                <CgProfile className="text-white text-xl" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs text-gray-500 mb-1">Your Referral Link</p>
                <p className="text-sm font-medium truncate text-primary">
                  {referralLink || "Loading..."}
                </p>
              </div>
              <div>
                <Button 
                  onClick={copyReferralLink}
                  className="text-sm text-white"
                  disabled={!referralLink}
                >
                  Copy Link
                </Button>
              </div>
            </div>
          </div>

          {/* Withdraw + Deposit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Withdraw Funds */}
            <div className="bg-gray-50 rounded-2xl shadow p-6 flex items-center justify-between gap-4">
              <div className="bg-primary p-3 rounded-full">
                <FiPieChart className="text-white text-xl" />
              </div>

              <div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="text-sm text-white">
                      Withdraw Funds
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Withdraw Funds</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                      {/* Username */}
                      <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={user?.username || ""}
                          disabled
                          className="bg-gray-100"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={user?.email || ""}
                          disabled
                          className="bg-gray-100"
                        />
                      </div>

                      {/* Bitcoin Address */}
                      <div>
                        <Label htmlFor="bitcoinAddress">
                          Bitcoin Address *
                        </Label>
                        <Input
                          id="bitcoinAddress"
                          name="bitcoinAddress"
                          value={withdrawData.bitcoinAddress}
                          onChange={handleChange}
                          placeholder="Enter your BTC address"
                          required
                        />
                      </div>

                      {/* Amount */}
                      <div>
                        <Label htmlFor="amount">Amount *</Label>
                        <Input
                          id="amount"
                          name="amount"
                          type="number"
                          min="1"
                          value={withdrawData.amount}
                          onChange={handleChange}
                          placeholder="Enter amount"
                          required
                        />
                      </div>

                      {/* Submit */}
                      <Button
                        className="w-full"
                        onClick={handleWithdraw}
                        disabled={
                          !withdrawData.bitcoinAddress || !withdrawData.amount
                        }
                      >
                        Withdraw
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Deposit Funds */}
            <div className="bg-white rounded-2xl shadow p-6 flex items-center justify-between gap-4">
              <div className="bg-primary p-3 rounded-full">
                <FiBarChart className="text-white text-xl" />
              </div>
              <div>
                <VerticalInvestmentPlans />
              </div>
            </div>
          </div>

          <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {user && <Profile user={user} setUser={setUser} />}
            {user && <VerticalSidebar user={user} />}
          </div>
          {/* Bitcoin Chart */}
          <BitcoinChart />
        </section>
        <Footer />
      </ProtetedRoute>
    </>
  );
};

export default Dashboard;
