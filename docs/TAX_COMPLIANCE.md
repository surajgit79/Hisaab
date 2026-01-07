# Tax Compliance & VAT/TDS Implementation Guide

## Nepal Tax Overview

### Applicable Taxes
1. **VAT (Value Added Tax)** - 13% standard rate
2. **Income Tax** - Progressive rates on business income
3. **TDS (Tax Deducted at Source)** - Withholding tax on payments

---

## VAT (Value Added Tax)

### VAT Rates in Nepal

| Category | Rate | Examples |
|----------|------|----------|
| Standard Rate | 13% | Most goods, services |
| Exempted | 0% | Seeds, basic medicines, education |
| Outside Scope | 0% | Financial services, insurance |
| Special Items | 13% | Luxury goods, alcohol, tobacco |

### VAT Registration

Only businesses with annual turnover > NPR 5 million need VAT registration.

```python
# Model for VAT registration
class VATRegistration(models.Model):
    company = ForeignKey(CompanySettings, on_delete=models.CASCADE)
    vat_number = CharField(max_length=50, unique=True)
    registration_date = DateField()
    annual_turnover = DecimalField(max_digits=15, decimal_places=2)
    is_active = BooleanField(default=True)
```

### VAT Calculation

**Input VAT** (on purchases): VAT paid on bills
**Output VAT** (on sales): VAT collected on invoices
**VAT Payable** = Output VAT - Input VAT

```python
class VATTransaction(models.Model):
    transaction_type = CharField(
        max_length=20,
        choices=[('sale', 'Sale'), ('purchase', 'Purchase')]
    )
    vat_rate = DecimalField(max_digits=5, decimal_places=2, default=13.00)
    taxable_amount = DecimalField(max_digits=15, decimal_places=2)
    vat_amount = DecimalField(max_digits=15, decimal_places=2)
    
    def calculate_vat(self, amount, rate):
        return amount * (Decimal(rate) / 100)
```

### VAT Return

```python
def generate_vat_report(fiscal_year, month):
    """
    Generate monthly VAT return
    """
    sales_vat = VATTransaction.objects.filter(
        transaction_type='sale',
        created_at__month=month,
        fiscal_year=fiscal_year
    ).aggregate(Sum('vat_amount'))['vat_amount__sum'] or 0
    
    purchase_vat = VATTransaction.objects.filter(
        transaction_type='purchase',
        created_at__month=month,
        fiscal_year=fiscal_year
    ).aggregate(Sum('vat_amount'))['vat_amount__sum'] or 0
    
    vat_payable = sales_vat - purchase_vat
    
    return {
        'output_vat': sales_vat,
        'input_vat': purchase_vat,
        'vat_payable': max(vat_payable, 0),
        'vat_refundable': max(-vat_payable, 0),
    }
```

### VAT Return Format (Nepal IRD)

```
Monthly VAT Return (Form 4)
Month: September 2081
Reporting Period: Bhadra 2081

A. Sales:
   Taxable Sales (13% VAT): NPR 500,000
   Output VAT: NPR 65,000
   
B. Purchases:
   VAT Paid (13%): NPR 50,000
   
C. VAT Liability:
   Output VAT: NPR 65,000
   Less: Input VAT: NPR 50,000
   VAT Payable: NPR 15,000
```

---

## Income Tax

### Tax Brackets (2081 FY)

For business profit:
- Up to NPR 3,00,000: 1% (or 10% with presumptive method)
- NPR 3,00,001 to 7,00,000: 10%
- NPR 7,00,001 to 16,00,000: 20%
- Above NPR 16,00,000: 30%

### Implementation

