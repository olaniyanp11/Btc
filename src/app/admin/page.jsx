"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FiLogOut, FiHome, FiBarChart2, FiUser, FiPlus,
  FiEdit, FiTrash2, FiMenu, FiDollarSign, FiList,
  FiSettings, FiX, FiMail, FiCheck, FiChevronLeft, FiChevronRight,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { useAuth } from "../../Auth/AuthContext";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { adminService } from "@/api/adminService";
import { useAdmin } from "@/context/AdminContext";
import AdminProtectedRoute from "../AdminProtectedRoute";

/* ─── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  bg:       "#0D0F14",
  surface:  "#13161D",
  card:     "#181C25",
  border:   "#252A37",
  accent:   "#3B7BFF",
  accentLo: "rgba(59,123,255,0.12)",
  text:     "#F0F2F8",
  muted:    "#6B7A99",
  green:    "#22D07A",
  greenLo:  "rgba(34,208,122,0.12)",
  amber:    "#F5A623",
  amberLo:  "rgba(245,166,35,0.12)",
  red:      "#F04438",
  redLo:    "rgba(240,68,56,0.12)",
};

/* ─── Tiny helpers ───────────────────────────────────────────────────────── */
const formatAmount = (val) => {
  if (val == null || val === "") return "0";
  const n = Number(val);
  if (!isFinite(n)) return val;
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(8).replace(/\.?0+$/, "");
};

const STATUS = {
  approved: { color: C.green,  bg: C.greenLo, label: "Approved" },
  pending:  { color: C.amber,  bg: C.amberLo, label: "Pending"  },
  failed:   { color: C.red,    bg: C.redLo,   label: "Failed"   },
  completed:{ color: C.green,  bg: C.greenLo, label: "Completed"},
  read:     { color: C.green,  bg: C.greenLo, label: "Read"     },
  unread:   { color: C.amber,  bg: C.amberLo, label: "Unread"   },
};

