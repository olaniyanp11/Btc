# API Documentation

## Authentication
Most endpoints require a session-based authentication. Use the login endpoints to establish a session.

### Roles:
- `user`: Standard user access.
- `admin`: Administrative access.

---

## User Endpoints

### Login
- **URL**: `/api/user/login.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Login successful",
    "user": { "id": 1, "email": "user@example.com", "role": "user" }
  }
  ```

### Register
- **URL**: `/api/user/create_user.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john@example.com",
    "password": "securepassword",
    "phone": "1234567890",
    "bitcoin_address": "1abc...",
    "country": "USA",
    "referral_code": "OPTIONAL_REF_CODE"
  }
  ```

### Get Referrals
- **URL**: `/api/user/get_referrals.php`
- **Method**: `GET`
- **Headers**: `Cookie: PHPSESSID=...`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "referrals": [
      {
        "id": 45,
        "username": "jane_doe",
        "email": "jane@example.com",
        "created_at": "2024-03-20 14:30:00"
      }
    ]
  }
  ```

### Get Referral Stats
- **URL**: `/api/user/get_referral_stats.php`
- **Method**: `GET`
- **Headers**: `Cookie: PHPSESSID=...`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "total_referrals": 12,
      "referral_code": "JOHN123A",
      "referral_link": "https://yourdomain.com/register?ref=JOHN123A"
    }
  }
  ```

### Dashboard
- **URL**: `/api/user/dashboard.php`
- **Method**: `GET`
- **Headers**: `Cookie: PHPSESSID=...`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": { "user": {...}, "stats": {...} }
  }
  ```

### Update Profile
- **URL**: `/api/user/update_profile.php`
- **Method**: `POST`
- **Request Body**: Fields to update (e.g., `username`, `email`, `phone`, `bitcoin_address`, `country`, `password_hash`).

### Create Transaction (Deposit)
- **URL**: `/api/user/create_transaction.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "amount": 1000,
    "plan_name": "Starter Plan",
    "transaction_type": "deposit"
  }
  ```

### Withdraw
- **URL**: `/api/user/withdraw.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "bitcoinAddress": "1abc...",
    "amount": 500
  }
  ```

---

## Admin Endpoints

### Admin Login
- **URL**: `/api/admin/login.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "admin@example.com",
    "password": "adminpassword"
  }
  ```

### Analytics
- **URL**: `/api/admin/analytics.php`
- **Method**: `GET`
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "total_users": 100,
      "new_users_today": 5,
      "total_transactions": 250,
      "recent_admin_logs": [...]
    }
  }
  ```

### Update Transaction Status
- **URL**: `/api/admin/update_transaction.php`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "id": 123,
    "status": "approved",
    "manual": false
  }
  ```

### Add Payout
- **URL**: `/api/admin/add_payout.php`
- **Method**: `POST`
- **Request Body**: `user_id`, `investment_plan`, `amount_invested`, `total_profits`, `payout_date`, `transaction_code`.

### Delete Payout
- **URL**: `/api/admin/delete_payout.php`
- **Method**: `POST`
- **Request Body**: `{ "id": 1 }`

---

## Legacy Redirects
To ensure the frontend remains functional during transition, the following legacy paths are automatically redirected with a `308 Permanent Redirect` (preserving methods and POST data). CORS headers are correctly handled on these paths.

- `/api/login.php` -> `/api/user/login.php`
- `/api/get_transactions.php` -> `/api/user/get_transactions.php`
- `/api/dashboard.php` -> `/api/user/dashboard.php`
- `/api/get_stats.php` -> `/api/user/get_stats.php`
- `/api/check_session.php` -> `/api/user/check_session.php`
- `/api/logout.php` -> `/api/user/logout.php`
- `/api/user/deposit.php` -> `/api/user/create_transaction.php`
