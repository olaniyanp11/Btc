"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  FiHome,
  FiLogOut,
  FiList,
  FiCreditCard,
  FiUser,
  FiUsers,
  FiMenu,
  FiX,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { userService } from "@/api/userService";

const VerticalSidebar = ({ user }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [transactions, setTransactions] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [referralStats, setReferralStats] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  const dbUrl = process.env.NEXT_PUBLIC_DB_URL;

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: <FiHome /> },
    { id: "transactions", label: "Transactions History", icon: <FiList /> },
    { id: "referrals", label: "My Referrals", icon: <FiUsers /> },
    { id: "addresses", label: "Addresses", icon: <FiCreditCard /> },
    { id: "account", label: "Account Details", icon: <FiUser /> },
    { id: "logout", label: "Logout", icon: <FiLogOut /> },
  ];

  const buttonClass = (tabId) =>
    `flex items-center gap-2 px-4 py-3 rounded-md font-semibold hover:bg-gray-100 transition cursor-pointer ${
      activeTab === tabId
        ? "bg-accent/10 border-l-4 border-accent text-accent"
        : "text-gray-700"
    }`;

  const handleLogout = async () => {
    try {
      const data = await userService.logout();
      if (data.success) {
        localStorage.removeItem("user");
        sessionStorage.clear();
        toast.success("Logged out successfully");
        router.push("/login");
      }
    } catch (err) {
      console.error(err);
      toast.error("Logout failed");
    }
  };

  const loadTransactions = async () => {
    if (!user?.id) return;
    try {
      const res = await userService.getTransactions(user.id);
      if (res.success) {
        const list =
          (Array.isArray(res?.data?.transactions) && res.data.transactions) ||
          (Array.isArray(res?.data) && res.data) ||
          (Array.isArray(res?.raw?.transactions) && res.raw.transactions) ||
          (Array.isArray(res?.raw?.data) && res.raw.data) ||
          [];
        setTransactions(list);
      } else {
        toast.error(res.error?.message || "Failed to load transactions");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching transactions");
    }
  };

  const loadReferrals = async () => {
    try {
      const res = await userService.getReferrals();
      if (res.success) {
        setReferrals(res.referrals || res.data?.referrals || []);
      }
      const statsRes = await userService.getReferralStats();
      if (statsRes.success) {
        setReferralStats(statsRes.stats || statsRes.data?.stats || {});
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching referrals");
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadTransactions();
      loadReferrals();
    }
  }, [user?.id]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      {/* Mobile Top Bar */}
      <div className="flex justify-between items-center px-4 py-3 bg-white shadow-md md:hidden">
        <h1 className="font-bold text-lg">{user?.username || "User"}</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-2xl"
        >
          {sidebarOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed md:static top-0 left-0 z-50 bg-white shadow-lg h-full md:h-auto w-64 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-6 border-b border-gray-200 text-center">
          <div className="text-xl font-bold">{user?.username || "User"}</div>
        </div>
        <div className="flex flex-col gap-1 p-3">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={buttonClass(tab.id)}
              onClick={() => {
                if (tab.id === "logout") handleLogout();
                else {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }
              }}
            >
              {tab.icon}
              {tab.label}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-5 md:p-8 mt-14 md:mt-0">
        {activeTab === "dashboard" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Dashboard</h2>
            <p className="text-gray-600 leading-relaxed">
              Welcome back,{" "}
              <span className="font-medium">{user?.username}</span>! From your
              account dashboard, you can view your transaction history, manage
              your addresses, and edit your account details.
            </p>
          </div>
        )}

        {activeTab === "referrals" && (
          <div className="w-full">
            <h2 className="text-2xl font-semibold mb-4">My Referrals</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-gray-500 text-sm">Total Referrals</p>
                <p className="text-2xl font-bold text-primary">{referralStats.total_referrals || 0}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <p className="text-gray-500 text-sm">Your Referral Code</p>
                <p className="text-2xl font-bold text-primary uppercase">{referralStats.referral_code || user?.referral_code || "N/A"}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="font-semibold text-gray-700">Referral List</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3 text-left">Username</th>
                      <th className="p-3 text-left">Email</th>
                      <th className="p-3 text-left">Joined At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {referrals.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-gray-400">
                          You haven't referred anyone yet.
                        </td>
                      </tr>
                    ) : (
                      referrals.map((ref) => (
                        <tr key={ref.id} className="hover:bg-gray-50 transition">
                          <td className="p-3 font-medium">{ref.username}</td>
                          <td className="p-3 text-gray-600">{ref.email}</td>
                          <td className="p-3 text-gray-500">
                            {new Date(ref.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
          <div className="w-full">
            <h2 className="text-2xl font-semibold mb-4">
              Transactions History
            </h2>
            <Button onClick={loadTransactions} className="mb-4">
              Reload Transactions
            </Button>

            {Array.isArray(transactions) && transactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 text-sm">
                  <thead className="bg-gray-100 text-gray-800">
                    <tr>
                      <th className="p-2 border">ID</th>
                      <th className="p-2 border">Amount</th>
                      <th className="p-2 border">Plan</th>
                      <th className="p-2 border">Status</th>
                      <th className="p-2 border">Date</th>
                      <th className="p-2 border hidden sm:table-cell">
                        Wallet Address
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(transactions) ? transactions : []).map((tx) => {
                      const isWithdrawal =
                        tx.transaction_type?.toLowerCase() === "withdrawal";
                      const statusValue = isWithdrawal
                        ? tx.withdrawal_status || "N/A"
                        : tx.transaction_status || "N/A";
                      const statusColor =
                        statusValue.toLowerCase() === "approved"
                          ? "text-green-600"
                          : statusValue.toLowerCase() === "pending"
                          ? "text-yellow-600"
                          : "text-red-600";
                      const createdAt = tx.created_at
                        ? new Date(tx.created_at).toLocaleString()
                        : "N/A";

                      return (
                        <tr
                          key={tx.id}
                          className={`${
                            isWithdrawal ? "bg-red-50" : "bg-green-50"
                          } hover:bg-gray-100 transition`}
                        >
                          <td className="p-2 border text-center font-semibold">
                            #{tx.id}
                          </td>
                          <td className="p-2 border text-center">
                            ${tx.amount}
                          </td>
                          <td className="p-2 border text-center capitalize">
                            {isWithdrawal
                              ? "Withdrawal"
                              : tx.plan_name || "Deposit"}
                          </td>
                          <td
                            className={`p-2 border text-center font-semibold ${statusColor}`}
                          >
                            {statusValue}
                          </td>
                          <td className="p-2 border text-center text-gray-600">
                            {createdAt}
                          </td>
                          <td className="p-2 border text-center text-gray-800 hidden sm:table-cell">
                            {isWithdrawal
                              ? tx.target_address || "No wallet"
                              : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-600 text-center py-6">
                No transactions found.
              </p>
            )}
          </div>
     



        {activeTab === "addresses" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Addresses</h2>
            <p className="text-gray-600">Manage your saved addresses here.</p>
          </div>
        )}

        {activeTab === "account" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Account Details</h2>
            <div className="text-gray-700 space-y-2">
              <p>
                <strong>Username:</strong> {user?.username}
              </p>
              <p>
                <strong>Phone:</strong> {user?.phone || "N/A"}
              </p>
              <p>
                <strong>Bitcoin Address:</strong>{" "}
                {user?.bitcoin_address || "N/A"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerticalSidebar;
