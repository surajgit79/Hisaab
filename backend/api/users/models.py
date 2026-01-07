"""
User Models for Hisaab
"""
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import MinValueValidator
from django.utils import timezone


class CustomUserManager(BaseUserManager):
    def create_user(self, username, email, password=None, **extra_fields):
        if not username:
            raise ValueError('Username is required')
        if not email:
            raise ValueError('Email is required')
        
        email = self.normalize_email(email)
        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(username, email, password, **extra_fields)


class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Administrator (Owner)'),
        ('accountant', 'Accountant'),
        ('staff', 'Accounting Staff'),
        ('viewer', 'Marketing Agent (View-only)'),
    ]
    
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='staff')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_login = models.DateTimeField(blank=True, null=True)
    
    objects = CustomUserManager()
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['username']),
            models.Index(fields=['email']),
            models.Index(fields=['role']),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.get_role_display()})"


class UserRole(models.Model):
    """Track role assignments with history"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='role_history')
    role = models.CharField(max_length=20, choices=User.ROLE_CHOICES)
    assigned_at = models.DateTimeField(auto_now_add=True)
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_roles')
    
    class Meta:
        unique_together = ['user', 'role', 'assigned_at']
        ordering = ['-assigned_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.get_role_display()}"


class UserPermission(models.Model):
    """Fine-grained permission control per user"""
    PERMISSION_CHOICES = [
        ('view_invoices', 'View Invoices'),
        ('create_invoices', 'Create Invoices'),
        ('edit_invoices', 'Edit Invoices'),
        ('delete_invoices', 'Delete Invoices'),
        ('view_bills', 'View Bills'),
        ('create_bills', 'Create Bills'),
        ('edit_bills', 'Edit Bills'),
        ('view_ledgers', 'View Ledgers'),
        ('view_stock', 'View Stock'),
        ('edit_stock', 'Edit Stock'),
        ('view_reports', 'View Reports'),
        ('view_tax', 'View Tax Reports'),
        ('manage_users', 'Manage Users'),
        ('manage_accounts', 'Manage Chart of Accounts'),
        ('manage_fiscal_year', 'Manage Fiscal Years'),
        ('approve_transactions', 'Approve Transactions'),
        ('view_audit', 'View Audit Trail'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='permissions')
    permission = models.CharField(max_length=50, choices=PERMISSION_CHOICES)
    granted_at = models.DateTimeField(auto_now_add=True)
    granted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='granted_permissions')
    
    class Meta:
        unique_together = ['user', 'permission']
        ordering = ['permission']
    
    def __str__(self):
        return f"{self.user.username} - {self.get_permission_display()}"


class AuditLog(models.Model):
    """Comprehensive audit trail for all transactions"""
    ACTION_CHOICES = [
        ('create', 'Create'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('post', 'Post'),
        ('approve', 'Approve'),
        ('reject', 'Reject'),
        ('login', 'Login'),
        ('logout', 'Logout'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    module = models.CharField(max_length=100)  # 'invoicing', 'payments', etc.
    record_id = models.IntegerField(null=True, blank=True)
    record_type = models.CharField(max_length=100, null=True, blank=True)
    old_values = models.JSONField(null=True, blank=True)
    new_values = models.JSONField(null=True, blank=True)
    ip_address = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['module']),
            models.Index(fields=['action']),
        ]
    
    def __str__(self):
        return f"{self.get_action_display()} - {self.module} by {self.user} at {self.created_at}"
