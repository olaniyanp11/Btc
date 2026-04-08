"use client";
import { useEffect } from "react";
import { userService } from "@/api/userService";
import { useApi } from "./useApi";
import { useAuth } from "@/Auth/AuthContext";

export function useTransactions() {
	const { user } = useAuth();
	const { data, loading, error, call, setData } = useApi<unknown[]>();

	useEffect(() => {
		if (!user?.id) return;
		call(async () => {
			const res = await userService.getTransactions(user.id);
			// Normalize legacy shapes to { data: [] }
			if (res.success) {
				const raw = res.raw as Record<string, unknown> | undefined;
				const data = res.data as Record<string, unknown> | unknown[] | null;
				const list = (data && !Array.isArray(data) ? data.transactions : null) || (raw && (raw.transactions || raw.data)) || res.data || [];
				return { ...res, data: Array.isArray(list) ? (list as unknown[]) : [] };
			}
			return res;
		});
	}, [user?.id, call]);

	return {
		transactions: data || [],
		loading,
		error,
		refresh: async () => {
			if (!user?.id) return;
			await call(async () => {
				const res = await userService.getTransactions(user.id);
				if (res.success) {
					const raw = res.raw as Record<string, unknown> | undefined;
					const data = res.data as Record<string, unknown> | unknown[] | null;
					const list = (data && !Array.isArray(data) ? data.transactions : null) || (raw && (raw.transactions || raw.data)) || res.data || [];
					return { ...res, data: Array.isArray(list) ? (list as unknown[]) : [] };
				}
				return res;
			}, { silence: true });
		},
		setTransactions: (newData: unknown[]) => setData(newData)
	};
}

