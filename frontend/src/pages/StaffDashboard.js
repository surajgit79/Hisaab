import React from 'react';

const StaffDashboard = ({ user }) => {
  return (
    <div className="role-dashboard staff-dashboard">
      <h2>Staff Dashboard</h2>
      
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>📝 Create Invoices</h3>
          <p>Create new invoices</p>
          <button>Create Invoice</button>
        </div>

        <div className="dashboard-card">
          <h3>💳 Record Payments</h3>
          <p>Record payments received</p>
          <button>Record Payment</button>
        </div>

        <div className="dashboard-card">
          <h3>📦 Inventory</h3>
          <p>Manage inventory items</p>
          <button>Go to Inventory</button>
        </div>

        <div className="dashboard-card">
          <h3>📋 My Tasks</h3>
          <p>View assigned tasks</p>
          <button>Go to Tasks</button>
        </div>

        <div className="dashboard-card">
          <h3>📊 Sales Report</h3>
          <p>View sales and revenue reports</p>
          <button>Go to Reports</button>
        </div>

        <div className="dashboard-card">
          <h3>📞 Support</h3>
          <p>Contact support or raise issues</p>
          <button>Go to Support</button>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
