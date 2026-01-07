# Hisaab Database Schema

**Database**: PostgreSQL 13+

---

## Core Tables

### 1. **Users & Authentication**

#### `users`
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_staff BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);
```

#### `user_roles`
```sql
CREATE TABLE user_roles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'admin', 'accountant', 'staff', 'viewer'
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INTEGER REFERENCES users(id),
    UNIQUE(user_id, role)
);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    record_id INTEGER,
    record_type VARCHAR(100),
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 2. **Fiscal Year & Company Setup**

#### `fiscal_years`
```sql
CREATE TABLE fiscal_years (
    id SERIAL PRIMARY KEY,
    start_nepali_date VARCHAR(10) NOT NULL, -- "YYYY-MM-DD in Nepali"
    end_nepali_date VARCHAR(10) NOT NULL,
    start_gregorian DATE NOT NULL,
    end_gregorian DATE NOT NULL,
    fiscal_year_code VARCHAR(20) UNIQUE NOT NULL, -- "2080-81"
    status VARCHAR(20) DEFAULT 'open', -- 'open', 'closed', 'archived'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    closed_by INTEGER REFERENCES users(id),
    closed_at TIMESTAMP
);
```

#### `company_settings`
```sql
CREATE TABLE company_settings (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    company_reg_number VARCHAR(100),
    vat_number VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    currency VARCHAR(3) DEFAULT 'NPR',
    fiscal_year_start_month INTEGER DEFAULT 5, -- Sharawan (Month 5)
    default_vat_rate DECIMAL(5,2) DEFAULT 13.00,
    logo_url TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3. **Chart of Accounts**

#### `account_types`
```sql
CREATE TABLE account_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL, -- 'Asset', 'Liability', 'Equity', 'Revenue', 'Expense'
    description TEXT,
    debit_positive BOOLEAN, -- TRUE for Asset/Expense, FALSE for Liability/Revenue
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `accounts`
```sql
CREATE TABLE accounts (
    id SERIAL PRIMARY KEY,
    account_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., "1001", "2001"
    account_name VARCHAR(255) NOT NULL,
    account_type_id INTEGER REFERENCES account_types(id),
    parent_account_id INTEGER REFERENCES accounts(id),
    description TEXT,
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    opening_balance DECIMAL(15,2) DEFAULT 0,
    opening_balance_type VARCHAR(10), -- 'debit' or 'credit'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_number, fiscal_year_id)
);
```

#### `account_balances` (Cache table for performance)
```sql
CREATE TABLE account_balances (
    id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(id),
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    balance DECIMAL(15,2) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id, fiscal_year_id)
);
```

---

### 4. **Journal & Transactions**