```python
def calculate_income_tax(profit):
    """
    Calculate income tax based on Nepal's tax brackets
    """
    if profit <= 300000:
        tax_rate = 0.01
    elif profit <= 700000:
        tax_rate = 0.10
    elif profit <= 1600000:
        tax_rate = 0.20
    else:
        tax_rate = 0.30
    
    return profit * Decimal(tax_rate)

class IncomeTax(models.Model):
    fiscal_year = ForeignKey(FiscalYear, on_delete=models.CASCADE)
    profit = DecimalField(max_digits=15, decimal_places=2)
    tax_rate = DecimalField(max_digits=5, decimal_places=2)
    tax_amount = DecimalField(max_digits=15, decimal_places=2)
```

---

## TDS (Tax Deducted at Source)

### TDS Rates in Nepal

| Category | Rate | Payment Method |
|----------|------|-----------------|
| Commission/Brokerage | 5% | Payment to vendors |
| Remuneration | 10% | Employee payments |
| Interest | 10% | Bank interest, loans |
| Dividend | 10% | Dividend payments |
| Royalty | 10% | Intellectual property |
| Freight/Transportation | 2% | Logistics payments |
| Insurance | 1% | Insurance premiums |

### Implementation

```python
TDS_RATES = {
    'commission': 5.00,
    'remuneration': 10.00,
    'interest': 10.00,
    'dividend': 10.00,
    'royalty': 10.00,
    'freight': 2.00,
    'insurance': 1.00,
}

class TDSTransaction(models.Model):
    payment = ForeignKey(BillPayment, on_delete=models.CASCADE)
    vendor = ForeignKey(Vendor, on_delete=models.CASCADE)
    payment_amount = DecimalField(max_digits=15, decimal_places=2)
    tds_rate = DecimalField(max_digits=5, decimal_places=2)
    tds_amount = DecimalField(max_digits=15, decimal_places=2)
    
    def save(self, *args, **kwargs):
        self.tds_amount = self.payment_amount * (self.tds_rate / 100)
        super().save(*args, **kwargs)
```

### TDS Calculation on Invoice Payment

```python
def record_vendor_payment(bill_payment_id, payment_type='commission'):
    """
    Record vendor payment with automatic TDS
    """
    bill_payment = BillPayment.objects.get(id=bill_payment_id)
    tds_rate = TDS_RATES.get(payment_type, 0)
    tds_amount = bill_payment.amount * (Decimal(tds_rate) / 100)
    
    # Create TDS transaction
    TDSTransaction.objects.create(
        payment=bill_payment,
        vendor=bill_payment.bill.vendor,
        payment_amount=bill_payment.amount,
        tds_rate=Decimal(tds_rate),
        tds_amount=tds_amount
    )
    
    # Create journal entries
    # Debit: Expense account
    # Credit: TDS Payable account
    # Credit: Cash/Bank account
    
    journal_entry = JournalEntry.objects.create(
        entry_number=generate_entry_number(),
        fiscal_year=bill_payment.bill.fiscal_year,
        entry_date=bill_payment.payment_date,
        description=f"TDS on payment to {bill_payment.bill.vendor.vendor_name}",
        reference_type='bill',
        reference_id=bill_payment.bill.id
    )
    
    # Entry lines...
```

### TDS Deduction Certificate

```python
def generate_tds_certificate(vendor_id, fiscal_year):
    """
    Generate TDS Certificate (Form 8) for vendor
    """
    tds_transactions = TDSTransaction.objects.filter(
        vendor_id=vendor_id,
        payment__fiscal_year=fiscal_year
    )
    
    total_tds = tds_transactions.aggregate(
        Sum('tds_amount')
    )['tds_amount__sum'] or 0
    
    return {
        'vendor': vendor_id,
        'fiscal_year': fiscal_year,
        'total_payments': sum(t.payment_amount for t in tds_transactions),
        'total_tds': total_tds,
        'certificate_number': f"TDS-{vendor_id}-{fiscal_year}",
        'issued_date': timezone.now(),
    }
```

---

## Tax Reporting

### Annual Tax Return

