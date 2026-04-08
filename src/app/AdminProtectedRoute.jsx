"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../Auth/AuthContext";

export default function AdminProtectedRoute({ children }) {
	const router = useRouter();
	const { user, initializing } = useAuth();

	useEffect(() => {
		if (initializing) return;
		if (!user) {
			router.replace("/admin-portal");
			return;
		}
		if (user.role !== "admin") {
			router.replace("/dashboard");
		}
	}, [user, initializing, router]);

	if (initializing) {
		return (
			<div className="h-screen flex items-center justify-center text-gray-600">
				Checking admin access...
			</div>
		);
	}

	if (!user || user.role !== "admin") {
		return (
			<div className="h-screen flex items-center justify-center text-gray-600">
				Redirecting...
			</div>
		);
	}

	return children;
}

