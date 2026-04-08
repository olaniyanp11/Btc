"use client";

import { createContext, useState, useContext } from 'react';
import { adminService } from '../api/adminService';
import { useAuth } from '../Auth/AuthContext';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [timeseries, setTimeseries] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { setUser, logout: userLogout } = useAuth();

  const adminLogin = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.login(credentials);
      if (res.success) {
        const loggedInAdmin = res.data?.user || res.data?.admin || res.data;
        setAdmin(loggedInAdmin);
        // Mirror into global AuthContext for route guards
        if (loggedInAdmin) {
          setUser?.({ ...loggedInAdmin, role: loggedInAdmin.role || 'admin' });
        }
      }
      return res;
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
    setTimeseries([]);
    setTransactions([]);
    setUsers([]);
    setMessages([]);
    setPayouts([]);
    // Ensure AuthContext is cleared too
    try {
      userLogout?.();
    } catch {}
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAnalytics();
      if (res.success) {
        setAnalytics(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeseries = async (days = 30) => {
    setLoading(true);
    try {
      const res = await adminService.getAnalyticsTimeseries(days);
      if (res.success) {
        setTimeseries(res.data?.series || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await adminService.getTransactions();
      if (res.success) {
        // Handle nested data or direct array
        const list = res.data?.transactions || res.data || [];
        setTransactions(list);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers();
      if (res.success) {
      
        const list = res.data?.users || res.data || [];
        setUsers(list);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await adminService.getMessages();
      if (res.success) {
        const list = res.data?.messages || res.data || [];
        setMessages(list);
      }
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
      const res = await adminService.getPayouts();
      if (res.success) {
        const list = res.data?.payouts || res.data || [];
        setPayouts(list);
      }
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
        timeseries,
        transactions,
        users,
        messages,
        payouts,
        loading,
        error,
        adminLogin,
        adminLogout,
        fetchAnalytics,
        fetchTimeseries,
        fetchTransactions,
        fetchUsers,
        fetchMessages,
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
