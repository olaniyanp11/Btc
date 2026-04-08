"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminService } from "@/api/adminService";
import toast from "react-hot-toast";
import AdminProtectedRoute from "../../AdminProtectedRoute";

const STATUS_CONFIG = {
  pending:  { label: "Pending",  bg: "#FEF3C7", color: "#92400E", dot: "#F59E0B" },
  approved: { label: "Approved", bg: "#D1FAE5", color: "#065F46", dot: "#10B981" },
  failed:   { label: "Failed",   bg: "#FEE2E2", color: "#991B1B", dot: "#EF4444" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { label: status, bg: "#F3F4F6", color: "#374151", dot: "#9CA3AF" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      background: cfg.bg, color: cfg.color,
      padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      letterSpacing: "0.02em"
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #E5E7EB", borderRadius: 16,
      padding: "20px 24px", minWidth: 140, flex: 1,
      borderTop: `3px solid ${accent}`
    }}>
      <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#111827" }}>{value}</div>
    </div>
  );
}

function Modal({ tx, onClose, onSave, loading }) {
  const [status, setStatus] = useState(tx.status);
  if (!tx) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(17,24,39,0.55)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center"
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: 20, padding: "36px 32px", width: 420,
        boxShadow: "0 24px 60px rgba(0,0,0,0.18)", position: "relative"
      }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{
          position: "absolute", top: 16, right: 16, background: "#F3F4F6",
          border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer",
          fontSize: 18, color: "#6B7280", display: "flex", alignItems: "center", justifyContent: "center"
        }}>×</button>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Transaction</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>#{tx.id}</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
          {[
            ["User ID", tx.user_id],
            ["Plan", tx.plan_name],
            ["Amount", `$${tx.amount}`],
            ["Email", tx.email || "—"],
          ].map(([k, v]) => (
            <div key={k} style={{ background: "#F9FAFB", borderRadius: 10, padding: "10px 14px" }}>
              <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", wordBreak: "break-all" }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: "#6B7280", fontWeight: 600, marginBottom: 8 }}>Update Status</div>
          <div style={{ display: "flex", gap: 8 }}>
            {["pending", "approved", "failed"].map(s => (
              <button key={s} onClick={() => setStatus(s)} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, border: "2px solid",
                borderColor: status === s ? STATUS_CONFIG[s].dot : "#E5E7EB",
                background: status === s ? STATUS_CONFIG[s].bg : "#fff",
                color: status === s ? STATUS_CONFIG[s].color : "#6B7280",
                fontWeight: 600, fontSize: 13, cursor: "pointer",
                transition: "all 0.15s"
              }}>{STATUS_CONFIG[s].label}</button>
            ))}
          </div>
        </div>

        <button
          disabled={loading}
          onClick={() => onSave(tx.id, status)}
          style={{
            width: "100%", padding: "13px 0", borderRadius: 12, border: "none",
            background: loading ? "#93C5FD" : "#1D4ED8", color: "#fff",
            fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
            transition: "background 0.2s"
          }}
        >{loading ? "Saving…" : "Save Changes"}</button>
      </div>
    </div>
  );
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const router = useRouter();

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await adminService.getTransactions();
      if (data.success) {
        const list = data.data || data.transactions || [];
        setTransactions(list);
        setFiltered(list);
      } else {
        toast.error(data.message || "Failed to fetch transactions");
      }
    } catch (err) {
      toast.error(err.message || "Error fetching transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      setLoading(true);
      const result = await adminService.updateTransaction({ id, status: newStatus });
      if (result.success) {
        toast.success(result.message);
        setTransactions(prev =>
          prev.map(tx => tx.id === id ? { ...tx, status: result.updated_status } : tx)
        );
        setSelectedTx(null);
      } else {
        toast.error(result.message || "Update failed");
      }
    } catch (err) {
      toast.error(err.message || "Error updating transaction");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let data = [...transactions];
    if (statusFilter !== "all") data = data.filter(tx => tx.status === statusFilter);
    if (searchQuery.trim()) {
      data = data.filter(tx =>
        tx.user_id.toString().includes(searchQuery) ||
        (tx.email && tx.email.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    setFiltered(data);
  }, [transactions, statusFilter, searchQuery]);

  const counts = {
    total: transactions.length,
    pending: transactions.filter(t => t.status === "pending").length,
    approved: transactions.filter(t => t.status === "approved").length,
    failed: transactions.filter(t => t.status === "failed").length,
  };

  return (
    <AdminProtectedRoute>
      {selectedTx && (
        <Modal
          tx={selectedTx}
          onClose={() => setSelectedTx(null)}
          onSave={updateStatus}
          loading={loading}
        />
      )}

      <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Inter', sans-serif" }}>

        {/* Top Nav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E5E7EB",
          padding: "0 32px", display: "flex", alignItems: "center",
          justifyContent: "space-between", height: 64
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={() => router.push("/admin")} style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "none", border: "1px solid #E5E7EB", borderRadius: 8,
              padding: "6px 14px", cursor: "pointer", color: "#374151",
              fontSize: 13, fontWeight: 500
            }}>
              ← Back
            </button>
            <div style={{ width: 1, height: 24, background: "#E5E7EB" }} />
            <div style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>Transactions</div>
          </div>
          <button
            onClick={fetchTransactions}
            disabled={loading}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "#1D4ED8", color: "#fff", border: "none",
              borderRadius: 9, padding: "8px 18px", cursor: loading ? "not-allowed" : "pointer",
              fontSize: 13, fontWeight: 600, opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Loading…" : "↻ Refresh"}
          </button>
        </div>

        <div style={{ padding: "32px", maxWidth: 1200, margin: "0 auto" }}>

          {/* Stat Cards */}
          <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
            <StatCard label="Total" value={counts.total} accent="#3B82F6" />
            <StatCard label="Pending" value={counts.pending} accent="#F59E0B" />
            <StatCard label="Approved" value={counts.approved} accent="#10B981" />
            <StatCard label="Failed" value={counts.failed} accent="#EF4444" />
          </div>

          {/* Filters Bar */}
          <div style={{
            background: "#fff", border: "1px solid #E5E7EB", borderRadius: 16,
            padding: "18px 24px", marginBottom: 20,
            display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center"
          }}>
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF", fontSize: 15 }}>⌕</span>
              <input
                type="text"
                placeholder="Search by user ID or email…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: "100%", padding: "9px 12px 9px 34px",
                  border: "1px solid #E5E7EB", borderRadius: 9,
                  fontSize: 13, color: "#111827", outline: "none",
                  boxSizing: "border-box", background: "#F9FAFB"
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["all", "pending", "approved", "failed"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)} style={{
                  padding: "8px 16px", borderRadius: 8, border: "1px solid",
                  borderColor: statusFilter === s ? "#1D4ED8" : "#E5E7EB",
                  background: statusFilter === s ? "#EFF6FF" : "#fff",
                  color: statusFilter === s ? "#1D4ED8" : "#6B7280",
                  fontWeight: 600, fontSize: 12, cursor: "pointer",
                  textTransform: "capitalize", transition: "all 0.15s"
                }}>
                  {s === "all" ? "All" : STATUS_CONFIG[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div style={{
            background: "#fff", border: "1px solid #E5E7EB", borderRadius: 16,
            overflow: "hidden"
          }}>
            {loading && transactions.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center", color: "#9CA3AF", fontSize: 14 }}>
                Loading transactions…
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
                <div style={{ color: "#6B7280", fontSize: 14 }}>No transactions match your filters</div>
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
                    {["ID", "User ID", "Plan", "Amount", "Status", "Action"].map(h => (
                      <th key={h} style={{
                        padding: "13px 20px", textAlign: "left",
                        fontSize: 11, color: "#9CA3AF", fontWeight: 700,
                        textTransform: "uppercase", letterSpacing: "0.07em",
                        background: "#FAFAFA"
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((tx, i) => (
                    <tr key={tx.id}
                      style={{ borderBottom: i < filtered.length - 1 ? "1px solid #F3F4F6" : "none" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "15px 20px", fontSize: 13, color: "#6B7280", fontWeight: 600 }}>#{tx.id}</td>
                      <td style={{ padding: "15px 20px", fontSize: 13, color: "#111827", fontWeight: 500 }}>{tx.user_id}</td>
                      <td style={{ padding: "15px 20px" }}>
                        <span style={{
                          background: "#EFF6FF", color: "#1D4ED8",
                          fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 6
                        }}>{tx.plan_name}</span>
                      </td>
                      <td style={{ padding: "15px 20px", fontSize: 14, fontWeight: 700, color: "#111827" }}>${tx.amount}</td>
                      <td style={{ padding: "15px 20px" }}>
                        <StatusBadge status={tx.status} />
                      </td>
                      <td style={{ padding: "15px 20px" }}>
                        <button
                          onClick={() => setSelectedTx(tx)}
                          onMouseEnter={e => { e.currentTarget.style.background = "#1D4ED8"; e.currentTarget.style.color = "#fff"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#F3F4F6"; e.currentTarget.style.color = "#374151"; }}
                          style={{
                            background: "#F3F4F6", border: "none", borderRadius: 8,
                            padding: "7px 14px", cursor: "pointer",
                            fontSize: 12, fontWeight: 600, color: "#374151",
                            transition: "all 0.15s"
                          }}
                        >
                          Manage →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ marginTop: 14, textAlign: "right", fontSize: 12, color: "#9CA3AF" }}>
            Showing {filtered.length} of {transactions.length} transactions
          </div>
        </div>
      </div>
    </AdminProtectedRoute>
  );
}