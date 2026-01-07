import React, { useState } from 'react';
import UserManagement from './UserManagement';
import ChartOfAccounts from './ChartOfAccounts';

const AdminDashboard = ({ user }) => {
  const [currentPage, setCurrentPage] = useState('overview');

  if (currentPage === 'users') return <UserManagement />;
  if (currentPage === 'accounts') return <ChartOfAccounts />;

  return (
    <div className="role-dashboard admin-dashboard">
      <h2>Admin Dashboard</h2>
      
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>👥 User Management</h3>
          <p>Manage users, roles, and permissions</p>
          <button onClick={() => setCurrentPage('users')}>Go to Users</button>
        </div>

        <div className="dashboard-card">
          <h3>⚙️ System Settings</h3>
          <p>Configure company, tax rates, and fiscal years</p>
          <button onClick={() => setCurrentPage('settings')}>Go to Settings</button>
        </div>

        <div className="dashboard-card">
          <h3>📊 Reports</h3>
          <p>View system reports and analytics</p>
          <button onClick={() => setCurrentPage('reports')}>Go to Reports</button>
        </div>

        <div className="dashboard-card">
          <h3>🔍 Audit Logs</h3>
          <p>Review all system activities</p>
          <button onClick={() => setCurrentPage('audit')}>Go to Logs</button>
        </div>

        <div className="dashboard-card">
          <h3>📝 Chart of Accounts</h3>
          <p>Manage accounts and account types</p>
          <button onClick={() => setCurrentPage('accounts')}>Go to Accounts</button>
        </div>

        <div className="dashboard-card">
          <h3>💰 Financial Overview</h3>
          <p>View overall financial status</p>
          <button onClick={() => setCurrentPage('financial')}>Go to Overview</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
