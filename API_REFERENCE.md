# Birga Trading Platform — API Reference

Complete reference for all HTTP and WebSocket endpoints.

**Base URL:** `https://{host}` (all HTTP paths prefixed with `/api`)
**Auth:** JWT Bearer token in `Authorization: Bearer {token}` header unless noted otherwise.

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Orders & Trading](#2-orders--trading)
3. [Instruments & Market Data](#3-instruments--market-data)
4. [Chart Data](#4-chart-data)
5. [Favorites](#5-favorites)
6. [Notifications](#6-notifications)
7. [Alerts](#7-alerts)
8. [Deposits](#8-deposits)
9. [Withdrawals](#9-withdrawals)
10. [Crypto Wallets](#10-crypto-wallets)
11. [User Profile & Settings](#11-user-profile--settings)
12. [Avatar](#12-avatar)
13. [ID Verification (KYC)](#13-id-verification-kyc)
14. [Support Chat](#14-support-chat)
15. [Reports](#15-reports)
16. [IPO (Personal Companies)](#16-ipo-personal-companies)
17. [WebSocket: Main](#17-websocket-main)
18. [WebSocket: Chart Datafeed](#18-websocket-chart-datafeed)
19. [System / Health](#19-system--health)

---

## 1. Authentication

### `POST /api/auth/login`

Login and receive JWT token.

**Auth:** None

**Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response 200:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "john",
    "email": "john@example.com",
    "is_admin": false,
    "is_moderator": false,
    "unique_code": "ABC123",
    "referral_program_enabled": true,
    "referral_code": "REF456",
    "balance": 10000.0,
    "preferred_language": "en",
    "preferred_theme": "dark"
  }
}
```

---

### `POST /api/auth/register`

Register a new user. Requires a valid invitation code.

**Auth:** None

**Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "invitation_code": "string",
  "site_id": 1
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Registration successful",
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": 2, "username": "...", "email": "..." }
}
```

**Errors:** 400 invalid code, 409 username/email taken.

---

### `POST /api/auth/verify-code`

Check if an invitation code is valid before registering.

**Auth:** None

**Body:**
```json
{
  "invitation_code": "string"
}
```

**Response 200:**
```json
{
  "valid": true,
  "inviter": "username_of_inviter"
}
```

---

### `GET /api/auth/me`

Get current user's full profile, balance, margin, portfolio stats, and settings.

**Response 200:**
```json
{
  "id": 1,
  "username": "john",
  "email": "john@example.com",
  "balance": 18810.80,
  "credit_amount": 0.0,
  "credit_balance": 0.0,
  "free_margin": 18810.80,
  "margin": 0.0,
  "preferred_language": "en",
  "preferred_theme": "dark",
  "avatar_url": "/api/user/avatar?token=...",
  "id_verified": false,
  "referral_program_enabled": true,
  "referral_code": "REF456",
  "credit_agreement_signed_at": null
}
```

---

### `PUT /api/auth/me` or `POST /api/auth/me`

Update user profile. POST is an alias for PUT (for proxies that block PUT).

**Body (all fields optional):**
```json
{
  "new_password": "string",
  "current_password": "string (required if changing password)",
  "username": "string",
  "email": "string",
  "phone": "string",
  "city": "string",
  "country": "string",
  "citizenship": "string",
  "preferred_language": "en | ru | es | pl",
  "preferred_theme": "light | dark"
}
```

**Response 200:** Updated user object (same as GET `/api/auth/me`).

---

### `POST /api/auth/credit-agreement/sign`

Record that the user signed the credit/margin agreement.

**Body:** Empty

**Response 200:**
```json
{
  "success": true,
  "message": "Credit agreement signed",
  "credit_agreement_signed_at": "2026-02-26T08:00:00+00:00"
}
```

---

## 2. Orders & Trading

### `GET /api/orders`

Get all open and pending orders with portfolio summary.

**Response 200:**
```json
{
  "orders": [
    {
      "id": 1,
      "instrument_symbol": "BTC/USD",
      "order_type": "market",
      "quantity": 0.5,
      "price": 50000.0,
      "current_price": 51000.0,
      "profit_loss": 500.0,
      "profit_loss_pct": 2.0,
      "leverage": 10,
      "status": "open",
      "stop_loss": null,
      "take_profit": 55000.0,
      "buy_when_price": null,
      "created_at": "2026-01-15T10:30:00"
    }
  ],
  "net_amount": 25000.0,
  "net_pl": 500.0,
  "net_pl_pct": 2.0,
  "by_instrument": { "BTC/USD": { "total_quantity": 0.5, "total_pl": 500.0 } },
  "free_margin": 18810.80,
  "margin": 5000.0,
  "used_credit": 0.0
}
```

---

### `POST /api/orders`

Create a new order. If `buy_when_price` is set, creates a pending (limit) order. Otherwise creates a market order executed immediately.

**Rate limit:** 10/minute

**Body:**
```json
{
  "instrument": "BTC/USD",
  "quantity": 0.5,
  "price": 50000.0,
  "leverage": 10,
  "buy_when_price": null,
  "stop_loss": null,
  "take_profit": 55000.0
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `instrument` | string | yes | Symbol (e.g. `BTC/USD`, `AAPL`) |
| `quantity` | float | yes | Amount to buy |
| `price` | float | yes | Current market price |
| `leverage` | float | no | Leverage multiplier (default: 1) |
| `buy_when_price` | float | no | If set, pending order triggers at this price |
| `stop_loss` | float | no | Auto-close if price drops to this level |
| `take_profit` | float | no | Auto-close if price rises to this level |

**Response 200:**
```json
{
  "success": true,
  "order": { "id": 42, "instrument_symbol": "BTC/USD", "status": "open", ... },
  "balance": 15000.0
}
```

---

### `GET /api/orders/history`

Get closed orders with pagination.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | int | 100 | Page size (max 1000) |
| `offset` | int | 0 | Skip N records |

**Response 200:**
```json
{
  "orders": [ { "id": 5, "status": "closed", "profit_loss": -50.0, ... } ],
  "total": 250,
  "total_closed_pl": 1500.0,
  "limit": 100,
  "offset": 0
}
```

---

### `GET /api/orders/{order_id}/sell-preview`

Preview estimated P/L before partially closing an order.

**Query params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `quantity` | float | yes | Quantity to sell |

**Response 200:**
```json
{
  "estimated_pl": 500.0,
  "estimated_pl_pct": 5.0
}
```

---

### `POST /api/orders/{order_id}/sell`

Partially or fully close (sell) an open order.

**Rate limit:** 10/minute

**Body:**
```json
{
  "quantity": 0.25
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Sold 0.25 of BTC/USD",
  "new_balance": 10500.0
}
```

---

### `POST /api/orders/{order_id}/close`

Close an entire open position.

**Rate limit:** 10/minute

**Body:** Empty

**Response 200:**
```json
{
  "success": true,
  "message": "Order closed",
  "new_balance": 10500.0
}
```

---

### `POST /api/orders/cancel`

Cancel a pending (limit) order.

**Body:**
```json
{
  "order_id": 123
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Pending order cancelled"
}
```

---

### `POST /api/orders/close-all`

Close all open positions at once.

**Rate limit:** 3/minute

**Body:** Empty

**Response 200:**
```json
{
  "success": true,
  "message": "Closed 5 orders",
  "closed_count": 5,
  "total_pl": 1200.0,
  "new_balance": 21200.0
}
```

---

### `POST /api/orders/{order_id}/update-sl-tp`

Update stop-loss and/or take-profit on an existing order. Also available as `PATCH /api/orders/{order_id}`.

**Body (at least one field required):**
```json
{
  "stop_loss": 48000.0,
  "take_profit": 55000.0
}
```

Set to `null` to remove SL or TP.

**Response 200:**
```json
{
  "success": true
}
```

---

## 3. Instruments & Market Data

### `GET /api/instruments`

List trading instruments with optional search, category filter, and pagination.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | - | Filter: `crypto`, `forex`, `stock`, `etf`, `indices`, `ipo`, `commodity` |
| `search` | string | - | Search by symbol or name (case-insensitive) |
| `limit` | int | - | Page size (default 20 when pagination active) |
| `offset` | int | - | Skip N records |
| `exchange` | string | - | Filter by exchange (e.g. `NASDAQ`, `LSE`) |
| `exchange_status` | string | - | `open` or `closed` (stock/etf/indices only) |

Pagination activates when `limit` or `offset` is passed. Without them, returns all matching instruments (no `total` field).

**Response 200:**
```json
{
  "instruments": [
    {
      "symbol": "BTC/USD",
      "name": "Bitcoin",
      "category": "crypto",
      "type": "Digital Currency",
      "exchange": null,
      "base_price": 51000.0,
      "is_market_open": true,
      "session": "24x7",
      "exchange_timezone": "Etc/UTC"
    }
  ],
  "total": 1104
}
```

---

### `GET /api/instruments/{symbol}`

Get a single instrument by symbol. Used by TradingView `resolveSymbol` callback.

Symbol must be URL-encoded (e.g. `ETH%2FUSD` for `ETH/USD`).

**Response 200:**
```json
{
  "instrument": {
    "symbol": "ETH/USD",
    "name": "Ethereum",
    "description": "Ethereum",
    "type": "Digital Currency",
    "exchange": "CRYPTO",
    "session": "24x7",
    "exchange_timezone": "Etc/UTC",
    "supported_resolutions": ["1", "5", "60", "1D", "1W", "1M"],
    "min_quantity": 0.01
  }
}
```

---

### `GET /api/instruments/{symbol}/quote`

Full quote data from Twelve Data API.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `interval` | string | - | `1min`, `5min`, `15min`, `1h`, `1day`, etc. |
| `rolling_period` | int | - | Hours for rolling change, 1-168 (crypto only) |

**Response 200:**
```json
{
  "quote": {
    "name": "Bitcoin",
    "exchange": "Binance",
    "currency": "USD",
    "open": 50000.0,
    "high": 51500.0,
    "low": 49800.0,
    "close": 51000.0,
    "volume": 12345,
    "change": 1000.0,
    "percent_change": 2.0,
    "average_volume": 10000,
    "fifty_two_week": { "high": 70000.0, "low": 25000.0 },
    "is_market_open": true
  }
}
```

---

### `GET /api/instruments/{symbol}/timeseries-meta`

Metadata and last bar from Twelve Data Time Series.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `interval` | string | `1day` | Bar interval |
| `outputsize` | int | 1 | Number of last bars (1-5) |

**Response 200:**
```json
{
  "meta": {
    "currency": "USD",
    "exchange_timezone": "America/New_York",
    "type": "Common Stock",
    "last_bar": { "open": 150.0, "high": 152.0, "low": 149.0, "close": 151.5, "volume": 5000 }
  }
}
```

---

### `GET /api/instruments/{symbol}/logo`

Get instrument logo URL. For stocks returns `url`. For forex/crypto returns `logo_base` and `logo_quote`.

**Response 200:**
```json
{
  "logo": {
    "url": "https://api.twelvedata.com/logo/apple.png"
  }
}
```

or for forex/crypto:
```json
{
  "logo": {
    "logo_base": "https://...",
    "logo_quote": "https://..."
  }
}
```

Returns `{"logo": null}` if not available (client should show fallback icon).

---

### `GET /api/instruments/{symbol}/profile`

Company profile from Twelve Data (stocks only).

**Response 200:**
```json
{
  "profile": {
    "name": "Apple Inc",
    "exchange": "NASDAQ",
    "sector": "Technology",
    "industry": "Consumer Electronics",
    "employees": 164000,
    "website": "https://apple.com",
    "description": "...",
    "CEO": "Tim Cook",
    "country": "US"
  },
  "available": true
}
```

For forex/crypto:
```json
{
  "profile": null,
  "available": false,
  "message": "Profile is only available for stocks..."
}
```

---

### `GET /api/instruments/categories`

List of instrument categories that have active instruments. Cached 5 minutes.

**Response 200:**
```json
{
  "categories": ["crypto", "forex", "stock", "stocks", "commodity", "indices"]
}
```

---

### `GET /api/market/exchange-status`

Real-time open/closed status of all exchanges. Cached 1 minute.

**Response 200:**
```json
{
  "exchanges": {
    "NASDAQ": true,
    "NYSE": true,
    "LSE": true,
    "XETR": false
  },
  "server_time_utc": "2026-02-26 08:04:07 UTC"
}
```

---

### `GET /api/prices`

Get current prices for all instruments.

**Response 200:**
```json
{
  "prices": {
    "BTC/USD": 51000.0,
    "ETH/USD": 2980.0
  }
}
```

---

## 4. Chart Data

### `GET /api/bars`

Get historical OHLCV bars for TradingView chart. Applies user price modifiers when authenticated.

**Query params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `symbol` | string | yes | Instrument symbol |
| `resolution` | string | no | `1`, `5`, `60`, `1D`, `1W`, `1M` (default `5`) |
| `from_time` | int | yes* | Unix timestamp start |
| `to_time` | int | yes | Unix timestamp end |
| `first_data_request` | bool | no | Hint that this is the initial chart load |
| `countBack` | int | no | Alternative to `from_time` — number of bars back |

*`from_time` is computed from `countBack` if not provided.

**Response 200:**
```json
{
  "s": "ok",
  "t": [1700000000, 1700000300],
  "o": [50000.0, 50050.0],
  "h": [50100.0, 50150.0],
  "l": [49900.0, 49950.0],
  "c": [50050.0, 50100.0],
  "v": [100, 120]
}
```

No data: `{"s": "no_data", "nextTime": 1699900000}`

---

### `GET /api/history`

TradingView-compatible history endpoint. Uses authenticated user's ID for price modifiers.

**Query params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `symbol` | string | yes | Instrument symbol |
| `from` | int | yes | Unix timestamp start |
| `to` | int | yes | Unix timestamp end |
| `res` | string | no | Resolution (default `D`) |

**Response:** Same format as `/api/bars`.

---

## 5. Favorites

### `GET /api/favorites`

Get user's favorite instrument symbols.

**Response 200:**
```json
{
  "favorites": [
    { "instrument_symbol": "BTC/USD" },
    { "instrument_symbol": "AAPL" }
  ]
}
```

---

### `POST /api/favorites`

Add instrument to favorites.

**Body:**
```json
{
  "instrument_symbol": "BTC/USD"
}
```

**Response 200:** `{"success": true, "message": "Added to favorites"}`

**Errors:** 400 already exists, 404 instrument not found.

---

### `DELETE /api/favorites/{symbol}`

Remove instrument from favorites. Symbol is URL-encoded path param.

**Response 200:** `{"success": true, "message": "Removed from favorites"}`

---

## 6. Notifications

### `GET /api/notifications`

Get user's notifications.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | int | 50 | Max notifications to return |
| `unread_only` | bool | false | Only unread |

**Response 200:**
```json
{
  "notifications": [
    {
      "id": 1,
      "type": "order_closed",
      "title": "Order closed",
      "message": "BTC/USD closed with +$500",
      "read": false,
      "created_at": "2026-02-26T08:00:00"
    }
  ]
}
```

---

### `PUT /api/notifications/{notification_id}/read`

Mark a single notification as read.

**Body:** Empty

**Response 200:** `{"success": true}`

**Errors:** 404 notification not found or access denied.

---

### `PUT /api/notifications/read-all`

Mark all user's notifications as read.

**Body:** Empty

**Response 200:** `{"success": true, "message": "5 notifications marked as read"}`

---

## 7. Alerts

### `GET /api/alerts`

Get user's liquidation/margin alerts.

**Response 200:**
```json
{
  "alerts": [
    {
      "id": 1,
      "alert_type": "margin_call",
      "order_id": 42,
      "instrument_symbol": "BTC/USD",
      "free_margin": 500.0,
      "margin": 5000.0,
      "message": "Free margin below 10%",
      "active": true,
      "created_at": "2026-02-25T12:00:00",
      "resolved_at": null
    }
  ],
  "active_count": 1
}
```

---

## 8. Deposits

### `POST /api/deposit-requests`

Create a deposit request.

**Body:**
```json
{
  "amount": 1000.0,
  "currency": "USD",
  "crypto_wallet_id": 1
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Deposit request created",
  "request": {
    "id": 10,
    "amount": 1000.0,
    "currency": "USD",
    "crypto_wallet_id": 1,
    "wallet_address": "bc1q...",
    "wallet_currency": "BTC",
    "wallet_network": "Bitcoin",
    "wallet_qr_code": "https://...",
    "status": "pending",
    "created_at": "2026-02-26T08:00:00"
  }
}
```

---

### `GET /api/deposit-requests`

Get user's deposit requests history.

**Response 200:**
```json
{
  "requests": [
    {
      "id": 10,
      "amount": 1000.0,
      "currency": "USD",
      "status": "pending",
      "payment_proof": null,
      "admin_notes": null,
      "created_at": "2026-02-26T08:00:00",
      "paid_at": null,
      "processed_at": null
    }
  ]
}
```

---

### `PUT /api/deposit-requests/{request_id}/confirm-payment`

Confirm that the user has sent payment.

**Body:**
```json
{
  "payment_proof": "txhash_abc123 (optional)"
}
```

**Response 200:** `{"success": true, "message": "Payment confirmed"}`

---

### `DELETE /api/deposit-requests/{request_id}`

Cancel a pending deposit request.

**Response 200:** `{"success": true, "message": "Deposit cancelled"}`

---

## 9. Withdrawals

### `POST /api/withdrawal-requests`

Create a withdrawal request. Triggers email confirmation code.

**Body:**
```json
{
  "amount": 500.0,
  "currency": "USD",
  "payment_method": "crypto",
  "payment_details": "bc1q..."
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Withdrawal request created, email confirmation required",
  "requires_email_confirmation": true,
  "new_balance": 18310.80,
  "request": {
    "id": 5,
    "amount": 500.0,
    "currency": "USD",
    "status": "pending_email",
    "created_at": "2026-02-26T08:00:00"
  }
}
```

---

### `POST /api/withdrawal-requests/{request_id}/confirm-email`

Confirm withdrawal with the code sent via email.

**Body:**
```json
{
  "code": "123456"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Withdrawal confirmed",
  "new_balance": 18310.80
}
```

---

### `GET /api/withdrawal-requests`

Get user's withdrawal requests history.

**Response 200:**
```json
{
  "requests": [
    {
      "id": 5,
      "amount": 500.0,
      "currency": "USD",
      "payment_method": "crypto",
      "payment_details": "bc1q...",
      "status": "pending",
      "created_at": "2026-02-26T08:00:00"
    }
  ]
}
```

---

### `DELETE /api/withdrawal-requests/{request_id}`

Cancel a pending withdrawal request.

**Response 200:** `{"success": true, "message": "Withdrawal cancelled"}`

---

## 10. Crypto Wallets

### `GET /api/crypto-wallets`

Get active crypto wallets available for deposits.

**Response 200:**
```json
{
  "wallets": [
    {
      "id": 1,
      "currency": "USDT",
      "network": "Tron (TRC-20)",
      "address": "TAddr...",
      "qr_code_url": "https://...",
      "min_deposit": 10.0
    }
  ]
}
```

---

## 11. User Profile & Settings

### `GET /api/auth/me`

See [Authentication section](#get-apiauthme).

### `PUT /api/auth/me` / `POST /api/auth/me`

See [Authentication section](#put-apiauthme-or-post-apiauthme).

---

## 12. Avatar

### `POST /api/user/avatar`

Upload user avatar image. Accepted formats: JPG, JPEG, PNG, WEBP. Max 5 MB.

**Content-Type:** `multipart/form-data`

**Form field:** `file` — the image file

**Response 200:**
```json
{
  "success": true,
  "avatar_url": "/api/user/avatar?token=eyJ..."
}
```

---

### `GET /api/user/avatar`

Get user's avatar image. Auth via query param since it's used in `<img src>`.

**Query params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `token` | string | yes | JWT token |

**Response 200:** Image file (JPEG/PNG/WEBP binary)

**Response 404:** No avatar uploaded.

---

### `DELETE /api/user/avatar`

Delete user's avatar.

**Response 200:** `{"success": true}`

---

## 13. ID Verification (KYC)

### `POST /api/user/upload-id`

Upload ID document for verification. Accepted: PDF, JPG, PNG. Max 10 MB.

**Content-Type:** `multipart/form-data`

**Form field:** `file` — the document file

**Response 200:**
```json
{
  "success": true,
  "message": "Document uploaded",
  "has_document": true,
  "verification_status": "pending"
}
```

---

### `GET /api/user/id-status`

Get current ID verification status.

**Response 200:**
```json
{
  "has_document": true,
  "verification_status": "pending | approved | rejected",
  "upload_deadline": "2026-03-01T00:00:00",
  "verified_at": null
}
```

---

### `GET /api/user/id-document`

Download the uploaded ID document.

**Response 200:** File (PDF/Image binary)

**Response 404:** No document uploaded.

---

## 14. Support Chat

### `GET /api/support-chat`

Get chat messages with support team.

**Response 200:**
```json
{
  "messages": [
    {
      "id": 1,
      "sender_type": "client",
      "text": "Hello, I need help",
      "created_at": "2026-02-26T07:00:00"
    },
    {
      "id": 2,
      "sender_type": "support",
      "text": "Hi! How can I help?",
      "created_at": "2026-02-26T07:01:00"
    }
  ]
}
```

---

### `POST /api/support-chat`

Send a message to support.

**Body:**
```json
{
  "message": "I have a question about withdrawals"
}
```

**Response 200:**
```json
{
  "message": {
    "id": 3,
    "sender_type": "client",
    "text": "I have a question about withdrawals",
    "created_at": "2026-02-26T08:00:00"
  }
}
```

---

## 15. Reports

### `GET /api/user/trades-statistics/pdf`

Download trades statistics as a PDF report.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `lang` | string | `ru` | Language: `en`, `ru`, `es`, `pl` |

**Response 200:** PDF file (binary, `Content-Disposition: attachment`).

---

## 16. IPO (Personal Companies)

User-specific IPO instruments with custom price history.

### `GET /api/user/ipo/instruments`

Get user's personal IPO companies with latest prices.

**Response 200:**
```json
{
  "instruments": [
    {
      "id": 1,
      "symbol": "MYCO",
      "name": "My Company",
      "base_price": 10.50,
      "created_at": "2026-01-15T00:00:00"
    }
  ]
}
```

Returns empty list if IPO feature is disabled.

---

### `POST /api/user/ipo/instruments`

Add a personal IPO company.

**Body:**
```json
{
  "symbol": "MYCO",
  "name": "My Company"
}
```

**Response 200:**
```json
{
  "success": true,
  "instrument": { "id": 1, "symbol": "MYCO", "name": "My Company" }
}
```

**Errors:** 400 IPO disabled, 400 symbol already exists.

---

### `POST /api/user/ipo/instruments/{symbol}/price`

Set current price for an IPO company (adds a point to price history).

**Body:**
```json
{
  "price": 12.75
}
```

**Response 200:**
```json
{
  "success": true,
  "symbol": "MYCO",
  "price": 12.75,
  "timestamp": "2026-02-26T08:00:00+00:00"
}
```

---

## 17. WebSocket: Main

### `WS /ws?token={JWT}`

Main real-time connection for prices, orders, notifications, and user updates.

**Connection:** Pass JWT token as `token` query parameter.

**Client -> Server messages:**

| Type | Payload | Description |
|------|---------|-------------|
| `ping` | — | Keep-alive (send every 30s) |
| `favorites` | `{"favorites": ["BTC/USD", "AAPL"]}` | Update watched instrument list for price updates |

**Server -> Client messages:**

| Type | Payload | Description |
|------|---------|-------------|
| `price_update` | `{"prices": {"BTC/USD": {"price": 51000, "change_percent": 2.1, ...}}}` | Real-time price ticks (every ~2s) |
| `orders_update` | `{"orders": [...], "net_amount": ..., "net_pl": ...}` | Order state changes (open/close/SL/TP) |
| `me_update` | `{"balance": 18810.80, "credit_amount": 0, ...}` | User balance/profile changed |
| `notifications_update` | `{"notifications": [...]}` | New notifications |
| `session_init` | `{"hmac_key": "..."}` | HMAC key for price integrity (sent on connect) |
| `pong` | — | Response to `ping` |

---

## 18. WebSocket: Chart Datafeed

### `WS /ws/datafeed?token={JWT}`

TradingView chart data stream for real-time bar updates.

**Connection:** Pass JWT token as `token` query parameter.

**Client -> Server messages:**

| Type | Payload | Description |
|------|---------|-------------|
| `subscribe` | `{"subscriberUID": "uid_1", "symbol": "BTC/USD", "resolution": "5"}` | Subscribe to bar updates |
| `unsubscribe` | `{"subscriberUID": "uid_1"}` | Unsubscribe |
| `ping` | — | Keep-alive |

**Server -> Client messages:**

| Type | Payload | Description |
|------|---------|-------------|
| `subscribed` | `{"subscriberUID": "uid_1", "symbol": "BTC/USD", "resolution": "5"}` | Subscription confirmed |
| `unsubscribed` | `{"subscriberUID": "uid_1"}` | Unsubscription confirmed |
| `bar_update` | `{"symbol": "BTC/USD", "resolution": "5", "bar": {"time": 1700000000, "open": 50000, "high": 50100, "low": 49900, "close": 50050, "volume": 100}}` | New/updated bar |
| `pong` | — | Response to `ping` |

---

## 19. System / Health

These endpoints are **public** (no auth required).

### `GET /`

**Response 200:**
```json
{
  "message": "Birga Trading Terminal API",
  "version": "1.0.0",
  "status": "online"
}
```

### `GET /health`

**Response 200:**
```json
{
  "status": "healthy",
  "service": "birga-trading-terminal",
  "version": "1.0.0"
}
```

### `GET /favicon.ico`

**Response:** 204 No Content

### `GET /admin`

Admin panel HTML shell (admin API calls require admin auth separately).

---

## Authentication Summary

| Auth level | Endpoints |
|------------|-----------|
| **Public (no auth)** | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/verify-code`, `GET /`, `GET /health` |
| **Bearer Token required** | All other endpoints |
| **Token via query param** | `WS /ws?token=...`, `WS /ws/datafeed?token=...`, `GET /api/user/avatar?token=...` |

**Token format:** JWT, obtained from login/register, valid for 7 days.

**Error responses:**
- `401 Unauthorized` — missing/invalid/expired token
- `403 Forbidden` — account deactivated or insufficient permissions
- `422 Unprocessable Entity` — validation error (check `detail` field)
- `429 Too Many Requests` — rate limit exceeded
- `500 Internal Server Error` — server-side failure
