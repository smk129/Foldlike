CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  last4 TEXT,
  type TEXT NOT NULL,
  balance_paise INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  account_id TEXT,
  merchant TEXT NOT NULL,
  category TEXT NOT NULL,
  amount_paise INTEGER NOT NULL,
  tx_type TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('SINGLE','GROUP','SELF_TRANSFER','PENDING')),
  your_share_paise INTEGER NOT NULL,
  utrrn TEXT UNIQUE,
  sources_json TEXT NOT NULL,
  timestamp_ms INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS split_participants (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL,
  friend_name TEXT NOT NULL,
  share_paise INTEGER NOT NULL,
  settled_paise INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS credit_cards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  last4 TEXT NOT NULL,
  credit_limit_paise INTEGER NOT NULL,
  billing_day INTEGER NOT NULL,
  due_day INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS cashflows (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL,
  flow_date TEXT NOT NULL,
  amount_paise INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS merchant_rules (
  merchant_pattern TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  category TEXT NOT NULL
);
