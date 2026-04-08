"use client";
import { useEffect, useState } from "react";
import { useNotifications } from "@/context/NotificationsContext";
import { useAuth } from "@/Auth/AuthContext";

export default function NotificationsSidebar() {
	const { notifications, loading, loadUserNotifications, loadAdminNotifications } = useNotifications();
	const { user } = useAuth();
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (!user) return;
		if (user.role === "admin") loadAdminNotifications();
		else loadUserNotifications();
	}, [user, loadUserNotifications, loadAdminNotifications]);

	return (
		<>
			<button
				onClick={() => setOpen((s) => !s)}
				className="fixed bottom-6 right-6 z-40 rounded-full bg-blue-600 text-white w-12 h-12 shadow-lg"
				aria-label="Toggle notifications"
			>
				{open ? "×" : "🔔"}
			</button>
			<div
				className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-40 transform transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"
					}`}
			>
				<div className="p-4 border-b flex items-center justify-between">
					<h2 className="text-lg font-semibold">Notifications</h2>
					<button onClick={() => setOpen(false)} className="text-gray-500">Close</button>
				</div>
				<div className="p-4 overflow-y-auto h-[calc(100%-56px)]">
					{loading ? (
						<div className="text-gray-600 py-4">Loading...</div>
					) : !Array.isArray(notifications) || notifications.length === 0 ? (
						<div className="text-gray-600 py-4">No notifications</div>
					) : (
						<ul className="space-y-3">
							{notifications.map((n) => (
								<li key={n.id} className="border rounded-lg p-3">
									<div className="text-xs text-gray-500">{n.date?.toLocaleString?.() || ""}</div>
									<div className="font-semibold">{n.title}</div>
									<div className="text-gray-700 text-sm">{n.message}</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</>
	);
}

