import { apiFetch } from './client';

export const userService = {
  login: (credentials) => apiFetch('/user/login.php', {
    method: 'POST',
    body: credentials,
  }),
  register: (userData) => apiFetch('/user/create_user.php', {
    method: 'POST',
    body: userData,
  }),
  getDashboard: () => apiFetch('/user/dashboard.php'),
  updateProfile: (profileData) => apiFetch('/user/update_profile.php', {
    method: 'POST',
    body: profileData,
  }),
  deposit: (depositData) => apiFetch('/user/create_transaction.php', {
    method: 'POST',
    body: {
      plan_name: depositData.plan,
      amount: depositData.amount,
      transaction_type: 'deposit',
    },
  }),
  withdraw: (withdrawalData) => apiFetch('/user/withdraw.php', {
    method: 'POST',
    body: {
      bitcoinAddress: withdrawalData.bitcoin_address,
      amount: withdrawalData.amount,
    },
  }),
  getTransactions: (userId) => apiFetch(`/user/get_transactions.php?user_id=${userId}`),
  checkSession: () => apiFetch('/user/check_session.php'),
  sendContact: (contactData) => apiFetch('/user/contact.php', {
    method: 'POST',
    body: contactData,
  }),
  forgotPassword: (email) => apiFetch('/user/forgot-password.php', {
    method: 'POST',
    body: { email },
  }),
  logout: () => apiFetch('/user/logout.php', {
    method: 'POST',
  }),
  getPayouts: () => apiFetch('/get_payouts.php'),
  getReferrals: () => apiFetch('/user/get_referrals.php'),
  getReferralStats: () => apiFetch('/user/get_referral_stats.php'),
};
