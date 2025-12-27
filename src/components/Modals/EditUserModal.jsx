import { useState, useEffect } from 'react';
import './css/EditUserModal.css';

function EditUserModal({ isOpen, onClose, user, onSave }) {
  const [selectedRole, setSelectedRole] = useState('viewer');

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const handleSave = () => {
    onSave(user.id, selectedRole);
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target.className === 'edit-modal-overlay') {
      onClose();
    }
  };

  return (
    <div className="edit-modal-overlay" onClick={handleOverlayClick}>
      <div className="edit-modal-content">
        <div className="edit-modal-header">
          <h2>Edit User Role</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        <div className="edit-modal-body">
          <div className="user-info-display">
            <div className="user-avatar-display" style={{ backgroundColor: user.color }}>
              {user.initial}
            </div>
            <div className="user-email-display">{user.email}</div>
          </div>

          <div className="form-group">
            <label htmlFor="role-select">Role</label>
            <div className="role-select-wrapper">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 10a3 3 0 100-6 3 3 0 000 6zM2.5 14a5.5 5.5 0 0111 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <select 
                id="role-select"
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
                className="role-select-input"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="role-descriptions">
            <div className={`role-description ${selectedRole === 'viewer' ? 'active' : ''}`}>
              <strong>Viewer:</strong> Can view content only
            </div>
            <div className={`role-description ${selectedRole === 'editor' ? 'active' : ''}`}>
              <strong>Editor:</strong> Can view and edit content
            </div>
            <div className={`role-description ${selectedRole === 'admin' ? 'active' : ''}`}>
              <strong>Admin:</strong> Full access to all features
            </div>
          </div>
        </div>

        <div className="edit-modal-footer">
          <button className="btn-modal-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-modal-save" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditUserModal;

