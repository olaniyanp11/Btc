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

  const data = await response.json();
  console.dir(data); // Raw debug output
  console.log(`[Admin Fetch Success] ${url}`, data);
  return data;
};

export const adminService = {
  login: (credentials) => apiFetch('/admin/login.php', {
    method: 'POST',
    body: credentials,
  }),
  getAnalytics: () => apiFetch('/admin/analytics.php'),
  getTransactions: () => apiFetch('/admin/get_transactions.php'),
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
  markContactRead: (id) => apiFetch('/admin/mark_contact_read.php', {
    method: 'POST',
    body: { id },
  }),
  deleteContact: (id) => apiFetch('/admin/delete_contact.php', {
    method: 'POST',
    body: { id },
  }),
};
