# Hisaab - Comprehensive Accounting Software

**Version**: 1.0  
**Date Created**: January 5, 2026  
**Target Region**: Nepal  
**Language**: Nepali Calendar & NPR Currency

---

## 📋 Overview

**Hisaab** is a comprehensive, role-based accounting software designed for B2B businesses in Nepal. It provides a complete financial management solution with support for:
- Multi-user role-based access
- Full double-entry bookkeeping
- Nepali fiscal year management (Sharawan 1 – Asadh 31)
- Nepali calendar date input/display
- VAT, GST, and Income Tax Withholding (TDS)
- Invoicing, payments, inventory, and bank reconciliation
- Mobile accessibility for remote operations

---

## 🎯 Project Goals

1. **Accessibility**: Accountants and staff can work remotely via mobile & web
2. **Compliance**: Nepal VAT, income tax, and TDS regulations built-in
3. **Scalability**: Support up to 10 concurrent users with 5-year data retention
4. **Security**: Role-based access control with audit trails
5. **User-Friendly**: Nepali language & calendar support for local adoption

---

## 👥 User Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Admin (Owner)** | Full access to all modules, ledgers, reports, user management, fiscal year settings |
| **Accountant** | Create invoices, record transactions, manage AR/AP, access assigned ledgers |
| **Accounting Staff** | Data entry, invoice generation, payment recording |
| **Marketing Agent** | View-only: Stock status, sales ledgers, no modification rights |

---

## ✨ Core Modules

### 1. **Chart of Accounts (CoA)**
- Multi-level account hierarchy
- Account types: Assets, Liabilities, Equity, Revenue, Expenses
- Sub-accounts and cost centers
- Opening balances per fiscal year

### 2. **General Ledger & Accounting Journal**
- Double-entry bookkeeping system
- Journal entries with automatic ledger posting
- Transaction history with edit/approval workflow
- Audit trail for all changes

### 3. **Accounts Receivable (AR)**
- Invoice generation (Nepali format)
- Customer management
- Invoice tracking (draft, sent, partial paid, paid)
- Payment reconciliation
- Credit/debit notes

### 4. **Accounts Payable (AP)**
- Vendor/supplier management
- Bill recording and payment scheduling
- Payment tracking and reconciliation
- Expense categorization

### 5. **Inventory Management**
- Stock tracking per item
- Quantity in hand vs. reserved
- Stock valuation (FIFO, LIFO, weighted average)
- Stock alerts and low-stock notifications
- GRN (Goods Receipt Note) and Issue notes

### 6. **Bank Reconciliation**
- Bank statement upload/import
- Automatic matching of transactions
- Uncleared checks and deposits tracking
- Reconciliation reports

### 7. **Financial Reports**
- Profit & Loss (P&L) Statement
- Balance Sheet
- Cash Flow Statement
- Trial Balance
- Aging Reports (AR/AP)
- Stock Valuation Reports

### 8. **Tax & Compliance**
- **VAT Calculation**: Apply Nepal's standard/reduced VAT rates
- **VAT Return**: Monthly/quarterly VAT report
- **Income Tax (IT)**: Employee salary tax calculations
- **Tax Withholding (TDS)**: Automatic TDS on vendor payments
- **Tax Reports**: IT, VAT, TDS summaries per fiscal year

### 9. **Fiscal Year Management**
- Support multiple fiscal years (Sharawan 1 – Asadh 31, Nepali calendar)
- Year-to-year data separation
- Opening balances carry-forward
- Year-end closing procedures

### 10. **Notifications & Alerts**
- Email alerts: Invoice sent, payment due, low stock
- SMS alerts: Critical transactions, payment reminders
- Customizable alert rules per user role

---

## 🏗️ Architecture

### Backend
- **Framework**: Django (Python) with Django REST Framework
- **Database**: PostgreSQL with spatial + JSON support
- **Authentication**: JWT tokens with 2FA support
- **Caching**: Redis for real-time data
- **Task Queue**: Celery for background jobs (PDF generation, email/SMS)

### Frontend (Web)
- **Framework**: React 18+
- **UI Library**: Material-UI or Tailwind CSS
- **State Management**: Redux Toolkit
- **Date Handling**: Nepali calendar library (jalaali-js or custom)
- **Charts**: Chart.js or Recharts for reports

### Mobile (Android Native)
- **Language**: Kotlin/Java
- **Database**: SQLite (local) + sync with server
- **UI**: Modern Android Material Design
- **Offline Support**: Work offline, sync when online
- **Biometric**: Fingerprint/face login

### Deployment
- **Initial**: GitHub (source control)
- **Staging**: Self-hosted Docker container on office PC
- **Production**: Personal domain (nginx reverse proxy + SSL)
- **Database**: PostgreSQL on same server or managed cloud DB

---

## 📊 Nepali Calendar & Date Integration

