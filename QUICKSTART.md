# Hisaab - Quick Start Guide

## 🚀 5-Minute Setup

### Fastest Way to Get Started

```bash
# 1. Clone repository
git clone https://github.com/yourusername/hisaab.git
cd hisaab

# 2. Backend (Terminal 1)
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

# 3. Frontend (Terminal 2)
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env
npm start

# 4. Open in Browser
# Admin: http://localhost:8000/admin
# App: http://localhost:3000
```

---

## 📋 Project Structure Overview

```
hisaab/
├── README.md                          # Main documentation
├── backend/                           # Django REST API
│   ├── manage.py                     # Django CLI
│   ├── requirements.txt              # Python dependencies
│   ├── .env.example                  # Environment template
│   ├── hisaab/                       # Main project settings
│   │   ├── settings.py               # Django configuration
│   │   ├── urls.py                   # API routes
│   │   ├── wsgi.py                   # WSGI application
│   │   └── celery.py                 # Celery task queue
│   └── api/                          # API applications
│       ├── users/                    # User & role management
│       ├── accounts/                 # Chart of Accounts
│       ├── invoicing/                # Invoicing & AR
│       ├── payments/                 # Bills & AP
│       ├── inventory/                # Stock management
│       ├── tax/                      # VAT, TDS, Income Tax
│       ├── reports/                  # Financial reports
│       ├── notifications/            # Email/SMS alerts
│       └── audit/                    # Audit trails
├── frontend/                          # React Web UI
│   ├── package.json                  # Node dependencies
│   ├── public/                       # Static assets
│   └── src/
│       ├── components/               # React components
│       ├── pages/                    # Page components
│       ├── redux/                    # State management
│       ├── api/                      # API client
│       └── utils/                    # Helpers (Nepali calendar, etc.)
├── mobile/                            # Android Native App
│   ├── app/                          # Kotlin code
│   └── gradle/                       # Build config
├── docs/                              # Documentation
│   ├── README.md                     # Project overview
│   ├── DATABASE_SCHEMA.md            # DB design
│   ├── API.md                        # API endpoints
│   ├── NEPALI_CALENDAR.md            # Nepali date implementation
│   ├── TAX_COMPLIANCE.md             # VAT/TDS/IT guide
│   └── DEPLOYMENT.md                 # Server setup
└── docker-compose.yml                 # Docker setup
```

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Django + DRF | REST API, Business logic |
| **Database** | PostgreSQL | Primary data store |
| **Cache** | Redis | Caching, sessions, task queue |
| **Task Queue** | Celery | Background jobs, notifications |
| **Frontend Web** | React 18+ | User interface |
| **Mobile** | Kotlin/Android | Mobile app |
| **Deployment** | Docker, nginx, Gunicorn | Production environment |
| **Monitoring** | systemd, nginx logs | System health |

---

## 👥 User Roles & Access

### 1. **Administrator (Owner)**
- ✅ Full system access
- ✅ Manage all users and permissions
- ✅ View all reports and data
- ✅ Configure fiscal years and settings
- ✅ Approve transactions

### 2. **Accountant**
- ✅ Create and manage invoices
- ✅ Record bills and payments
- ✅ Access Chart of Accounts
- ✅ View reports (assigned)
- ❌ Cannot manage users

### 3. **Accounting Staff**
- ✅ Create invoices
- ✅ Record payments
- ✅ Stock management
- ❌ Cannot modify Chart of Accounts
- ❌ Cannot access reports

### 4. **Marketing Agent (View-only)**
- ✅ View stock status
- ✅ View sales ledger
- ✅ View customer accounts
- ❌ Cannot make any changes
- ❌ Cannot delete records

---

## 💾 Database Setup

### Option 1: PostgreSQL Local (Development)

```bash
# Windows - via installer
# Linux
sudo apt-get install postgresql
sudo -u postgres createdb hisaab
sudo -u postgres createuser hisaab_user
```

### Option 2: Docker PostgreSQL

```bash
docker-compose up -d db
```

---

## 📝 Initial Setup Checklist

- [ ] Create `.env` file from `.env.example`
- [ ] Install Python dependencies
- [ ] Create PostgreSQL database
- [ ] Run Django migrations
- [ ] Create superuser account
- [ ] Install Node dependencies
- [ ] Create React .env file
- [ ] Start backend server
- [ ] Start frontend server
- [ ] Login and verify access

---

## 🔐 Key Features

### ✅ Core Accounting
- [ ] Chart of Accounts (5 types: Asset, Liability, Equity, Revenue, Expense)
- [ ] General Ledger & Journal Entries
- [ ] Double-entry bookkeeping
- [ ] Account balances & trial balance

### ✅ Invoicing (AR)
- [ ] Invoice generation with Nepali invoice number format
- [ ] Customer management
- [ ] Payment tracking
- [ ] Invoice status: draft → sent → paid
- [ ] Credit/debit notes

