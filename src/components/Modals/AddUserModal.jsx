import { useState } from 'react';
import './css/AddUserModal.css';

function AddUserModal({ isOpen, onClose, onAddUsers }) {
  const [emailInput, setEmailInput] = useState('');
  const [selectedRole, setSelectedRole] = useState('viewer');
  const [emails, setEmails] = useState([]);

  if (!isOpen) return null;

  const handleEmailKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault();
      const email = emailInput.trim();
      if (email && !emails.includes(email)) {
        setEmails([...emails, email]);
        setEmailInput('');
      }
    }
  };

  const handleRemoveEmail = (emailToRemove) => {
    setEmails(emails.filter(email => email !== emailToRemove));
  };

  const handleAddUsers = () => {
    if (emails.length > 0) {
      onAddUsers(emails, selectedRole);
      // Reset form
      setEmails([]);
      setEmailInput('');
      setSelectedRole('viewer');
      onClose();
    }
  };

  const handleCancel = () => {
    setEmails([]);
    setEmailInput('');
    setSelectedRole('viewer');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={handleCancel}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <h2 className="modal-title">Add Users</h2>
        <p className="modal-description">
          Enter email addresses separated by Enter, comma, or space. Then select a role.
        </p>

        <div className="modal-form">
          <div className="form-group">
            <label htmlFor="email-input">Email Address</label>
            <div className="email-input-wrapper">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 4h14a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M2 5l8 6 8-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <div className="email-tags-container">
                {emails.map((email, index) => (
                  <span key={index} className="email-tag">
                    {email}
                    <button
                      type="button"
                      className="email-tag-remove"
                      onClick={() => handleRemoveEmail(email)}
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  id="email-input"
                  type="text"
                  placeholder={emails.length === 0 ? "Enter email and press Enter" : ""}
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onKeyDown={handleEmailKeyDown}
                  className="email-input-field"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="role-select">Role</label>
            <div className="role-selector">
              <div className="role-display">
                <span className="role-name">Viewer</span>
                <span className="role-description">Read-only access</span>
              </div>
              <select
                id="role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="role-select"
              >
                <option value="viewer">Viewer - Read-only access</option>
                <option value="editor">Editor - Can edit content</option>
                <option value="admin">Admin - Full access</option>
              </select>
              <svg className="role-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button 
            className="btn-add" 
            onClick={handleAddUsers}
            disabled={emails.length === 0}
          >
            Add {emails.length} User{emails.length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddUserModal;

