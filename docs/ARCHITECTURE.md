# Hisaab System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                                 │
├──────────────────────────────┬──────────────────────────────────────┤
│     Web Browser (React)      │      Mobile (Android Native)         │
│  - Dashboard                 │  - Invoice creation (offline)        │
│  - Invoicing                 │  - Stock view                        │
│  - Reporting                 │  - Payment recording                 │
│  - Settings                  │  - Sync mechanism                    │
└──────────────────┬───────────┴──────────────────────┬───────────────┘
                   │                                  │
                   │         HTTPS                    │
                   └──────────────┬───────────────────┘
                                  │
        ┌─────────────────────────▼──────────────────────────┐
        │        API GATEWAY LAYER (nginx)                   │
        │  - Load balancing                                  │
        │  - SSL/TLS termination                             │
        │  - Request routing                                 │
        └────────────┬────────────────────────────────────────┘
                     │
        ┌────────────▼────────────────────────────────────────┐
        │      APPLICATION LAYER (Django + DRF)              │
        │  ┌──────────────────────────────────────────────┐  │
        │  │            REST API Endpoints                │  │
        │  │  /api/auth/*     - Authentication            │  │
        │  │  /api/users/*    - User management           │  │
        │  │  /api/accounts/* - Chart of Accounts         │  │
        │  │  /api/invoicing/* - Invoicing (AR)           │  │
        │  │  /api/payments/* - Bills & Payments (AP)     │  │
        │  │  /api/inventory/* - Stock management         │  │
        │  │  /api/tax/*     - VAT, TDS, IT              │  │
        │  │  /api/reports/* - Financial reports          │  │
        │  │  /api/notifications/* - Alerts              │  │
        │  │  /api/audit/*   - Audit trails              │  │
        │  └──────────────────────────────────────────────┘  │
        │                                                     │
        │  ┌──────────────────────────────────────────────┐  │
        │  │     Business Logic Layer                     │  │
        │  │  - Journal entry posting                     │  │
        │  │  - VAT/TDS calculation                       │  │
        │  │  - Report generation                         │  │
        │  │  - Payment reconciliation                    │  │
        │  │  - Stock valuation                           │  │
        │  └──────────────────────────────────────────────┘  │
        │                                                     │
        │  ┌──────────────────────────────────────────────┐  │
        │  │     Task Queue (Celery + Redis)              │  │
        │  │  - Email sending                             │  │
        │  │  - SMS notifications                         │  │
        │  │  - PDF generation                            │  │
        │  │  - Report scheduling                         │  │
        │  │  - Data backup                               │  │
        │  └──────────────────────────────────────────────┘  │
        └────────────┬────────────────────────────────────────┘
                     │
        ┌────────────▼────────────────────────────────────────┐
        │     DATA LAYER                                      │
        ├──────────────────────────┬──────────────────────────┤
        │   PostgreSQL             │   Redis                  │
        │   (Primary Data Store)   │   (Cache & Sessions)     │
        │  - Users                 │  - Session store         │
        │  - Accounts              │  - Query cache           │
        │  - Transactions          │  - Task queue            │
        │  - Reports               │  - Notifications         │
        │  - Audit logs            │  - Real-time data        │
        └──────────────────────────┴──────────────────────────┘
```

---

## 📊 Module Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 HISAAB ACCOUNTING SYSTEM                    │
├──────────────┬──────────────┬──────────────┬────────────────┤
│              │              │              │                │
│   CORE       │   AR/AP      │   INVENTORY  │   FINANCIAL    │
│   ACCOUNTING │   MODULES    │   MANAGEMENT │   MANAGEMENT   │
│              │              │              │                │
├──────────────┼──────────────┼──────────────┼────────────────┤
│              │              │              │                │
│ • Chart of   │ • Customers  │ • Items      │ • P&L Stmt     │
│   Accounts   │ • Invoices   │ • Stock      │ • Balance      │
│ • Journal    │ • Payments   │   Ledger     │   Sheet        │
│   Entry      │ • Vendors    │ • Valuation  │ • Cash Flow    │
│ • GL Report  │ • Bills      │   (FIFO,     │ • Trial        │
│ • Account    │ • Receivable │   LIFO, WAC) │   Balance      │
│   Balance    │ • Payable    │ • Adjustments│ • AR/AP Aging  │
│              │              │              │ • Stock Value  │
│              │              │              │                │
└──────────────┼──────────────┼──────────────┼────────────────┘
               │              │              │
               │    TAX MODULE                │
               │  ┌─────────────────────┐    │
               │  │ • VAT (13% Nepal)   │    │
               │  │ • TDS Withholding   │    │
               │  │ • Income Tax        │    │
               │  │ • Tax Reports       │    │
               │  │ • Compliance Check  │    │
               │  └─────────────────────┘    │
               │              │              │
               └──────────────┼───────────────┘
                              │
        ┌─────────────────────┼──────────────────────┐
        │                     │                      │
   ┌────▼────────┐    ┌──────▼──────┐    ┌─────────▼──┐
   │ SUPPORT     │    │ INTEGRATION │    │ SECURITY   │
   │ MODULES     │    │ MODULES     │    │ & ACCESS   │
   ├─────────────┤    ├─────────────┤    ├────────────┤
   │ • Users     │    │ • Email     │    │ • Auth     │
   │ • Roles     │    │ • SMS       │    │ • RBAC     │
   │ • Audit     │    │ • PDF       │    │ • Audit    │
   │ • Settings  │    │ • Backup    │    │ • Logs     │
   │ • Fiscal Yr │    │ • Sync      │    │            │
   └─────────────┘    └─────────────┘    └────────────┘
```

---

## 🔄 Data Flow: Invoice Creation to Report

```
┌───────────────────────────────────────────────────────────────┐
│                    USER CREATES INVOICE                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │ 1. Customer Lookup         │
        │    └─ Query: customers tbl │
        └────────────────┬───────────┘
                         │
                         ▼
        ┌────────────────────────────────┐
        │ 2. Line Items Entry            │
        │    └─ Query: inventory tbl     │
        └────────────────┬───────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 3. VAT Calculation                 │
        │    └─ Subtotal × 13% = VAT        │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 4. Invoice Creation                │
        │    └─ INSERT: invoices table       │
        │    └─ INSERT: invoice_lines table  │
        │    └─ INSERT: vat_transactions     │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 5. Journal Entries Auto-Created    │
        │    DR: A/R account                 │
        │    CR: Sales account               │
        │    DR: Input VAT                   │
        │    CR: Output VAT                  │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 6. Stock Deduction                 │
        │    └─ UPDATE: stock_balance table  │
        │    └─ INSERT: stock_ledger table   │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 7. Account Balances Updated        │
        │    └─ UPDATE: account_balances     │
        │    └─ Recalculate GL balances      │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 8. Notifications Sent              │
        │    └─ Celery task: send_email      │
        │    └─ Celery task: send_sms        │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 9. PDF Generated                   │
        │    └─ Celery task: generate_pdf    │
        │    └─ Store in media storage       │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ 10. Audit Log Created              │
        │    └─ INSERT: audit_logs table     │
        │    └─ User: accountant             │
        │    └─ Action: create               │
        │    └─ New values: invoice data     │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │ INVOICE READY FOR SENDING          │
        │ ✓ Data persisted                   │
        │ ✓ Journal entries created          │
        │ ✓ Stock updated                    │
        │ ✓ Notifications queued             │
        │ ✓ PDF generated                    │
        │ ✓ Audit logged                     │
        └────────────────────────────────────┘
```

---

## 📊 Database Relationships

```
                    USERS
                      │
                      ├─────────────────┐
                      │                 │
                 USER_ROLES        PERMISSIONS
                      │                 │
                      └────────────┬────┘
                                   │
                        FISCAL_YEAR┤
                          │        │
                    CHART_OF        │
                    ACCOUNTS        │
                          │        │
                    JOURNAL_ENTRY   │
                      │    │    │   │
        ┌─────────────┘    │    └───┼─────────────┐
        │                  │        │             │
   INVOICE         BILL    │      VENDOR    CUSTOMERS
        │           │      │        │             │
   INVOICE_   BILL_  │      │        │         PAYMENTS
   LINES       LINES │      │        │             │
        │           │ ┌────┴────┐   │        AGED
        │           │ │JOURNAL_  │   │      ACCOUNTS
        │           │ │ENTRY_    │   │
        │           │ │LINES     │   │
        │           │ └────┬────┘   │
        │           │      │        │
   INVENTORY    STOCK_   VAT_    TDS_
     ITEMS      LEDGER TRANSACTIONS TRANSACTIONS
        │           │      │        │
    STOCK_      GENERAL_   │        │
    BALANCE     LEDGER_    │        │
               BALANCES    │        │
                     │     │        │
                ACCOUNT_   │        │
                BALANCE    │    TAX_REPORTS
                           │
                         TAX_
                       CONFIG
```

---

## 🔐 Authentication & Authorization Flow

```
┌────────────────────────────────────────────┐
│     USER SENDS LOGIN REQUEST               │
│  POST /api/auth/token/                     │
│  {username, password}                      │
└────────────────────┬───────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │ 1. Validate Credentials    │
        │    └─ Query: users table   │
        │    └─ Check password hash  │
        └────────────────┬───────────┘
                         │
        ┌────────────────▼───────────┐
        │ 2. Check User Status       │
        │    └─ is_active = TRUE?    │
        └────────────────┬───────────┘
                         │
        ┌────────────────▼────────────┐
        │ 3. Generate JWT Token       │
        │    └─ Access token (24h)    │
        │    └─ Refresh token (7d)    │
        └────────────────┬────────────┘
                         │
        ┌────────────────▼────────────┐
        │ 4. Return Tokens to Client  │
        │    {access, refresh}        │
        │ 200 OK                      │
        └────────────────┬────────────┘
                         │
        ┌────────────────▼────────────────────┐
        │ 5. Client Stores Token              │
        │    └─ localStorage (access)         │
        │    └─ httpOnly cookie (refresh)     │
        └────────────────┬────────────────────┘
                         │
        ┌────────────────▼────────────────────┐
        │ 6. Client Makes Authenticated Req   │
        │    GET /api/invoicing/invoices/     │
        │    Header: Authorization: Bearer... │
        └────────────────┬────────────────────┘
                         │
        ┌────────────────▼──────────────────────┐
        │ 7. Server Validates Token             │
        │    └─ Check signature                 │
        │    └─ Check expiration                │
        │    └─ Check user exists               │
        └────────────────┬──────────────────────┘
                         │
        ┌────────────────▼──────────────────────┐
        │ 8. Check User Permissions             │
        │    └─ Query: user_roles table         │
        │    └─ Query: user_permissions table   │
        │    └─ View invoices? YES/NO           │
        └────────────────┬──────────────────────┘
                         │
        ┌────────────────▼──────────────────────┐
        │ 9. Execute Request                    │
        │    └─ Apply role-based filters        │
        │    └─ Return user's data only         │
        │    └─ 200 OK with data                │
        └────────────────┬──────────────────────┘
                         │
        ┌────────────────▼──────────────────────┐
        │ 10. Log Action                        │
        │    └─ INSERT: audit_logs table        │
        │    └─ User, action, timestamp         │
        └──────────────────────────────────────┘
```

---

## 🚀 Request Processing Pipeline

```
CLIENT REQUEST
    │
    ▼
┌─────────────────────────────┐
│ 1. HTTP Request Received    │
│    (nginx layer)            │
└────────────┬────────────────┘
             │
    ┌────────▼──────────┐
    │ 2. DNS Resolution │
    │    (if applicable)│
    └────────┬──────────┘
             │
    ┌────────▼──────────────────┐
    │ 3. SSL/TLS Handshake      │
    │    (HTTPS termination)    │
    └────────┬──────────────────┘
             │
    ┌────────▼──────────────────┐
    │ 4. nginx Load Balancing   │
    │    (route to backend)     │
    └────────┬──────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 5. Django receives request    │
    │    (WSGI application)         │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 6. Middleware Processing      │
    │    - CORS check               │
    │    - Auth check               │
    │    - Logging                  │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 7. URL Router                 │
    │    (Match endpoint pattern)   │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 8. View/Serializer            │
    │    - Permission check         │
    │    - Query database           │
    │    - Business logic           │
    │    - Serialize response       │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 9. Cache Check/Update         │
    │    (Redis layer)              │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 10. Response Serialization    │
    │    (JSON encoding)            │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 11. Audit Logging             │
    │    (Log request)              │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 12. Response Sent to nginx    │
    │    (JSON response)            │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 13. Response Compression      │
    │    (gzip by nginx)            │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 14. Security Headers Added    │
    │    (HSTS, CSP, X-Frame-Opts)  │
    └────────┬──────────────────────┘
             │
    ┌────────▼──────────────────────┐
    │ 15. Response to Client        │
    │    (HTTPS response)           │
    └──────────────────────────────┘
```

---

## 🌍 Geographic Distribution (Future)

```
┌─────────────────────────────────────────────┐
│           HETAUDA HEADQUARTERS              │
│         (Primary Database Server)           │
│                                             │
│  ┌────────────────────────────────────┐   │
│  │ Ubuntu 20.04 Server                │   │
│  │ - PostgreSQL 13 (Primary)          │   │
│  │ - Django Apps (Gunicorn)           │   │
│  │ - Redis                            │   │
│  │ - nginx (Reverse Proxy)            │   │
│  └────────────────────────────────────┘   │
│                                             │
└─────────────────────────────────────────────┘
          │                    │
          │ Database           │ HTTPS
          │ Replication        │ APIs
          │                    │
    ┌─────▼──────────────┐    │
    │ Kathmandu Backup   │    │
    │ Database           │    │
    │ (Read Replica)     │    │
    └────────────────────┘    │
                              │
                    ┌─────────▼──────────┐
                    │ Customer Locations │
                    │ (Web + Mobile)     │
                    │ - Hetauda City     │
                    │ - Surrounding      │
                    │   Districts        │
                    └────────────────────┘
```

---

## 📱 Mobile Sync Architecture

```
┌──────────────────────────────────────────┐
│         ANDROID MOBILE APP               │
│                                          │
│  ┌────────────────────────────────┐     │
│  │ SQLite Local Database          │     │
│  │ - Offline cache                │     │
│  │ - Unsynced transactions queue  │     │
│  └────────────────────────────────┘     │
│                                          │
│  ┌────────────────────────────────┐     │
│  │ Sync Manager                   │     │
│  │ - Queue transactions           │     │
│  │ - Check internet connectivity  │     │
│  │ - Upload pending transactions  │     │
│  │ - Download updates             │     │
│  │ - Conflict resolution          │     │
│  └────────────────────────────────┘     │
└──────────────────────────────────────────┘
            │
            │ WiFi/Mobile
            │ Internet
            │
    ┌───────▼────────────────────┐
    │   BACKEND SERVER           │
    │   (Django REST API)        │
    │                            │
    │  Sync Endpoints:           │
    │  - /api/mobile/sync/       │
    │  - /api/mobile/pull/       │
    │  - /api/mobile/push/       │
    └────────────────────────────┘
            │
            │ Database
            │
    ┌───────▼──────────────────┐
    │  PostgreSQL              │
    │  (Authoritative Source)  │
    └──────────────────────────┘
```

---

## 🔄 Fiscal Year Boundary Processing

```
┌────────────────────────────────────────┐
│  END OF FISCAL YEAR (Ashadh 31)        │
│  July 16, 2025 (Gregorian)             │
└────────────────────┬───────────────────┘
                     │
        ┌────────────▼─────────────┐
        │ 1. Close All Journals    │
        │    └─ No new entries     │
        └────────────┬─────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ 2. Generate Year-End Reports  │
        │    └─ P&L, Balance Sheet      │
        │    └─ Cash Flow               │
        │    └─ Trial Balance           │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ 3. Calculate Taxes            │
        │    └─ Income tax              │
        │    └─ VAT summary             │
        │    └─ TDS deduction           │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ 4. Create Closing Entries     │
        │    └─ Transfer P&L to Equity  │
        │    └─ Create retained earnings│
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ 5. Archive FY Data            │
        │    └─ Backup all data         │
        │    └─ Mark FY as closed       │
        │    └─ Prevent edits           │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ 6. Create New Fiscal Year     │
        │    └─ FY 2082-83 created      │
        │    └─ Opening balances set    │
        │    └─ Transactions allowed    │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │ NEW FISCAL YEAR READY         │
        │ ✓ Previous year closed        │
        │ ✓ Archive preserved           │
        │ ✓ New year configured         │
        │ ✓ Ready for accounting        │
        └───────────────────────────────┘
```

---

## 🎯 Key Architecture Decisions

1. **Monolithic Backend with Microservices-Ready Structure**
   - Single Django app for simplicity
   - Modular API apps for easy extraction later
   - Clear separation of concerns

2. **PostgreSQL as Primary Data Store**
   - ACID compliance for financial data
   - JSON fields for flexibility
   - Strong transaction support

3. **Redis for Caching & Tasks**
   - Session management
   - Query result caching
   - Celery task queue

4. **Separate Web & Mobile Apps**
   - React for web (rich UI)
   - Native Android (offline capability)
   - Web API serves both

5. **Role-Based Access Control**
   - Fine-grained permissions
   - Audit trail for compliance
   - User activity logging

6. **Nepal-First Design**
   - Nepali calendar native
   - VAT/TDS built-in
   - NPR currency

---

**Architecture Version**: 1.0  
**Last Updated**: January 5, 2026  
**Created for**: Hisaab Accounting Software
