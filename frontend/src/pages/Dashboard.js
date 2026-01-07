import React, { useEffect, useState } from 'react';
import { getCurrentUser, logoutUser } from '../services/api';
import AdminDashboard from './AdminDashboard';
import AccountantDashboard from './AccountantDashboard';
import StaffDashboard from './StaffDashboard';
import ViewerDashboard from './ViewerDashboard';
import '../styles/dashboard.css';

const Dashboard = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    logoutUser();
    if (onLogout) onLogout();
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <div className="error">Failed to load user data</div>;

  // Determine user role
  const role = user.role?.toLowerCase() || 'viewer';

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Hisaab - Accounting Software</h1>
        <div className="header-right">
          <span className="user-info">
            Welcome, <strong>{user.first_name || user.username}</strong> ({role})
          </span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        {role === 'admin' && <AdminDashboard user={user} />}
        {role === 'accountant' && <AccountantDashboard user={user} />}
        {role === 'staff' && <StaffDashboard user={user} />}
        {role === 'viewer' && <ViewerDashboard user={user} />}
      </div>
    </div>
  );
};

export default Dashboard;
