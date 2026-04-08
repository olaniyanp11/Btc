"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../Auth/AuthContext";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { user, initializing } = useAuth();

  useEffect(() => {
    if (initializing) return;
    if (!user) {
      router.push("/login");
    }
  }, [user, router, initializing]);

  // 💧 Wait for user to load or redirect
  if (initializing || !user) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-600">
        Checking authentication...
      </div>
    );
  }

  // ✅ If user exists, show the page content
  return children;
}
