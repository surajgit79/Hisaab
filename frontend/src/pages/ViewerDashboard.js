import React from 'react';

const ViewerDashboard = ({ user }) => {
  return (
    <div className="role-dashboard viewer-dashboard">
      <h2>Viewer Dashboard</h2>
      
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>📊 Financial Overview</h3>
          <p>View company financial summary</p>
          <button>View Overview</button>
        </div>

        <div className="dashboard-card">
          <h3>📈 Reports</h3>
          <p>View available reports</p>
          <button>View Reports</button>
        </div>

        <div className="dashboard-card">
          <h3>💰 Account Balances</h3>
          <p>View account balances (read-only)</p>
          <button>View Accounts</button>
        </div>

        <div className="dashboard-card">
          <h3>📄 Statements</h3>
          <p>View financial statements</p>
          <button>View Statements</button>
        </div>

        <div className="dashboard-card">
          <h3>📋 Transactions</h3>
          <p>View transaction history (read-only)</p>
          <button>View Transactions</button>
        </div>

        <div className="dashboard-card">
          <h3>🔐 Profile</h3>
          <p>View and update your profile</p>
          <button>Go to Profile</button>
        </div>
      </div>
    </div>
  );
};

export default ViewerDashboard;