function Pill({ status }) {
  const s = STATUS[status] || { color: C.muted, bg: "rgba(107,122,153,0.12)", label: status || "—" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: s.bg, color: s.color, borderRadius: 20,
      padding: "3px 10px", fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
      {s.label}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, accent = C.accent, sub }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`,
      borderRadius: 16, padding: "22px 24px", flex: 1, minWidth: 160,
      borderLeft: `3px solid ${accent}`, position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 16, right: 16, width: 36, height: 36,
        borderRadius: 10, background: `${accent}1a`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={16} color={accent} />
      </div>
      <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function SectionHeader({ title, action }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, letterSpacing: "-0.02em", margin: 0 }}>{title}</h2>
      {action}
    </div>
  );
}

function TableWrap({ children }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>{children}</div>
    </div>
  );
}

const TH = ({ children }) => (
  <th style={{
    padding: "12px 16px", textAlign: "left",
    fontSize: 10, fontWeight: 700, color: C.muted,
    textTransform: "uppercase", letterSpacing: "0.07em",
    background: C.surface, whiteSpace: "nowrap",
    borderBottom: `1px solid ${C.border}`,
  }}>{children}</th>
);

const TD = ({ children, style = {} }) => (
  <td style={{
    padding: "13px 16px", fontSize: 13, color: C.text,
    borderBottom: `1px solid ${C.border}`, ...style,
  }}>{children}</td>
);

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ position: "relative" }}>
      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.muted, fontSize: 14 }}>⌕</span>
      <input
        value={value} onChange={onChange} placeholder={placeholder}
        style={{
          background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
          padding: "9px 12px 9px 32px", fontSize: 13, color: C.text,
          outline: "none", width: 260,
        }}
      />
    </div>
  );
}

function FilterPill({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      padding: "7px 16px", borderRadius: 20, border: `1px solid ${active ? C.accent : C.border}`,
      background: active ? C.accentLo : "transparent",
      color: active ? C.accent : C.muted,
      fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
    }}>{children}</button>
  );
}

function ActionBtn({ onClick, disabled, children, variant = "primary", size = "sm" }) {
  const styles = {
    primary: { bg: C.accent, color: "#fff", border: "none" },
    danger:  { bg: C.redLo, color: C.red, border: `1px solid ${C.red}33` },
    ghost:   { bg: "transparent", color: C.muted, border: `1px solid ${C.border}` },
    success: { bg: C.greenLo, color: C.green, border: `1px solid ${C.green}33` },
  };
  const s = styles[variant] || styles.primary;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: s.bg, color: s.color, border: s.border,
      borderRadius: 8, padding: size === "sm" ? "6px 12px" : "10px 20px",
      fontSize: size === "sm" ? 12 : 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1, transition: "all 0.15s", display: "inline-flex",
      alignItems: "center", gap: 6,
    }}>{children}</button>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("home");
  const [stats, setStats] = useState({});
  const [usersList, setUsersList] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState("");
  const [contactFilter, setContactFilter] = useState("all");
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);
  const [timeseriesData, setTimeseriesData] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const router = useRouter();
  const { user, setUser, logout } = useAuth();
  const {
    fetchUsers: ctxFetchUsers,
    fetchMessages: ctxFetchMessages,
    fetchPayouts: ctxFetchPayouts,
    fetchTransactions: ctxFetchTransactions,
    users: ctxUsers,
    messages: ctxMessages,
    payouts: ctxPayouts,
    transactions: ctxTransactions,
  } = useAdmin();

  const [newPayout, setNewPayout] = useState({
    user_id: "", investment_plan: "", amount_invested: "",
    total_profits: "", payout_date: "", payout_status: "", transaction_code: "",
  });
  const [editPayout, setEditPayout] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  /* ── API calls (unchanged logic) ── */
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const session = await adminService.checkSession();
      if (!session?.success) {
        toast.error(session?.error?.message || "Admin session invalid");
        logout(); router.push("/admin-portal"); return;
      }
      const data = await adminService.getAnalytics();
      const tsRes = await adminService.getAnalyticsTimeseries(30);
      if (tsRes.success) setTimeseriesData(tsRes.data?.series || []);
      if (data.success) {
        const payload = data.data || data.raw || data || {};
        const { total_users, total_transactions, total_deposits, total_withdrawals,
          active_sessions, recent_admin_logs, users, payouts, contact_messages } = payload;
        const sessionUser = payload.user || data.user;
        if (sessionUser) setUser({ ...sessionUser, role: sessionUser.role || "admin" });
        setStats({
          users_count: total_users || 0,
          total_invested: total_deposits || 0,
          total_withdrawals: total_withdrawals || 0,
          total_transactions: total_transactions || 0,
          active_sessions: active_sessions || 0,
        });
        if (users) setUsersList(Array.isArray(users) ? users : (users.data || []));
        if (payouts) setPayouts(Array.isArray(payouts) ? payouts : (payouts.data || []));
        if (contact_messages) setContacts(Array.isArray(contact_messages) ? contact_messages : (contact_messages.data || []));
        if (recent_admin_logs) setAdminLogs(Array.isArray(recent_admin_logs) ? recent_admin_logs : (recent_admin_logs.data || []));
      } else {
        toast.error(data.error?.message || "Failed to load dashboard");
        logout(); router.push("/admin-portal");
      }
    } catch (err) {
      toast.error(err.message || "Error loading dashboard");
      if (err.message === "Unauthorized" || err.message === "Not logged in") {
        logout(); router.push("/admin-portal");
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboard(); }, [router]);

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    if (activeTab === "payouts") fetchPayoutsList();
    if (activeTab === "transactions") fetchTransactions();
    if (activeTab === "contacts") fetchMessages();
  }, [activeTab]);

  const fetchUsers = async () => { try { setLoading(true); await ctxFetchUsers(); } catch (e) { toast.error(e?.message); } finally { setLoading(false); } };
  const fetchPayoutsList = async () => { try { setLoading(true); await ctxFetchPayouts(); } catch (e) { toast.error(e?.message); } finally { setLoading(false); } };
  const fetchMessages = async () => { try { setLoading(true); await ctxFetchMessages(); } catch (e) { toast.error(e?.message); } finally { setLoading(false); } };

  useEffect(() => {
    if (!Array.isArray(contacts)) return;
    let result = [...contacts];
    if (contactFilter !== "all") result = result.filter(m => m.status === contactFilter);
    if (contactSearch.trim()) {
      const q = contactSearch.toLowerCase();
      result = result.filter(m =>
        m.full_name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) || m.message?.toLowerCase().includes(q));
    }
    setFilteredContacts(result);
  }, [contacts, contactFilter, contactSearch]);

  const fetchTransactions = async () => {
    try { setLoading(true); await ctxFetchTransactions(); }
    catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { setUsersList(ctxUsers); }, [ctxUsers]);
  useEffect(() => { setPayouts(ctxPayouts); }, [ctxPayouts]);
  useEffect(() => { setContacts(ctxMessages); }, [ctxMessages]);
  useEffect(() => { setTransactions(ctxTransactions); setFiltered(ctxTransactions); }, [ctxTransactions]);

  const filteredArray = Array.isArray(filtered) ? filtered : [];
  const totalPages = Math.ceil(filteredArray.length / itemsPerPage) || 1;
  const paginated = filteredArray.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const updateStatus = async (id, newStatus) => {
    try {
      setLoading(true);
      const result = await adminService.updateTransaction({ id, status: newStatus });
      if (result.success) {
        toast.success(result.message);
        setTransactions(prev => prev.map(tx => tx.id === id ? { ...tx, status: result.updated_status } : tx));
        fetchTransactions(); fetchDashboard();
      } else toast.error(result.message);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const updateTransaction = async (user_id, newBalance, transaction_id, status, manual) => {
    try {
      setLoading(true);
      const result = await adminService.updateTransaction({
        id: transaction_id, status, manual: !!manual, user_id, add_balance: newBalance,
      });
      if (result.success) {
        toast.success(result.message || "Transaction updated successfully");
        setFiltered(prev => prev.map(item => item.id === transaction_id ? { ...item, balance: newBalance, transaction_status: status } : item));
        await fetchDashboard?.(); await fetchTransactions?.();
      } else toast.error(result.message || "Failed to update transaction");
    } catch (error) { toast.error(error.message || "Server error updating transaction"); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    let filteredData = [...transactions];
    if (statusFilter !== "all") filteredData = filteredData.filter(tx => tx.status === statusFilter);
    if (searchQuery.trim()) {
      filteredData = filteredData.filter(tx =>
        tx.user_id.toString().includes(searchQuery) ||
        (tx.email && tx.email.toLowerCase().includes(searchQuery.toLowerCase())));
    }
    setFiltered(filteredData);
  }, [transactions, statusFilter, searchQuery]);

  const handleAdd = async () => {
    try {
      setSaving(true);
      const data = await adminService.addPayout(newPayout);
      if (data.success) {
        toast.success("Payout added");
        setNewPayout({ user_id: "", investment_plan: "", amount_invested: "", total_profits: "", payout_date: "", payout_status: "", transaction_code: "" });
        setAddModalOpen(false); await fetchPayoutsList(); await fetchDashboard();
      } else toast.error(data.message || "Failed to add payout");
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleSave = async (p) => {
    if (!p || !p.id) return toast.error("No payout selected");
    try {
      setSaving(true);
      const data = await adminService.updatePayout(p);
      if (data.success) {
        toast.success("Payout updated"); setEditModalOpen(false); setEditPayout(null); await fetchPayoutsList(); await fetchDashboard();
      } else toast.error(data.message);
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this payout?")) return;
    try {
      const data = await adminService.deletePayout(id);
      if (data.success) { toast.success("Payout deleted"); await fetchPayoutsList(); await fetchDashboard(); }
      else toast.error(data.message);
    } catch (err) { toast.error(err.message); }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("user"); sessionStorage.clear();
      await adminService.logout(); await logout();
      toast.success("Logged out successfully"); router.push("/admin-portal");
    } catch (err) {
      try { await logout(); } catch {}
      router.push("/admin-portal");
    }
  };

  const markAsRead = async (id) => {
    try {
      const data = await adminService.markContactRead(id);
      if (data.success) { toast.success("Marked as read"); await fetchMessages(); await fetchDashboard(); }
      else toast.error(data.message);
    } catch (err) { toast.error(err.message); }
  };

  const deleteContact = async (id) => {
    if (!confirm("Delete this message?")) return;
    try {
      const data = await adminService.deleteContact(id);
      if (data.success) { toast.success("Message deleted"); await fetchMessages(); await fetchDashboard(); }
      else toast.error(data.message);
    } catch (err) { toast.error(err.message); }
  };

  /* ── Nav items ── */
  const navItems = [
    { tab: "home",         label: "Overview",     icon: FiHome },
    { tab: "contacts",     label: "Messages",     icon: FiMail },
    { tab: "users",        label: "Users",        icon: FiUser },
    { tab: "payouts",      label: "Payouts",      icon: FiDollarSign },
    { tab: "transactions", label: "Transactions", icon: FiList },
    { tab: "profile",      label: "Profile",      icon: FiSettings },
  ];

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, color: C.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: `2px solid ${C.border}`, borderTop: `2px solid ${C.accent}`, borderRadius: "50%", margin: "0 auto 16px", animation: "spin 0.8s linear infinite" }} />
        Loading...
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  /* ── Sidebar ── */
  const Sidebar = () => (
    <aside style={{
      width: 240, minWidth: 240, background: C.surface,
      borderRight: `1px solid ${C.border}`,
      display: "flex", flexDirection: "column", justifyContent: "space-between",
      height: "100vh", position: "sticky", top: 0,
    }}>
      {/* Logo */}
      <div>
        <div style={{ padding: "24px 24px 20px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, background: C.accent, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FiBarChart2 size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>AdminHub</div>
              <div style={{ fontSize: 10, color: C.muted, fontWeight: 500 }}>Control Panel</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map(({ tab, label, icon: Icon }) => {
            const active = activeTab === tab;
            return (
              <button key={tab} onClick={() => {
                setActiveTab(tab); setIsOpen(false);
                if (tab === "transactions") fetchTransactions();
                if (tab === "users") fetchUsers();
                if (tab === "payouts") fetchPayoutsList();
                if (tab === "contacts") fetchMessages();
              }} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: 10, border: "none",
                background: active ? C.accentLo : "transparent",
                color: active ? C.accent : C.muted,
                fontWeight: active ? 700 : 500, fontSize: 13,
                cursor: "pointer", transition: "all 0.15s", textAlign: "left",
                borderLeft: active ? `2px solid ${C.accent}` : "2px solid transparent",
              }}>
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User + Logout */}
      <div style={{ padding: "16px 12px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", marginBottom: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.accentLo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.accent }}>
            {(user?.username || "A")[0].toUpperCase()}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.username || "Admin"}</div>
            <div style={{ fontSize: 10, color: C.muted }}>{user?.role || "admin"}</div>
          </div>
        </div>
        <button onClick={handleLogout} style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          padding: "9px 0", borderRadius: 10, border: `1px solid ${C.red}33`,
          background: C.redLo, color: C.red, fontWeight: 600, fontSize: 12, cursor: "pointer",
        }}>
          <FiLogOut size={13} /> Logout
        </button>
      </div>
    </aside>
  );

  /* ── Mobile hamburger overlay ── */
  const MobileSidebar = () => (
    <>
      <button onClick={() => setIsOpen(!isOpen)} style={{
        position: "fixed", top: 16, left: 16, zIndex: 60,
        background: C.surface, border: `1px solid ${C.border}`,
        borderRadius: 10, padding: 8, cursor: "pointer", color: C.text,
        display: "none",
      }} className="mobile-menu-btn">
        {isOpen ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>
      {isOpen && (
        <div onClick={() => setIsOpen(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 50,
        }}>
          <div onClick={e => e.stopPropagation()} style={{ width: 240, height: "100%", background: C.surface }}>
            <Sidebar />
          </div>
        </div>
      )}
    </>
  );

  /* ─── Custom chart tooltip ─── */
  const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 12 }}>
        <div style={{ color: C.muted, marginBottom: 6 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: ${formatAmount(p.value)}</div>
        ))}
      </div>
    );
  };

  /* ─── TABS ──────────────────────────────────────────────────────────────── */

  /* HOME */
  const renderHomeTab = () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Welcome */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: C.text, margin: 0, letterSpacing: "-0.03em" }}>
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user?.username || "Admin"} 👋
          </h1>
          <p style={{ color: C.muted, fontSize: 13, margin: "4px 0 0" }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <ActionBtn onClick={fetchDashboard} variant="ghost" size="md">↻ Refresh</ActionBtn>
      </div>

      {/* Stat cards */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <StatCard label="Total Users"       value={stats.users_count || 0}                                               icon={FiUser}       accent={C.accent} />
        <StatCard label="Total Investments" value={`${formatAmount(stats.total_invested || 0)}`}                        icon={FiDollarSign} accent={C.green}  />
        <StatCard label="Pending Actions"   value={transactions.filter(tx => (tx.status || tx.transaction_status || "").toLowerCase() === "pending").length} icon={FiCheck} accent={C.amber} sub="Deposits/Withdrawals" />
        <StatCard label="Pending Payouts"   value={payouts.filter(p => p.payout_status === "pending").length}            icon={FiList}       accent={C.red}    />
      </div>

      {/* Chart */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: "24px" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 20 }}>Investment Trends — Last 30 Days</div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={timeseriesData.length > 0 ? timeseriesData : [{ date: "No data", deposits: 0 }]} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
            <XAxis dataKey="date" tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Line type="monotone" dataKey="deposits"    name="Deposits"    stroke={C.accent} strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: C.accent }} />
            <Line type="monotone" dataKey="withdrawals" name="Withdrawals" stroke={C.red}    strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: C.red }}    />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {/* Admin logs */}
        <div style={{ flex: 2, minWidth: 280, background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>Recent Admin Logs</div>
          {adminLogs.length === 0 ? (
            <div style={{ color: C.muted, fontSize: 13 }}>No logs found.</div>
          ) : adminLogs.slice(0, 5).map((log, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 4 ? `1px solid ${C.border}` : "none" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{log.admin_name}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{log.action.replace(/_/g, " ")}</div>
              </div>
              <div style={{ fontSize: 10, color: C.muted }}>{new Date(log.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Top investors */}
        <div style={{ flex: 1, minWidth: 220, background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>Top Investors</div>
          {usersList.slice(0, 4).map((u, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 3 ? `1px solid ${C.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.accentLo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: C.accent }}>
                  {(u.username || "U")[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{u.username}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>{u.email}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.green }}>${formatAmount(u.total_invested)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* TRANSACTIONS */
  const renderTransactionsTab = () => (
    <div>
      <SectionHeader title="Transactions" />
      {/* Filters */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        <SearchBar value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search email or user ID…" />
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "pending", "approved", "failed"].map(s => (
            <FilterPill key={s} active={statusFilter === s} onClick={() => setStatusFilter(s)}>
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </FilterPill>
          ))}
        </div>
      </div>

      <TableWrap>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1100 }}>
          <thead>
            <tr>
              {["ID","Email","Plan","Type","Target Address","Date","Amount","Tx Status","Paid","Withdrawal","Change Status","Update Balance"].map(h => <TH key={h}>{h}</TH>)}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={12} style={{ textAlign: "center", padding: 40, color: C.muted, fontSize: 13 }}>No transactions found</td></tr>
            ) : paginated.map(tx => {
              const isPaid = Number(tx.paid) === 1;
              return (
                <tr key={tx.id} style={{ transition: "background 0.1s" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.surface}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <TD><span style={{ color: C.muted, fontWeight: 600 }}>#{tx.id}</span></TD>
                  <TD>{tx.email}</TD>
                  <TD>{tx.plan_name ? <span style={{ background: C.accentLo, color: C.accent, padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{tx.plan_name}</span> : "—"}</TD>
                  <TD style={{ textTransform: "capitalize" }}>{tx.transaction_type}</TD>
                  <TD><span style={{ color: C.muted, fontSize: 11, maxWidth: 140, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tx.target_address || "—"}</span></TD>
                  <TD style={{ fontSize: 11, color: C.muted, whiteSpace: "nowrap" }}>
                    {new Date(tx.created_at).toLocaleString("en-GB", { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </TD>
                  <TD><span style={{ fontWeight: 700, color: C.green }}>₦{tx.amount}</span></TD>
                  <TD><Pill status={tx.transaction_status} /></TD>
                  <TD><Pill status={isPaid ? "approved" : "failed"} /></TD>
                  <TD>{tx.withdrawal_status ? <Pill status={tx.withdrawal_status} /> : <span style={{ color: C.muted }}>—</span>}</TD>
                  <TD>
                    <select value={tx.transaction_status} onChange={e => updateStatus(tx.id, e.target.value)} disabled={loading}
                      style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "5px 8px", fontSize: 12, color: C.text, cursor: "pointer" }}>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="failed">Failed</option>
                    </select>
                  </TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <input type="number" placeholder="Amount" value={tx.newBalance ?? ""}
                        onChange={e => { const val = e.target.value; setFiltered(prev => prev.map(item => item.id === tx.id ? { ...item, newBalance: val } : item)); }}
                        onKeyDown={e => { if (e.key === "Enter") { const val = parseFloat(tx.newBalance); if (!isNaN(val)) updateTransaction(tx.user_id, val, tx.id, tx.transaction_status || "pending"); } }}
                        style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "5px 8px", width: 90, fontSize: 12, color: C.text }} />
                      <ActionBtn variant="success" disabled={!tx.newBalance || loading}
                        onClick={() => { const val = parseFloat(tx.newBalance); if (!isNaN(val)) updateTransaction(tx.user_id, val, tx.id, tx.transaction_status || "pending", true); }}>
                        <FiCheck size={11} /> Save
                      </ActionBtn>
                    </div>
                  </TD>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableWrap>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
        <span style={{ fontSize: 12, color: C.muted }}>Page {currentPage} of {totalPages}</span>
        <div style={{ display: "flex", gap: 8 }}>
          <ActionBtn variant="ghost" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}><FiChevronLeft size={13} /> Prev</ActionBtn>
          <ActionBtn variant="ghost" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next <FiChevronRight size={13} /></ActionBtn>
        </div>
      </div>
    </div>
  );

  /* USERS */
  const renderUsersTab = () => (
    <div>
      <SectionHeader title={`Users (${usersList.length})`} />
      {usersList.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13 }}>No users found.</div>
      ) : (
        <TableWrap>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 780 }}>
            <thead>
              <tr>{["#","Username","Email","Ref Code","Referred By","Balance","Total Payouts","Joined"].map(h => <TH key={h}>{h}</TH>)}</tr>
            </thead>
            <tbody>
              {usersList.map((u, i) => (
                <tr key={u.id}
                  onMouseEnter={e => e.currentTarget.style.background = C.surface}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <TD style={{ color: C.muted }}>{i + 1}</TD>
                  <TD>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.accentLo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: C.accent }}>
                        {(u.username || "U")[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.username}</span>
                    </div>
                  </TD>
                  <TD style={{ color: C.muted }}>{u.email}</TD>
                  <TD><span style={{ fontFamily: "monospace", fontSize: 11, color: C.accent }}>{u.referral_code || "N/A"}</span></TD>
                  <TD style={{ color: C.muted }}>{u.referred_by || "—"}</TD>
                  <TD><span style={{ fontWeight: 700, color: C.green }}>${formatAmount(u.balance || 0)}</span></TD>
                  <TD style={{ color: C.muted }}>${formatAmount(u.total_payouts || 0)}</TD>
                  <TD style={{ fontSize: 11, color: C.muted }}>{u.created_at}</TD>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </div>
  );

  /* PAYOUTS */
  const renderPayoutsTab = () => (
    <div>
      <SectionHeader title="Payouts" action={
        <ActionBtn onClick={() => setAddModalOpen(true)}><FiPlus size={12} /> Add Payout</ActionBtn>
      } />

      {/* Add Dialog */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="sm:max-w-md" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, color: C.text }}>
          <DialogHeader>
            <DialogTitle style={{ color: C.text }}>Add Payout</DialogTitle>
          </DialogHeader>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {Object.keys(newPayout).map(k => (
              <div key={k}>
                <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>
                  {k.replace(/_/g, " ")}
                </label>
                <Input 
                  value={newPayout[k]} 
                  onChange={e => setNewPayout(s => ({ ...s, [k]: e.target.value }))}
                  style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8 }} 
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <ActionBtn onClick={handleAdd} disabled={saving} size="md">{saving ? "Adding…" : "Add Payout"}</ActionBtn>
              <ActionBtn variant="ghost" onClick={() => setAddModalOpen(false)} size="md">Cancel</ActionBtn>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-md" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, color: C.text }}>
          <DialogHeader>
            <DialogTitle style={{ color: C.text }}>Edit Payout</DialogTitle>
          </DialogHeader>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {editPayout && Object.keys(editPayout).map(k => {
              if (k === 'id') return null; // Don't show ID as editable field
              return (
                <div key={k}>
                  <label style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>
                    {k.replace(/_/g, " ")}
                  </label>
                  <Input 
                    value={editPayout[k] ?? ""} 
                    onChange={e => setEditPayout(s => ({ ...s, [k]: e.target.value }))}
                    style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8 }} 
                  />
                </div>
              );
            })}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <ActionBtn onClick={() => handleSave(editPayout)} disabled={saving} size="md">{saving ? "Saving…" : "Save Changes"}</ActionBtn>
              <ActionBtn variant="ghost" onClick={() => { setEditModalOpen(false); setEditPayout(null); }} size="md">Cancel</ActionBtn>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <TableWrap>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
          <thead>
            <tr>{["#","User ID","Plan","Invested","Profits","Date","Status","Tx Code","Actions"].map(h => <TH key={h}>{h}</TH>)}</tr>
          </thead>
          <tbody>
            {payouts.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: C.muted, fontSize: 13 }}>No payouts yet</td></tr>
            ) : payouts.map((p, idx) => (
              <tr key={p.id ?? idx}
                onMouseEnter={e => e.currentTarget.style.background = C.surface}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <TD style={{ color: C.muted }}>{idx + 1}</TD>
                <TD>{p.user_id}</TD>
                <TD>{p.investment_plan}</TD>
                <TD><span style={{ fontWeight: 700, color: C.green }}>${formatAmount(p.amount_invested)}</span></TD>
                <TD><span style={{ fontWeight: 700, color: C.accent }}>${formatAmount(p.total_profits)}</span></TD>
                <TD style={{ fontSize: 11, color: C.muted }}>{p.payout_date}</TD>
                <TD><Pill status={p.payout_status} /></TD>
                <TD style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>{p.transaction_code}</TD>
                <TD>
                  <div style={{ display: "flex", gap: 6 }}>
                    <ActionBtn variant="ghost" onClick={() => { setEditPayout(p); setEditModalOpen(true); }}><FiEdit size={11} /></ActionBtn>
                    <ActionBtn variant="danger" onClick={() => handleDelete(p.id)}><FiTrash2 size={11} /></ActionBtn>
                  </div>
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );

  /* CONTACTS */
  const renderContactsTab = () => (
    <div>
      <SectionHeader title={`Messages (${filteredContacts.length})`} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        <SearchBar value={contactSearch} onChange={e => setContactSearch(e.target.value)} placeholder="Search name, email, subject…" />
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "unread", "read"].map(s => (
            <FilterPill key={s} active={contactFilter === s} onClick={() => setContactFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </FilterPill>
          ))}
        </div>
      </div>
      <TableWrap>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
          <thead>
            <tr>{["#","Name","Email","Subject","Message","Status","Date","Actions"].map(h => <TH key={h}>{h}</TH>)}</tr>
          </thead>
          <tbody>
            {filteredContacts.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: C.muted, fontSize: 13 }}>No messages found.</td></tr>
            ) : filteredContacts.map((msg, i) => (
              <tr key={msg.id}
                onMouseEnter={e => e.currentTarget.style.background = C.surface}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <TD style={{ color: C.muted }}>{i + 1}</TD>
                <TD><span style={{ fontWeight: 600 }}>{msg.name}</span></TD>
                <TD style={{ color: C.muted }}>{msg.email}</TD>
                <TD>{msg.subject}</TD>
                <TD><span style={{ color: C.muted, fontSize: 12, display: "block", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{msg.message}</span></TD>
                <TD><Pill status={msg.status} /></TD>
                <TD style={{ fontSize: 11, color: C.muted, whiteSpace: "nowrap" }}>{new Date(msg.created_at).toLocaleString()}</TD>
                <TD>
                  <div style={{ display: "flex", gap: 6 }}>
                    <ActionBtn variant="success" onClick={() => markAsRead(msg.id)}><FiCheck size={11} /> Read</ActionBtn>
                    <ActionBtn variant="danger" onClick={() => deleteContact(msg.id)}><FiTrash2 size={11} /></ActionBtn>
                  </div>
                </TD>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );

  /* PROFILE */
  const renderProfileTab = () => (
    <div>
      <SectionHeader title="My Profile" />
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 32, maxWidth: 480 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.accentLo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: C.accent }}>
            {(user?.username || "A")[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.text }}>{user?.username}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{user?.role}</div>
          </div>
        </div>
        {[["Email", user?.email], ["Role", user?.role], ["Joined", user?.created_at]].map(([label, val]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 12, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
            <span style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{val || "—"}</span>
          </div>
        ))}
        <div style={{ marginTop: 24 }}>
          <ActionBtn variant="danger" onClick={handleLogout} size="md"><FiLogOut size={13} /> Logout</ActionBtn>
        </div>
      </div>
    </div>
  );

  /* ─── Layout ────────────────────────────────────────────────────────────── */
  return (
    <AdminProtectedRoute>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: ${C.bg}; font-family: 'DM Sans', 'Segoe UI', sans-serif; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${C.surface}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
        input::placeholder { color: ${C.muted}; }
        select option { background: ${C.card}; }
        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex !important; }
          .desktop-sidebar { display: none !important; }
        }
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: C.bg, overflow: "hidden" }}>
        {/* Sidebar desktop */}
        <div className="desktop-sidebar"><Sidebar /></div>
        {/* Mobile */}
        <MobileSidebar />

        {/* Main */}
        <main style={{ flex: 1, overflow: "auto", padding: "32px 32px 40px" }}>
          {activeTab === "home"         && renderHomeTab()}
          {activeTab === "transactions" && renderTransactionsTab()}
          {activeTab === "users"        && renderUsersTab()}
          {activeTab === "payouts"      && renderPayoutsTab()}
          {activeTab === "contacts"     && renderContactsTab()}
          {activeTab === "profile"      && renderProfileTab()}
        </main>
      </div>
    </AdminProtectedRoute>
  );
}