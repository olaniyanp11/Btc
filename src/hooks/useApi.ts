"use client";
import { useCallback, useState } from "react";
import { toast } from "react-hot-toast";

type NormalizedResponse<T = unknown> = {
	success: boolean;
	data: T | null;
	meta: Record<string, unknown> | null;
	error: { code: string; message: string } | null;
	raw?: unknown;
};

export function useApi<T = unknown>() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [data, setData] = useState<T | null>(null);

	const call = useCallback(
		async (factory: () => Promise<NormalizedResponse<T>>, opts?: { silence?: boolean }) => {
			setLoading(true);
			setError(null);
			try {
				const res = await factory();
				if (!res.success) {
					const msg = res.error?.message || "Request failed";
					if (!opts?.silence) toast.error(msg);
					setError(msg);
					setData(null);
					return res;
				}
				setData(res.data as T);
				return res;
			} catch (e: unknown) {
				const msg = e instanceof Error ? e.message : "Unexpected error";
				if (!opts?.silence) toast.error(msg);
				setError(msg);
				setData(null);
				return {
					success: false,
					data: null,
					meta: null,
					error: { code: "CLIENT_ERROR", message: msg },
				} as NormalizedResponse<T>;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	return { loading, error, data, call, setData, setError };
}

