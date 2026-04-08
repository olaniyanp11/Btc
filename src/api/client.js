"use client";

const BASE_URL = process.env.NEXT_PUBLIC_DB_URL || 'http://localhost/btc/api';

const toNormalized = async (response) => {
	let payload = null;
	let text = null;
	try {
		payload = await response.json();
	} catch {
		try {
			text = await response.text();
		} catch {
			// ignore
		}
	}

	// If backend already returns { success, data, message, ... }
	if (payload && typeof payload === "object") {
		const success = Boolean(payload.success);
		const data = payload.data ?? null;
		const meta = payload.meta ?? null;
		const message = payload.message || (payload.error && payload.error.message);
		const code = payload.code || (payload.error && payload.error.code) || String(response.status || "");

		return {
			success: success && response.ok,
			data: data ?? (success ? payload : null),
			meta,
			error: success && response.ok ? null : { code, message: message || `HTTP ${response.status}` },
			raw: payload
		};
	}

	// Fallback for non-JSON/legacy responses
	if (!response.ok) {
		return {
			success: false,
			data: null,
			meta: null,
			error: { code: String(response.status || ""), message: text || `HTTP ${response.status}` },
			raw: text
		};
	}

	return {
		success: true,
		data: payload || null,
		meta: null,
		error: null,
		raw: payload
	};
};

export const apiFetch = async (endpoint, options = {}) => {
	const url = `${BASE_URL}${endpoint}`;
	const defaultOptions = {
		...options,
		credentials: 'include',
		headers: {
			'Content-Type': 'application/json',
			...options.headers,
		},
	};

	if (options.body && typeof options.body === 'object') {
		defaultOptions.body = JSON.stringify(options.body);
	}

	let response;
	try {
		response = await fetch(url, defaultOptions);
	} catch (networkErr) {
		return {
			success: false,
			data: null,
			meta: null,
			error: { code: "NETWORK_ERROR", message: networkErr?.message || "Network error" },
			raw: null
		};
	}

	return await toNormalized(response);
};