### ✅ Payables (AP)
- [ ] Bill recording
- [ ] Vendor management
- [ ] Payment scheduling
- [ ] TDS automatic calculation

### ✅ Inventory
- [ ] Stock tracking (FIFO, LIFO, weighted average)
- [ ] Low stock alerts
- [ ] Stock ledger history
- [ ] Item categorization

### ✅ Tax & Compliance
- [ ] VAT (13% standard rate)
- [ ] VAT return generation
- [ ] TDS withholding (commission, remuneration, etc.)
- [ ] Income tax calculation
- [ ] Tax reports

### ✅ Financial Reports
- [ ] Profit & Loss Statement
- [ ] Balance Sheet
- [ ] Cash Flow Statement
- [ ] Trial Balance
- [ ] Aging reports (AR/AP)

### ✅ Nepal-Specific
- [ ] Nepali calendar (BS) dates
- [ ] Nepali fiscal year (Sharawan 1 - Asadh 31)
- [ ] Nepali Rupee (NPR) currency
- [ ] Nepal tax compliance

### ✅ Multi-User & Security
- [ ] Role-based access control (RBAC)
- [ ] JWT authentication
- [ ] Audit trail for all transactions
- [ ] User activity logging

### ✅ Notifications
- [ ] Email alerts (invoice sent, payment due)
- [ ] SMS notifications (Twilio integration)
- [ ] In-app notifications

### ✅ Mobile Access
- [ ] Android native app (offline sync)
- [ ] Mobile-responsive web app
- [ ] Remote access for field agents

---

## 🚀 Next Steps After Setup

1. **Configure Company Settings**
   - Go to Admin → Company Settings
   - Enter: Company name, VAT number, address, phone

2. **Create Fiscal Year**
   - Navigate to Chart of Accounts → Fiscal Years
   - Create FY 2081-82 (Sharawan 1, 2081 - Asadh 31, 2082)

3. **Setup Chart of Accounts**
   - Create account types (if not pre-loaded)
   - Create main accounts (Bank, Cash, Receivable, Payable, etc.)
   - Create sub-accounts as needed

4. **Add Users**
   - Create accountant users
   - Create staff users
   - Assign appropriate roles

5. **Test with Sample Data**
   - Create a test customer
   - Generate a test invoice
   - Record a test payment
   - Verify reports

---

## 📞 Common Tasks

### Create an Invoice
1. Navigate to Invoicing → Invoices
2. Click "New Invoice"
3. Select customer
4. Add line items
5. System auto-calculates VAT
6. Save as draft
7. Send to customer

### Record Bill Payment with TDS
1. Navigate to Payments → Bills
2. Select bill
3. Click "Pay"
4. Enter amount
5. Select payment method
6. System auto-calculates TDS (if applicable)
7. Submit

### Generate VAT Report
1. Navigate to Reports → Tax Reports
2. Select "VAT Summary"
3. Choose period (monthly/quarterly)
4. View output/input VAT
5. Download PDF

### Bank Reconciliation
1. Navigate to Bank → Reconciliation
2. Upload bank statement
3. System matches transactions
4. Reconcile unmatched items
5. Mark as complete

---

## 🐛 Troubleshooting

### "PostgreSQL Connection Error"
```bash
# Check if PostgreSQL is running
systemctl status postgresql
# or
brew services list | grep postgres
```

### "Module not found" Error
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Reinstall dependencies
pip install -r requirements.txt
```

### "Port 8000 already in use"
```bash
# Use different port
python manage.py runserver 8001
```

### "Database does not exist"
```bash
# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

---

## 📚 Documentation Links

- [README.md](README.md) - Project overview
- [Database Schema](docs/DATABASE_SCHEMA.md) - DB design
- [API Documentation](docs/API.md) - Endpoint references
- [Nepali Calendar](docs/NEPALI_CALENDAR.md) - Date handling
- [Tax Compliance](docs/TAX_COMPLIANCE.md) - VAT/TDS/IT
- [Deployment](docs/DEPLOYMENT.md) - Production setup

---

## 🤝 Contributing

### Development Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes
# Test locally
# Commit with clear message
git commit -m "feat(module): describe your change"

# Push and create pull request
git push origin feature/your-feature-name
```

### Code Standards
- Python: PEP 8
- JavaScript: ES6+
- Database: PostgreSQL 13+
- Python version: 3.10+
- Node version: 18+

---

## 📄 License

Proprietary - Hisaab Accounting Software (2026)
Created by Vibe Coding Team for Hetauda businesses.

---

## 📞 Support

For issues or questions:
- GitHub Issues: [Create an issue]
- Email: support@hisaab.com
- WhatsApp: +977-XXXXXXXXX

---

**Happy Accounting! 📊**

*Last Updated: January 5, 2026*
