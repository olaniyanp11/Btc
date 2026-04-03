"use client";

import { createContext, useState, useContext, useEffect } from 'react';
import { adminService } from '../api/adminService';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const adminLogin = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.login(credentials);
      if (data.success) {
        setAdmin(data.user || data.admin);
      }
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = () => {
    setAdmin(null);
    setAnalytics(null);
    setTransactions([]);
    setPayouts([]);
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await adminService.getTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateTransactionStatus = async (transactionId, status) => {
    setLoading(true);
    try {
      await adminService.updateTransaction({ id: transactionId, status });
      await fetchTransactions(); // Refresh
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      const data = await adminService.getPayouts();
      setPayouts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        admin,
        analytics,
        transactions,
        payouts,
        loading,
        error,
        adminLogin,
        adminLogout,
        fetchAnalytics,
        fetchTransactions,
        updateTransactionStatus,
        fetchPayouts,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
