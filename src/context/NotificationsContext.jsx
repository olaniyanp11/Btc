"use client";
import { createContext, useContext, useMemo, useState, useCallback } from "react";
import { useAuth } from "@/Auth/AuthContext";
import { userService } from "@/api/userService";
import { adminService } from "@/api/adminService";
import { toast } from "react-hot-toast";

const NotificationsContext = createContext();

export const NotificationsProvider = ({ children }) => {
	const { user } = useAuth();
	const [loading, setLoading] = useState(false);
	const [notifications, setNotifications] = useState([]);

	const loadUserNotifications = useCallback(async () => {
		if (!user?.id) return;
		setLoading(true);
		try {
			const res = await userService.getTransactions(user.id);
			if (res.success) {
				const list =
					(Array.isArray(res?.data?.transactions) && res.data.transactions) ||
					(Array.isArray(res?.data) && res.data) ||
					(Array.isArray(res?.raw?.transactions) && res.raw.transactions) ||
					(Array.isArray(res?.raw?.data) && res.raw.data) ||
					[];
				const derived = list.slice(0, 10).map((tx) => ({
					id: `tx-${tx.id}`,
					type: tx.transaction_type || "transaction",
					title: (tx.transaction_type || "Transaction").toUpperCase(),
					message: `${tx.plan_name || "—"} • $${tx.amount} • ${tx.transaction_status || tx.status || "pending"}`,
					date: tx.created_at ? new Date(tx.created_at) : new Date(),
				}));
				setNotifications(derived);
			} else {
				toast.error(res.error?.message || "Failed to load notifications");
			}
		} catch (e) {
			toast.error(e?.message || "Error loading notifications");
		} finally {
			setLoading(false);
		}
	}, [user?.id]);

	const loadAdminNotifications = useCallback(async () => {
		setLoading(true);
		try {
			// Fetch both analytics (for logs) and transactions (for pending actions)
			const [analyticsRes, transactionsRes] = await Promise.all([
				adminService.getAnalytics(),
				adminService.getTransactions()
			]);

			let combined = [];

			if (analyticsRes.success) {
				const payload = analyticsRes.data || analyticsRes.raw || {};
				const logs = Array.isArray(payload.recent_admin_logs) ? payload.recent_admin_logs : [];
				const derivedLogs = logs.map((log, i) => ({
					id: `log-${log.id ?? i}`,
					type: "admin_log",
					title: "Admin Activity",
					message: `${log.admin_name || "Admin"} • ${String(log.action || "").replace(/_/g, " ")}`,
					date: log.created_at ? new Date(log.created_at) : new Date(),
				}));
				combined = [...combined, ...derivedLogs];
			}

			if (transactionsRes.success) {
				const txList = transactionsRes.data?.transactions || transactionsRes.data || [];
				const pendingActions = txList
					.filter(tx => (tx.status || tx.transaction_status || "").toLowerCase() === "pending")
					.map(tx => ({
						id: `pending-tx-${tx.id}`,
						type: "pending_action",
						title: `Pending ${tx.transaction_type || "Transaction"}`,
						message: `${tx.email || tx.user_id} • ${tx.amount} • Needs Approval`,
						date: tx.created_at ? new Date(tx.created_at) : new Date(),
					}));
				combined = [...combined, ...pendingActions];
			}

			// Sort by date descending
			combined.sort((a, b) => b.date.getTime() - a.date.getTime());
			setNotifications(combined.slice(0, 20));

		} catch (e) {
			toast.error("Error loading admin notifications");
		} finally {
			setLoading(false);
		}
	}, []);

	const value = useMemo(
		() => ({
			loading,
			notifications,
			loadUserNotifications,
			loadAdminNotifications,
			clear: () => setNotifications([]),
		}),
		[loading, notifications, loadUserNotifications, loadAdminNotifications]
	);

	return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
};

export const useNotifications = () => useContext(NotificationsContext);

