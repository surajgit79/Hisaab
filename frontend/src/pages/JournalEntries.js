import React, { useState, useEffect } from 'react';
import { apiCall } from '../services/api';
import '../styles/crud.css';

const JournalEntries = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    entry_date: new Date().toISOString().split('T')[0],
    description: '',
    reference_no: '',
    lines: [{ account: '', debit: 0, credit: 0 }]
  });

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const data = await apiCall('/accounts/journal-entries/');
      setEntries(data.results || data);
    } catch (error) {
      console.error('Failed to fetch journal entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLineChange = (index, field, value) => {
    const newLines = [...formData.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormData(prev => ({ ...prev, lines: newLines }));
  };

  const addLine = () => {
    setFormData(prev => ({
      ...prev,
      lines: [...prev.lines, { account: '', debit: 0, credit: 0 }]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/accounts/journal-entries/', 'POST', formData);
      fetchEntries();
      setShowForm(false);
      setFormData({
        entry_date: new Date().toISOString().split('T')[0],
        description: '',
        reference_no: '',
        lines: [{ account: '', debit: 0, credit: 0 }]
      });
    } catch (error) {
      console.error('Failed to create entry:', error);
    }
  };

  if (loading) return <div className="loading">Loading journal entries...</div>;

  return (
    <div className="crud-container">
      <div className="crud-header">
        <h2>📝 Journal Entries</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ New Entry'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="crud-form">
          <input
            type="date"
            name="entry_date"
            value={formData.entry_date}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="reference_no"
            placeholder="Reference No (e.g., JE001)"
            value={formData.reference_no}
            onChange={handleInputChange}
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleInputChange}
            required
          />

          <div className="lines-section">
            <h3>Line Items</h3>
            {formData.lines.map((line, index) => (
              <div key={index} className="line-item">
                <input
                  type="text"
                  placeholder="Account"
                  value={line.account}
                  onChange={(e) => handleLineChange(index, 'account', e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Debit"
                  value={line.debit}
                  onChange={(e) => handleLineChange(index, 'debit', parseFloat(e.target.value) || 0)}
                />
                <input
                  type="number"
                  placeholder="Credit"
                  value={line.credit}
                  onChange={(e) => handleLineChange(index, 'credit', parseFloat(e.target.value) || 0)}
                />
              </div>
            ))}
            <button type="button" onClick={addLine} className="btn-secondary">+ Add Line</button>
          </div>

          <button type="submit" className="btn-success">Post Entry</button>
        </form>
      )}

      <table className="crud-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Reference</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(entry => (
            <tr key={entry.id}>
              <td>{entry.entry_date}</td>
              <td>{entry.reference_no}</td>
              <td>{entry.description}</td>
              <td><span className="status-badge posted">Posted</span></td>
              <td>
                <button className="btn-info">View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default JournalEntries;
