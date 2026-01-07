"""
Chart of Accounts Models for Hisaab
"""
from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


class FiscalYear(models.Model):
    """Nepali Fiscal Year Management (Sharawan 1 - Asadh 31)"""
    start_nepali_date = models.CharField(max_length=10)  # YYYY-MM-DD in Nepali calendar
    end_nepali_date = models.CharField(max_length=10)
    start_gregorian = models.DateField()
    end_gregorian = models.DateField()
    fiscal_year_code = models.CharField(max_length=20, unique=True)  # e.g., "2080-81"
    status = models.CharField(
        max_length=20,
        choices=[('open', 'Open'), ('closed', 'Closed'), ('archived', 'Archived')],
        default='open'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    closed_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='closed_fiscal_years')
    closed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-fiscal_year_code']
        unique_together = ['start_gregorian', 'end_gregorian']
    
    def __str__(self):
        return f"FY {self.fiscal_year_code}"
    
    @property
    def is_open(self):
        return self.status == 'open'


class CompanySettings(models.Model):
    """Company & System Settings"""
    company_name = models.CharField(max_length=255)
    company_reg_number = models.CharField(max_length=100, blank=True, null=True)
    vat_number = models.CharField(max_length=50, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, default='Nepal')
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    currency = models.CharField(max_length=3, default='NPR')
    fiscal_year_start_month = models.IntegerField(default=5)  # Sharawan
    default_vat_rate = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('13.00'))
    logo_url = models.URLField(blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "Company Settings"
    
    def __str__(self):
        return self.company_name


class AccountType(models.Model):
    """Account Classification"""
    ACCOUNT_TYPES = [
        ('asset', 'Asset'),
        ('liability', 'Liability'),
        ('equity', 'Equity'),
        ('revenue', 'Revenue'),
        ('expense', 'Expense'),
    ]
    
    name = models.CharField(max_length=100, unique=True, choices=ACCOUNT_TYPES)
    description = models.TextField(blank=True, null=True)
    debit_positive = models.BooleanField(
        help_text="True for Asset/Expense (debit increases), False for Liability/Revenue (credit increases)"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.get_name_display()


class Account(models.Model):
    """Chart of Accounts - Double Entry Bookkeeping"""
    account_number = models.CharField(max_length=50, unique=True)
    account_name = models.CharField(max_length=255)
    account_type = models.ForeignKey(AccountType, on_delete=models.PROTECT)
    parent_account = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='sub_accounts')
    description = models.TextField(blank=True, null=True)
    fiscal_year = models.ForeignKey(FiscalYear, on_delete=models.CASCADE)
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    opening_balance_type = models.CharField(
        max_length=10,
        choices=[('debit', 'Debit'), ('credit', 'Credit')],
        null=True,
        blank=True
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['account_number']
        unique_together = [['account_number', 'fiscal_year']]
        indexes = [
            models.Index(fields=['account_number']),
            models.Index(fields=['account_type']),
            models.Index(fields=['fiscal_year']),
        ]
    
    def __str__(self):
        return f"{self.account_number} - {self.account_name}"
    
    @property
    def current_balance(self):
        """Calculate current account balance"""
        lines = self.journal_entry_lines.filter(journal_entry__status='posted')
        debit_sum = sum([l.debit_amount or Decimal('0') for l in lines])
        credit_sum = sum([l.credit_amount or Decimal('0') for l in lines])
        
        opening = self.opening_balance
        if self.opening_balance_type == 'credit':
            opening = -opening
        
        return opening + debit_sum - credit_sum


class AccountBalance(models.Model):
    """Cache table for account balances (performance optimization)"""
    account = models.ForeignKey(Account, on_delete=models.CASCADE)
    fiscal_year = models.ForeignKey(FiscalYear, on_delete=models.CASCADE)
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    last_updated = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = [['account', 'fiscal_year']]
        ordering = ['account']
    
    def __str__(self):
        return f"{self.account.account_name} - {self.fiscal_year}"


class JournalEntry(models.Model):
    """General Ledger Journal Entry"""
    entry_number = models.CharField(max_length=50, unique=True)
    fiscal_year = models.ForeignKey(FiscalYear, on_delete=models.CASCADE)
    entry_date = models.DateField()
    entry_date_nepali = models.CharField(max_length=10, blank=True, null=True)
    description = models.TextField()
    reference_type = models.CharField(
        max_length=50,
        choices=[
            ('invoice', 'Invoice'),
            ('bill', 'Bill'),
            ('manual', 'Manual Entry'),
            ('bank_stmt', 'Bank Statement'),
            ('adjustment', 'Adjustment'),
        ],
        default='manual'
    )
    reference_id = models.IntegerField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[('draft', 'Draft'), ('posted', 'Posted'), ('reversed', 'Reversed')],
        default='draft'
    )
    total_debit = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    total_credit = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    created_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='created_entries')
    created_at = models.DateTimeField(auto_now_add=True)
    posted_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='posted_entries')
    posted_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-entry_date', '-created_at']
        indexes = [
            models.Index(fields=['fiscal_year', '-entry_date']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.entry_number} - {self.entry_date}"
    
    @property
    def is_balanced(self):
        """Check if debits equal credits"""
        return abs(self.total_debit - self.total_credit) < Decimal('0.01')


class JournalEntryLine(models.Model):
    """Individual journal entry line items"""
    journal_entry = models.ForeignKey(JournalEntry, on_delete=models.CASCADE, related_name='lines')
    account = models.ForeignKey(Account, on_delete=models.PROTECT, related_name='journal_entry_lines')
    debit_amount = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    credit_amount = models.DecimalField(max_digits=15, decimal_places=2, default=Decimal('0.00'))
    description = models.TextField(blank=True, null=True)
    line_number = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['line_number']
        unique_together = [['journal_entry', 'line_number']]
    
    def __str__(self):
        return f"{self.journal_entry.entry_number} - Line {self.line_number}"
