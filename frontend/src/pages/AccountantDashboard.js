import React, { useState } from 'react';
import JournalEntries from './JournalEntries';
import ChartOfAccounts from './ChartOfAccounts';

const AccountantDashboard = ({ user }) => {
  const [currentPage, setCurrentPage] = useState('overview');

  if (currentPage === 'journal') return <JournalEntries />;
  if (currentPage === 'accounts') return <ChartOfAccounts />;

  return (
    <div className="role-dashboard accountant-dashboard">
      <h2>Accountant Dashboard</h2>
      
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>📝 Journal Entries</h3>
          <p>Create and manage journal entries</p>
          <button onClick={() => setCurrentPage('journal')}>Go to Journal</button>
        </div>

        <div className="dashboard-card">
          <h3>📄 Invoices</h3>
          <p>Create and track invoices</p>
          <button onClick={() => setCurrentPage('invoices')}>Go to Invoices</button>
        </div>

        <div className="dashboard-card">
          <h3>💳 Payments</h3>
          <p>Manage payments and receipts</p>
          <button onClick={() => setCurrentPage('payments')}>Go to Payments</button>
        </div>

        <div className="dashboard-card">
          <h3>🏢 Trial Balance</h3>
          <p>View trial balance and GL summary</p>
          <button onClick={() => setCurrentPage('trial')}>Go to Trial Balance</button>
        </div>

        <div className="dashboard-card">
          <h3>💼 Accounts Management</h3>
          <p>Manage chart of accounts</p>
          <button onClick={() => setCurrentPage('accounts')}>Go to Accounts</button>
        </div>

        <div className="dashboard-card">
          <h3>📊 Financial Statements</h3>
          <p>Generate P&L, Balance Sheet, Cash Flow</p>
          <button onClick={() => setCurrentPage('statements')}>Go to Statements</button>
        </div>
      </div>
    </div>
  );
};

export default AccountantDashboard;