```python
def generate_annual_tax_return(fiscal_year):
    """
    Generate comprehensive annual tax return
    """
    # Get financial statements
    profit_loss = generate_profit_loss(fiscal_year)
    
    # Calculate taxes
    profit = profit_loss['net_profit']
    income_tax = calculate_income_tax(profit)
    
    # VAT Summary
    vat_summary = VATTransaction.objects.filter(
        fiscal_year=fiscal_year
    ).aggregate(
        output_vat=Sum(
            Case(
                When(transaction_type='sale', then='vat_amount'),
                default=Value(0),
                output_field=DecimalField()
            )
        ),
        input_vat=Sum(
            Case(
                When(transaction_type='purchase', then='vat_amount'),
                default=Value(0),
                output_field=DecimalField()
            )
        )
    )
    
    # TDS Summary
    tds_summary = TDSTransaction.objects.filter(
        payment__fiscal_year=fiscal_year
    ).aggregate(
        total_tds=Sum('tds_amount')
    )
    
    return {
        'fiscal_year': fiscal_year.fiscal_year_code,
        'gross_sales': profit_loss['total_revenue'],
        'business_profit': profit,
        'income_tax': income_tax,
        'vat_output': vat_summary['output_vat'],
        'vat_input': vat_summary['input_vat'],
        'vat_payable': vat_summary['output_vat'] - vat_summary['input_vat'],
        'tds_deducted': tds_summary['total_tds'],
    }
```

---

## Compliance Checklist

### Monthly
- [ ] Record all invoices
- [ ] Record all bills and payments
- [ ] Calculate VAT payable
- [ ] File VAT return (if registered)
- [ ] Prepare TDS statements

### Quarterly
- [ ] Review general ledger
- [ ] Reconcile bank accounts
- [ ] VAT compliance check
- [ ] Generate aging reports

### Annually (End of Fiscal Year)
- [ ] Close books
- [ ] Prepare financial statements (P&L, Balance Sheet, Cash Flow)
- [ ] Calculate income tax
- [ ] File income tax return
- [ ] Generate TDS certificates
- [ ] VAT annual settlement
- [ ] Audit preparation

---

## Reports & Documents

### Required Tax Documents

1. **VAT Invoice** - Required for VAT-registered businesses
   ```
   - Invoice number
   - Date
   - Seller VAT number
   - Buyer details
   - Description of goods/services
   - Taxable amount
   - VAT amount
   - Total amount
   ```

2. **VAT Return (Form 4)** - Monthly/quarterly filing

3. **TDS Certificate (Form 8)** - Annual issuance to vendors

4. **Income Tax Return (Form 1)** - Annual filing

---

## Bank Deposit Slip Format

```
HISAAB ACCOUNTING SOFTWARE
VAT Deposit/Payment

Fiscal Year: 2081-82
Month: Sharawan 2081

Payment Details:
Output VAT (13%): NPR 65,000
Input VAT (13%): NPR 50,000
VAT Payable: NPR 15,000

Bank: Nepal SBI / NIC / RBB
Account: [Account Number]
Date: [Payment Date]
```

---

## Configuration in Django

In `settings.py`:
```python
VAT_CONFIG = {
    'standard_rate': 13.00,
    'reduced_rate': 0.00,
    'special_rate': 0.00,
    'registration_limit': 5000000,  # 5 million NPR
}

TDS_RATES = {
    'commission': 5.00,
    'remuneration': 10.00,
    'interest': 10.00,
    'dividend': 10.00,
    'royalty': 10.00,
    'freight': 2.00,
    'insurance': 1.00,
}

INCOME_TAX_BRACKETS = [
    {'limit': 300000, 'rate': 1.00},
    {'limit': 700000, 'rate': 10.00},
    {'limit': 1600000, 'rate': 20.00},
    {'limit': float('inf'), 'rate': 30.00},
]
```

---

## References

- Nepal Revenue Office (NRO): https://www.ird.gov.np/
- VAT Act, 2052 (1996)
- Income Tax Act, 2058 (2002)
- Tax Administration Manual
- Nepal Rastra Bank Guidelines

