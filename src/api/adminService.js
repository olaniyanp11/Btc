import { apiFetch } from './client';

export const adminService = {
  login: (credentials) => apiFetch('/admin/login.php', {
    method: 'POST',
    body: credentials,
  }),
  checkSession: () => apiFetch('/admin/check_session.php'),
  logout: () => apiFetch('/admin/logout.php', { method: 'POST' }),
  getAnalytics: () => apiFetch('/admin/analytics.php'),
  getAnalyticsTimeseries: (days = 30) => apiFetch(`/admin/analytics_timeseries.php?days=${encodeURIComponent(days)}`),
  getTransactions: () => apiFetch('/admin/get_transactions.php'),
  getUsers: () => apiFetch('/admin/get_users.php'),
  updateTransaction: (transactionData) => {
    const body = {
      id: transactionData.id,
    };
    if (transactionData.manual) {
      body.manual = true;
      body.user_id = transactionData.user_id;
      body.add_balance = transactionData.add_balance;
    } else {
      body.status = transactionData.status;
    }
    return apiFetch('/admin/update_transaction.php', {
      method: 'POST',
      body: body,
    });
  },
  getPayouts: () => apiFetch('/admin/payouts.php'),
  addPayout: (payoutData) => apiFetch('/admin/add_payout.php', {
    method: 'POST',
    body: payoutData,
  }),
  deletePayout: (payoutId) => apiFetch('/admin/delete_payout.php', {
    method: 'POST',
    body: { id: payoutId },
  }),
  updatePayout: (payoutData) => apiFetch('/admin/update_payout.php', {
    method: 'POST',
    body: payoutData,
  }),
  getMessages: () => apiFetch('/admin/get_messages.php'),
  markContactRead: (id) => apiFetch('/admin/mark_contact_read.php', {
    method: 'POST',
    body: { id },
  }),
  deleteContact: (id) => apiFetch('/admin/delete_contact.php', {
    method: 'POST',
    body: { id },
  }),
};