- **Nepali Fiscal Year**: Sharawan 1 to Asadh 31
- **Date Input Format**: Nepali calendar picker in UI
- **Display**: All dates shown in Nepali calendar (BS format)
- **Conversion**: Auto-conversion to Gregorian for international use
- **Example**: 1 Sharawan 2080 BS = 17 August 2023 AD

---

## 💰 Currency & Localization

- **Currency**: Nepalese Rupee (NPR) only
- **Language**: English UI with Nepali translation (Phase 2)
- **Number Format**: 1,00,000.00 (Indian style for Nepal)
- **Decimal Places**: 2 (paise)

---

## 🔒 Security & Compliance

- **Authentication**: Username/password + optional 2FA
- **Authorization**: Role-based access control (RBAC)
- **Audit Trail**: All transactions logged with user, timestamp, IP
- **Data Encryption**: HTTPS in transit, encrypted fields at rest
- **Backup**: Daily automated backups with 5-year retention
- **Compliance**: VAT/GST, Income Tax, TDS, NRB guidelines

---

## 📱 Tech Stack Summary

| Component | Technology |
|-----------|-----------|
| Backend | Django + Django REST Framework (Python) |
| Frontend (Web) | React 18+ |
| Mobile (Android) | Kotlin Native |
| Database | PostgreSQL |
| Caching | Redis |
| Background Jobs | Celery |
| API Documentation | OpenAPI/Swagger |
| Version Control | GitHub |
| Deployment | Docker + nginx |
| Notifications | Email (SMTP), SMS (Twilio/local SMS gateway) |

---

## 🚀 Development Phases

### Phase 1: MVP (Weeks 1-4)
- [ ] Project setup & database schema
- [ ] User authentication & role management
- [ ] Chart of Accounts & General Ledger
- [ ] Basic invoicing (AR)
- [ ] Nepali calendar integration

### Phase 2: Core Accounting (Weeks 5-8)
- [ ] AP module (bills & payments)
- [ ] Inventory tracking
- [ ] Bank reconciliation
- [ ] VAT & tax calculations
- [ ] Basic financial reports

### Phase 3: Advanced Features (Weeks 9-12)
- [ ] Email/SMS notifications
- [ ] Multi-year fiscal management
- [ ] TDS & income tax reports
- [ ] Advanced inventory reports
- [ ] Approval workflows

### Phase 4: Mobile & Sync (Weeks 13-16)
- [ ] React web UI polish
- [ ] Android native app development
- [ ] Offline sync mechanism
- [ ] Mobile authentication

### Phase 5: Testing & Deployment (Weeks 17-20)
- [ ] Unit & integration tests
- [ ] Performance optimization
- [ ] Security audit
- [ ] CI/CD pipeline
- [ ] Documentation
- [ ] Deployment to production

---

## 📦 Project Structure

```
hisaab/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── hisaab/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── api/
│   │   ├── accounts/           # Chart of Accounts, Ledger
│   │   ├── invoicing/          # AR, invoices
│   │   ├── payments/           # AP, bills, payments
│   │   ├── inventory/          # Stock tracking
│   │   ├── tax/                # VAT, TDS, IT
│   │   ├── reports/            # Financial reports
│   │   ├── users/              # Auth, roles, permissions
│   │   ├── notifications/      # Email, SMS
│   │   └── audit/              # Audit trails
│   └── tests/
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   ├── api/
│   │   ├── utils/              # Nepali calendar utils
│   │   └── App.jsx
│   └── public/
├── mobile/
│   ├── app/                    # Android Kotlin code
│   ├── gradle/
│   └── AndroidManifest.xml
├── docs/
│   ├── API.md
│   ├── DATABASE.md
│   ├── NEPALI_CALENDAR.md
│   ├── TAX_COMPLIANCE.md
│   └── DEPLOYMENT.md
├── docker-compose.yml
└── .github/workflows/          # CI/CD pipelines
```

---

## 🔗 External Integrations (Phase 2+)

### Future Integrations (Not in MVP)
- Nepalese Bank APIs (NIC, Nepal SBI, Rastriya Banijya Bank)
- Payment Gateways (Khalti, eSewa, IME Pay)
- SMS Gateway (Sparrow, Chalkboard, etc.)
- Tax Authority APIs (if available)

---

## 📝 Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 13+
- Redis (optional, for caching)
- Docker & Docker Compose

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Android Setup
```bash
cd mobile
./gradlew build
./gradlew installDebug
```

---

## 🤝 Contributing

- Follow PEP 8 for Python code
- Follow ES6+ standards for JavaScript
- Write unit tests for all features
- Create feature branches: `feature/module-name`
- Commit messages: `feat(module): description`

---

## 📞 Support & Documentation

Detailed module documentation available in `/docs/`:
- API documentation & endpoints
- Database schema & relationships
- Nepali calendar implementation guide
- Tax compliance rules for Nepal
- Deployment & server setup guide

---

## 📄 License

Proprietary - Hisaab Accounting Software (2026)

---

## 👤 Project Lead

Created for businesses in Hetauda & Nepal by the Vibe Coding team.

**Last Updated**: January 5, 2026
