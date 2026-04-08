# Frontend API Status Audit

This document summarizes the audit and fixes performed on the frontend API integration to ensure strict adherence to the API Documentation.

## Centralized API Services

### userService.js
- [x] **credentials: 'include'** - Ensured PHP session cookie persistence.
- [x] **Content-Type: application/json** - Set for all POST requests.
- [x] **.php extensions** - All endpoints (login.php, register.php, etc.) explicitly include the extension.
- [x] **Login** - Hits `/api/user/login.php`.
- [x] **Register** - Hits `/api/user/register.php`.
- [x] **Dashboard** - Hits `/api/user/dashboard.php` (GET).
- [x] **Deposit** - **FIXED**: Pointed to `/api/user/create_transaction.php` and updated payload key to `plan_name`.
- [x] **Withdraw** - **FIXED**: Payload now uses `bitcoinAddress` (camelCase) as required.
- [x] **Transactions** - Hits `/api/user/get_transactions.php?user_id=${userId}`.

### adminService.js
- [x] **credentials: 'include'** - Ensured PHP session cookie persistence.
- [x] **Content-Type: application/json** - Set for all POST requests.
- [x] **.php extensions** - All endpoints (login.php, analytics.php, etc.) explicitly include the extension.
- [x] **Admin Login** - Hits `/api/admin/login.php`.
- [x] **Analytics** - Hits `/api/admin/analytics.php`.
- [x] **Transactions** - Hits `/api/admin/transactions.php`.
- [x] **Update Transaction** - **FIXED**: Payload strictly contains `id`, `status`, and `manual` as requested.
- [x] **Payouts** - Hits `/api/admin/payouts.php`, `/api/admin/add_payout.php`, `/api/admin/update_payout.php`, and `/api/admin/delete_payout.php`.

## Page/Form Verification (Dry-Run Status)

| Page / Component | Action | Status | Changes Made |
| :--- | :--- | :--- | :--- |
| User Login | Login | ✅ Aligned | Integrated with `userService`. |
| User Register | Register | ✅ Aligned | Integrated with `userService`. |
| User Dashboard | Stats Fetch | ✅ Aligned | Integrated with `userService`. |
| User Dashboard | Withdrawal | ✅ Fixed | Updated payload key to `bitcoinAddress`. |
| Investment Plan | Deposit | ✅ Fixed | Redirected to `create_transaction.php` with `plan_name`. |
| Admin Portal | Admin Login | ✅ Aligned | Points to `/api/admin/login.php`. |
| Admin Dashboard | Analytics Fetch| ✅ Aligned | Integrated with `adminService`. |
| Admin Dashboard | Update Tx Status| ✅ Fixed | Updated to handle both status updates and manual balance updates (`add_balance`, `user_id`). |
| Admin Dashboard | Payout CRUD | ✅ Fixed | Updated delete payout to use POST with JSON body `{ id }`. |
| Admin Dashboard | Contact Mgmt| ✅ Fixed | Updated mark read and delete to use POST with JSON body `{ id }`. |

## Admin Specific Fixes
- **Analytics Fetching**: Aligned with `analytics.php` (GET) and ensured it looks for `data` object.
- **Admin Login**: Updated `AdminContext.js` to prioritize `data.user` as per the documentation.
- **Transaction Updates**: Refactored `adminService.js` and `admin/page.jsx` to correctly distinguish between status updates and manual balance adjustments (`add_balance`).
- **Deletions**: Fixed `delete_payout.php` and `delete_contact.php` to use `POST` method with a JSON body instead of URL parameters.

## Error Logging
- [x] Implemented global `apiFetch` logging: `[API Error] {URL}: {Response Status}`.
