const BASE_URL = process.env.NEXT_PUBLIC_DB_URL || 'http://localhost/btc/api';

const apiFetch = async (endpoint, options = {}) => {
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

  const response = await fetch(url, defaultOptions);

  if (!response.ok) {
    console.error(`[API Error] ${url}: ${response.status}`);
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      throw new Error(`HTTP Error ${response.status}`);
    }
    throw new Error(errorData.message || 'Something went wrong');
  }

  return await response.json();
};

export const userService = {
  login: (credentials) => apiFetch('/user/login.php', {
    method: 'POST',
    body: credentials,
  }),
  register: (userData) => apiFetch('/user/register.php', {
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
  getPayouts: () => apiFetch('/user/get_payouts.php'),
};
