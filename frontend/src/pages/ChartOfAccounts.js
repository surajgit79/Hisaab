import React, { useState, useEffect } from 'react';
import { apiCall } from '../services/api';
import '../styles/crud.css';

const ChartOfAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'asset',
    description: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const data = await apiCall('/accounts/');
      setAccounts(data.results || data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/accounts/', 'POST', formData);
      fetchAccounts();
      setShowForm(false);
      setFormData({ code: '', name: '', type: 'asset', description: '' });
    } catch (error) {
      console.error('Failed to create account:', error);
    }
  };

  const handleDelete = async (accountId) => {
    if (window.confirm('Delete this account?')) {
      try {
        await apiCall(`/accounts/${accountId}/`, 'DELETE');
        fetchAccounts();
      } catch (error) {
        console.error('Failed to delete account:', error);
      }
    }
  };

  if (loading) return <div className="loading">Loading accounts...</div>;

  return (
    <div className="crud-container">
      <div className="crud-header">
        <h2>📊 Chart of Accounts</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Account'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="crud-form">
          <input
            type="text"
            name="code"
            placeholder="Account Code (e.g., 1000)"
            value={formData.code}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="name"
            placeholder="Account Name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
          <select
            name="type"
            value={formData.type}
            onChange={handleInputChange}
          >
            <option value="asset">Asset</option>
            <option value="liability">Liability</option>
            <option value="equity">Equity</option>
            <option value="revenue">Revenue</option>
            <option value="expense">Expense</option>
          </select>
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleInputChange}
          />
          <button type="submit" className="btn-success">Create Account</button>
        </form>
      )}

      <table className="crud-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Type</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map(account => (
            <tr key={account.id}>
              <td>{account.code}</td>
              <td>{account.name}</td>
              <td><span className={`type-badge ${account.type}`}>{account.type}</span></td>
              <td>{account.description}</td>
              <td>
                <button className="btn-danger" onClick={() => handleDelete(account.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ChartOfAccounts;
