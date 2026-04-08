"use client";

import { useMemo } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import toast from "react-hot-toast";
import ProtectedRoute from "../ProtectedRoute";
import { useTransactions } from "@/hooks/useTransactions";

export default function TransactionsPage() {
	const { transactions, loading } = useTransactions();

	const rows = useMemo(() => transactions || [], [transactions]);

	return (
		<ProtectedRoute>
			<Nav />
			<main className="py-10 px-4 bg-gray-50 min-h-screen">
				<h1 className="text-3xl font-semibold mb-6 text-center">My Transactions</h1>
				<div className="bg-white rounded-xl shadow p-4 overflow-x-auto">
					{loading ? (
						<div className="py-10 text-center text-gray-600">Loading transactions...</div>
					) : rows.length === 0 ? (
						<div className="py-10 text-center text-gray-600">No transactions found.</div>
					) : (
						<table className="w-full min-w-[800px] border-collapse border border-gray-200 text-sm">
							<thead className="bg-gray-100 text-gray-700">
								<tr>
									<th className="border p-3">ID</th>
									<th className="border p-3">Plan</th>
									<th className="border p-3">Type</th>
									<th className="border p-3">Target Address</th>
									<th className="border p-3">Date</th>
									<th className="border p-3">Amount</th>
									<th className="border p-3">Status</th>
								</tr>
							</thead>
							<tbody>
								{rows.map((tx) => (
									<tr key={tx.id} className="hover:bg-gray-50">
										<td className="border p-3">{tx.id}</td>
										<td className="border p-3">{tx.plan_name || "—"}</td>
										<td className="border p-3 capitalize">{tx.transaction_type || tx.type || "—"}</td>
										<td className="border p-3 break-words max-w-[200px]">
											{tx.target_address || "—"}
										</td>
										<td className="border p-3 whitespace-nowrap">
											{tx.created_at ? new Date(tx.created_at).toLocaleString() : "—"}
										</td>
										<td className="border p-3 font-semibold">${tx.amount}</td>
										<td
											className={`border p-3 capitalize font-medium ${
												(tx.status || tx.transaction_status) === "approved"
													? "text-green-600"
													: (tx.status || tx.transaction_status) === "failed"
													? "text-red-600"
													: "text-yellow-600"
											}`}
										>
											{tx.status || tx.transaction_status || "pending"}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</main>
			<Footer />
		</ProtectedRoute>
	);
}