#### `journal_entries`
```sql
CREATE TABLE journal_entries (
    id SERIAL PRIMARY KEY,
    entry_number VARCHAR(50) UNIQUE NOT NULL, -- JE-0001
    fiscal_year_id INTEGER REFERENCES fiscal_years(id) NOT NULL,
    entry_date DATE NOT NULL,
    entry_date_nepali VARCHAR(10), -- "YYYY-MM-DD in Nepali"
    description TEXT,
    reference_type VARCHAR(50), -- 'invoice', 'bill', 'manual', 'bank_stmt'
    reference_id INTEGER,
    status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'posted', 'reversed'
    total_debit DECIMAL(15,2),
    total_credit DECIMAL(15,2),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    posted_by INTEGER REFERENCES users(id),
    posted_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `journal_entry_lines`
```sql
CREATE TABLE journal_entry_lines (
    id SERIAL PRIMARY KEY,
    journal_entry_id INTEGER REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id INTEGER REFERENCES accounts(id),
    debit_amount DECIMAL(15,2) DEFAULT 0,
    credit_amount DECIMAL(15,2) DEFAULT 0,
    description TEXT,
    line_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 5. **Accounts Receivable (AR) - Invoicing**

#### `customers`
```sql
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    vat_number VARCHAR(50),
    credit_limit DECIMAL(15,2) DEFAULT 0,
    credit_days INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `invoices`
```sql
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- INV-001, INV-002
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    customer_id INTEGER REFERENCES customers(id),
    invoice_date DATE NOT NULL,
    invoice_date_nepali VARCHAR(10),
    due_date DATE,
    due_date_nepali VARCHAR(10),
    subtotal DECIMAL(15,2) DEFAULT 0,
    vat_amount DECIMAL(15,2) DEFAULT 0,
    vat_rate DECIMAL(5,2) DEFAULT 13.00,
    total_amount DECIMAL(15,2) DEFAULT 0,
    paid_amount DECIMAL(15,2) DEFAULT 0,
    status VARCHAR(30) DEFAULT 'draft', -- 'draft', 'sent', 'partial_paid', 'paid', 'cancelled'
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `invoice_lines`
```sql
CREATE TABLE invoice_lines (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
    item_id INTEGER REFERENCES inventory_items(id),
    description VARCHAR(255),
    quantity DECIMAL(12,2),
    unit_price DECIMAL(15,2),
    line_total DECIMAL(15,2),
    line_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `invoice_payments`
```sql
CREATE TABLE invoice_payments (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER REFERENCES invoices(id),
    payment_date DATE NOT NULL,
    payment_date_nepali VARCHAR(10),
    amount DECIMAL(15,2),
    payment_method VARCHAR(50), -- 'cash', 'cheque', 'bank_transfer', 'card'
    reference_number VARCHAR(100),
    notes TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `credit_debit_notes`
```sql
CREATE TABLE credit_debit_notes (
    id SERIAL PRIMARY KEY,
    note_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(10) NOT NULL, -- 'credit' or 'debit'
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    invoice_id INTEGER REFERENCES invoices(id),
    customer_id INTEGER REFERENCES customers(id),
    note_date DATE NOT NULL,
    note_date_nepali VARCHAR(10),
    amount DECIMAL(15,2),
    reason VARCHAR(255),
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 6. **Accounts Payable (AP) - Bills & Vendors**

#### `vendors`
```sql
CREATE TABLE vendors (
    id SERIAL PRIMARY KEY,
    vendor_id VARCHAR(50) UNIQUE NOT NULL,
    vendor_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    vat_number VARCHAR(50),
    terms VARCHAR(50), -- "Net 30", "2/10 Net 30", etc.
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `bills`
```sql
CREATE TABLE bills (
    id SERIAL PRIMARY KEY,
    bill_number VARCHAR(50) UNIQUE NOT NULL,
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    vendor_id INTEGER REFERENCES vendors(id),
    bill_date DATE NOT NULL,
    bill_date_nepali VARCHAR(10),
    due_date DATE,
    due_date_nepali VARCHAR(10),
    bill_amount DECIMAL(15,2),
    vat_amount DECIMAL(15,2),
    vat_rate DECIMAL(5,2) DEFAULT 13.00,
    total_amount DECIMAL(15,2),
    paid_amount DECIMAL(15,2) DEFAULT 0,
    status VARCHAR(30) DEFAULT 'received', -- 'received', 'verified', 'partial_paid', 'paid', 'cancelled'
    vendor_reference VARCHAR(100),
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `bill_lines`
```sql
CREATE TABLE bill_lines (
    id SERIAL PRIMARY KEY,
    bill_id INTEGER REFERENCES bills(id) ON DELETE CASCADE,
    description VARCHAR(255),
    quantity DECIMAL(12,2),
    unit_price DECIMAL(15,2),
    line_total DECIMAL(15,2),
    expense_account_id INTEGER REFERENCES accounts(id),
    line_number INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `bill_payments`
```sql
CREATE TABLE bill_payments (
    id SERIAL PRIMARY KEY,
    bill_id INTEGER REFERENCES bills(id),
    payment_date DATE NOT NULL,
    payment_date_nepali VARCHAR(10),
    amount DECIMAL(15,2),
    payment_method VARCHAR(50), -- 'cash', 'cheque', 'bank_transfer'
    reference_number VARCHAR(100),
    tds_amount DECIMAL(15,2) DEFAULT 0,
    tds_rate DECIMAL(5,2),
    notes TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 7. **Inventory Management**

#### `inventory_items`
```sql
CREATE TABLE inventory_items (
    id SERIAL PRIMARY KEY,
    item_code VARCHAR(50) UNIQUE NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    unit_of_measure VARCHAR(20), -- 'pcs', 'kg', 'ltr', 'box'
    unit_price DECIMAL(15,2),
    reorder_level INTEGER DEFAULT 0,
    reorder_quantity INTEGER DEFAULT 0,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `stock_ledger`
```sql
CREATE TABLE stock_ledger (
    id SERIAL PRIMARY KEY,
    item_id INTEGER REFERENCES inventory_items(id),
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    reference_type VARCHAR(50), -- 'invoice', 'bill', 'adjustment', 'opening'
    reference_id INTEGER,
    transaction_date DATE NOT NULL,
    transaction_date_nepali VARCHAR(10),
    quantity_in DECIMAL(12,2) DEFAULT 0,
    quantity_out DECIMAL(12,2) DEFAULT 0,
    unit_price DECIMAL(15,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id)
);
```

#### `stock_balance`
```sql
CREATE TABLE stock_balance (
    id SERIAL PRIMARY KEY,
    item_id INTEGER REFERENCES inventory_items(id),
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    quantity_on_hand DECIMAL(12,2) DEFAULT 0,
    quantity_reserved DECIMAL(12,2) DEFAULT 0,
    valuation_method VARCHAR(20), -- 'FIFO', 'LIFO', 'Weighted Average'
    stock_value DECIMAL(15,2) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(item_id, fiscal_year_id)
);
```

---

### 8. **Bank & Reconciliation**

#### `bank_accounts`
```sql
CREATE TABLE bank_accounts (
    id SERIAL PRIMARY KEY,
    account_number VARCHAR(50) UNIQUE NOT NULL,
    bank_name VARCHAR(255),
    branch VARCHAR(100),
    account_type VARCHAR(50), -- 'savings', 'current', 'foreign'
    opening_balance DECIMAL(15,2) DEFAULT 0,
    opening_date DATE,
    opening_date_nepali VARCHAR(10),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `bank_transactions`
```sql
CREATE TABLE bank_transactions (
    id SERIAL PRIMARY KEY,
    bank_account_id INTEGER REFERENCES bank_accounts(id),
    transaction_date DATE NOT NULL,
    transaction_date_nepali VARCHAR(10),
    description VARCHAR(255),
    deposit_amount DECIMAL(15,2) DEFAULT 0,
    withdrawal_amount DECIMAL(15,2) DEFAULT 0,
    bank_reference VARCHAR(100),
    status VARCHAR(30) DEFAULT 'pending', -- 'pending', 'reconciled', 'reversed'
    reference_type VARCHAR(50), -- 'invoice', 'bill', 'transfer', 'bank_fee'
    reference_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `bank_reconciliation`
```sql
CREATE TABLE bank_reconciliation (
    id SERIAL PRIMARY KEY,
    bank_account_id INTEGER REFERENCES bank_accounts(id),
    statement_month DATE NOT NULL,
    statement_month_nepali VARCHAR(10),
    statement_balance DECIMAL(15,2),
    book_balance DECIMAL(15,2),
    differences DECIMAL(15,2),
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    reconciled_by INTEGER REFERENCES users(id),
    reconciled_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 9. **Taxes & Compliance**

#### `vat_transactions`
```sql
CREATE TABLE vat_transactions (
    id SERIAL PRIMARY KEY,
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    transaction_date DATE NOT NULL,
    transaction_date_nepali VARCHAR(10),
    invoice_id INTEGER REFERENCES invoices(id),
    bill_id INTEGER REFERENCES bills(id),
    transaction_type VARCHAR(20), -- 'sale' or 'purchase'
    vat_rate DECIMAL(5,2),
    taxable_amount DECIMAL(15,2),
    vat_amount DECIMAL(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `tds_transactions`
```sql
CREATE TABLE tds_transactions (
    id SERIAL PRIMARY KEY,
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    payment_id INTEGER REFERENCES bill_payments(id),
    vendor_id INTEGER REFERENCES vendors(id),
    tds_date DATE NOT NULL,
    tds_date_nepali VARCHAR(10),
    payment_amount DECIMAL(15,2),
    tds_rate DECIMAL(5,2),
    tds_amount DECIMAL(15,2),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `tax_reports`
```sql
CREATE TABLE tax_reports (
    id SERIAL PRIMARY KEY,
    fiscal_year_id INTEGER REFERENCES fiscal_years(id),
    report_type VARCHAR(50), -- 'vat', 'income_tax', 'tds', 'all'
    report_period VARCHAR(20), -- 'monthly', 'quarterly', 'annual'
    period_start DATE,
    period_end DATE,
    total_sales DECIMAL(15,2),
    total_vat_collected DECIMAL(15,2),
    total_purchases DECIMAL(15,2),
    total_vat_paid DECIMAL(15,2),
    net_vat DECIMAL(15,2),
    total_tds DECIMAL(15,2),
    taxable_income DECIMAL(15,2),
    generated_by INTEGER REFERENCES users(id),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_path VARCHAR(255),
    status VARCHAR(20) DEFAULT 'draft' -- 'draft', 'submitted', 'approved'
);
```

---

### 10. **Notifications & Settings**

#### `notifications`
```sql
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50), -- 'invoice_due', 'low_stock', 'bill_reminder', 'payment'
    subject VARCHAR(255),
    message TEXT,
    related_entity_type VARCHAR(50),
    related_entity_id INTEGER,
    channel VARCHAR(20), -- 'email', 'sms', 'in_app'
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'sent', 'failed'
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `notification_settings`
```sql
CREATE TABLE notification_settings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50),
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT FALSE,
    in_app_enabled BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Indexes for Performance

```sql
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_journal_entries_fiscal_year ON journal_entries(fiscal_year_id);
CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX idx_accounts_account_number ON accounts(account_number);
CREATE INDEX idx_invoices_customer_id ON invoices(customer_id);
CREATE INDEX idx_invoices_fiscal_year ON invoices(fiscal_year_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_invoice_date ON invoices(invoice_date);
CREATE INDEX idx_bills_vendor_id ON bills(vendor_id);
CREATE INDEX idx_bills_fiscal_year ON bills(fiscal_year_id);
CREATE INDEX idx_bills_status ON bills(status);
CREATE INDEX idx_stock_ledger_item_id ON stock_ledger(item_id);
CREATE INDEX idx_stock_ledger_fiscal_year ON stock_ledger(fiscal_year_id);
CREATE INDEX idx_bank_transactions_bank_account ON bank_transactions(bank_account_id);
CREATE INDEX idx_vat_transactions_fiscal_year ON vat_transactions(fiscal_year_id);
CREATE INDEX idx_tds_transactions_fiscal_year ON tds_transactions(fiscal_year_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

---

## Data Integrity Constraints

- All currency fields: `DECIMAL(15,2)`
- All quantities: `DECIMAL(12,2)`
- Debit/Credit balance check: Total debits must equal total credits in each journal entry
- Fiscal year integrity: No transactions outside fiscal year date range
- Stock integrity: Quantity on hand cannot be negative

