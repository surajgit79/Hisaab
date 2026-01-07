# Hisaab API Documentation

## Authentication

All API endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Obtain Token

**POST** `/api/auth/token/`

Request:
```json
{
  "username": "accountant@example.com",
  "password": "your_password"
}
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Refresh Token

**POST** `/api/auth/token/refresh/`

Request:
```json
{
  "refresh": "your_refresh_token"
}
```

---

## User Management Endpoints

### List Users (Admin Only)
**GET** `/api/users/list/`

### Get Current User
**GET** `/api/users/me/`

### Create User (Admin Only)
**POST** `/api/users/create/`

Request:
```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "secure_password",
  "role": "accountant",
  "first_name": "John",
  "last_name": "Doe"
}
```

### Update User
**PATCH** `/api/users/{id}/`

### Assign Role (Admin Only)
**POST** `/api/users/{id}/assign-role/`

Request:
```json
{
  "role": "accountant"
}
```

---

## Chart of Accounts Endpoints

### Fiscal Years

**GET** `/api/accounts/fiscal-years/`
List all fiscal years

**POST** `/api/accounts/fiscal-years/`
Create new fiscal year

**PATCH** `/api/accounts/fiscal-years/{id}/`
Update fiscal year

**POST** `/api/accounts/fiscal-years/{id}/close/`
Close fiscal year

### Accounts

**GET** `/api/accounts/`
List all accounts (filterable by type, fiscal_year)

**POST** `/api/accounts/`
Create account (Admin only)

**GET** `/api/accounts/{id}/`
Get account details with balance

**PATCH** `/api/accounts/{id}/`
Update account

**GET** `/api/accounts/{id}/balance/`
Get account balance details

### Journal Entries

**GET** `/api/accounts/journal-entries/`
List journal entries (filterable by date, fiscal_year, status)

**POST** `/api/accounts/journal-entries/`
Create journal entry

**GET** `/api/accounts/journal-entries/{id}/`
Get journal entry details

**PATCH** `/api/accounts/journal-entries/{id}/`
Update journal entry (only if draft)

**POST** `/api/accounts/journal-entries/{id}/post/`
Post journal entry

**POST** `/api/accounts/journal-entries/{id}/reverse/`
Reverse journal entry

---

## Invoicing Endpoints

### Customers

**GET** `/api/invoicing/customers/`
List customers

**POST** `/api/invoicing/customers/`
Create customer

**PATCH** `/api/invoicing/customers/{id}/`
Update customer

### Invoices

**GET** `/api/invoicing/invoices/`
List invoices (filterable by customer, status, date_range)

**POST** `/api/invoicing/invoices/`
Create invoice

**GET** `/api/invoicing/invoices/{id}/`
Get invoice details

**PATCH** `/api/invoicing/invoices/{id}/`
Update invoice (draft only)

**POST** `/api/invoicing/invoices/{id}/send/`
Send invoice to customer

**POST** `/api/invoicing/invoices/{id}/mark-paid/`
Mark invoice as paid

**GET** `/api/invoicing/invoices/{id}/pdf/`
Generate PDF invoice

### Payments

**POST** `/api/invoicing/invoices/{id}/payments/`
Record invoice payment

**GET** `/api/invoicing/invoices/{id}/payments/`
List invoice payments

---

## Bill & Payment Endpoints

### Vendors

**GET** `/api/payments/vendors/`
List vendors

**POST** `/api/payments/vendors/`
Create vendor

**PATCH** `/api/payments/vendors/{id}/`
Update vendor

### Bills

**GET** `/api/payments/bills/`
List bills

**POST** `/api/payments/bills/`
Create bill

**PATCH** `/api/payments/bills/{id}/`
Update bill

**POST** `/api/payments/bills/{id}/pay/`
Record bill payment (with TDS calculation)

---

## Inventory Endpoints

**GET** `/api/inventory/items/`
List inventory items

**POST** `/api/inventory/items/`
Create item

**GET** `/api/inventory/stock-balance/`
Get stock balances

**POST** `/api/inventory/adjustments/`
Record stock adjustment

**GET** `/api/inventory/low-stock/`
Get low stock items

---

## Tax & Compliance Endpoints

**GET** `/api/tax/vat-summary/`
VAT transaction summary

**GET** `/api/tax/tds-summary/`
TDS withholding summary

**GET** `/api/tax/reports/`
Generate tax reports

**POST** `/api/tax/reports/`
Create tax report

---

## Reports Endpoints

**GET** `/api/reports/profit-loss/`
Profit & Loss Statement

**GET** `/api/reports/balance-sheet/`
Balance Sheet

**GET** `/api/reports/cash-flow/`
Cash Flow Statement

**GET** `/api/reports/trial-balance/`
Trial Balance

**GET** `/api/reports/aging-ar/`
AR Aging Report

**GET** `/api/reports/aging-ap/`
AP Aging Report

---

## Notifications

**GET** `/api/notifications/`
List user notifications

**POST** `/api/notifications/{id}/read/`
Mark notification as read

**POST** `/api/notifications/settings/`
Update notification preferences

---

## Audit Trail

**GET** `/api/audit/logs/`
List audit logs (Admin/accountant only)

**GET** `/api/audit/logs/{id}/`
View specific audit log

---

## Error Responses

All endpoints return standard HTTP status codes and error messages:

```json
{
  "error": "Error message",
  "details": {}
}
```

Common status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

---

## Rate Limiting

- Anonymous users: 100 requests/hour
- Authenticated users: 1000 requests/hour

---

## Pagination

List endpoints support pagination:

```
GET /api/invoicing/invoices/?page=1&page_size=20
```

Response includes:
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/invoicing/invoices/?page=2",
  "previous": null,
  "results": [...]
}
```

---

## Filtering & Searching

Most endpoints support filtering and searching:

```
GET /api/invoicing/invoices/?status=paid&customer__name__icontains=Hetauda
```

---

For detailed information on each module, refer to the individual module documentation files.
