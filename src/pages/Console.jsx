import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddUserModal from '../components/Modals/AddUserModal';
import EditUserModal from '../components/Modals/EditUserModal';
import Header from '../components/Header';
import { getAuthToken } from '../utils/auth';
import { getApiUrl } from '../utils/api';
import './Console.css';

function Console() {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState('OTT Studio');
  const [activeConsoleTab, setActiveConsoleTab] = useState('users');
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  const handleBrandChange = (brandName) => {
    setSelectedBrand(brandName);
    // You can add logic here to fetch brand-specific console data if needed
  };

  const [users, setUsers] = useState([
    {
      id: 1,
      email: 'aa@l.c',
      role: 'viewer',
      initial: 'A',
      color: '#3b82f6'
    }
  ]);

  // API Keys state
  const [apiKeys, setApiKeys] = useState([]);
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyDescription, setNewKeyDescription] = useState('');
  const [generatedKey, setGeneratedKey] = useState(null);
  const [showGeneratedKey, setShowGeneratedKey] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch API keys when component mounts or brand changes
  useEffect(() => {
    const fetchApiKeys = async () => {
      const token = getAuthToken();
      const brandId = localStorage.getItem('defaultBrandId');

      if (!token || !brandId) {
        console.log('⚠️ Skipping API keys fetch - no token or brandId');
        return;
      }

      console.log('🟢 Fetching API keys for brand:', brandId);

      try {
        const response = await fetch(getApiUrl(`/api/key/?brandId=${brandId}`), {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ API keys fetched - RAW DATA:', data);
        console.log('✅ Data type:', typeof data, 'Is array:', Array.isArray(data));
        console.log('✅ Data keys:', data ? Object.keys(data) : 'null');

        // Handle different response formats
        let keysArray = [];
        if (Array.isArray(data)) {
          console.log('📌 Using data directly as array');
          keysArray = data;
        } else if (data && Array.isArray(data.keys)) {
          console.log('📌 Using data.keys array');
          keysArray = data.keys;
        } else if (data && Array.isArray(data.data)) {
          console.log('📌 Using data.data array');
          keysArray = data.data;
        } else if (data && Array.isArray(data.apiKeys)) {
          console.log('📌 Using data.apiKeys array');
          keysArray = data.apiKeys;
        } else if (data && typeof data === 'object') {
          console.log('📌 Wrapping single object in array');
          keysArray = [data];
        } else {
          console.log('⚠️ Could not extract keys array from response');
        }


        // Transform API response to match our state structure
        const transformedKeys = keysArray.map((key, index) => {
          const transformed = {
            id: key._id || key.id,
            name: key.name || 'Unnamed Key',
            description: key.description || '',
            key: key.maskedKey || key.key || 'N/A',  // Use maskedKey from API
            fullKey: key.key || null,  // Store full key if available
            brandName: key.brandId?.name || selectedBrand,  // Extract brand name from nested object
            brandId: key.brandId?._id || key.brandId,  // Extract brand _id from nested object
            createdAt: key.createdAt || key.updatedAt || new Date().toISOString(),
            lastUsed: key.lastUsedAt || null,
            expiresAt: key.expiresAt || null,  // Add expiresAt field
            isActive: key.isActive || true,
            permissions: key.permissions || [],
            prefix: key.prefix || ''
          };

          console.log(`✅ Transformed key ${index}:`, transformed);
          return transformed;
        });

        console.log('✅ All transformed keys:', transformedKeys);
        setApiKeys(transformedKeys);
      } catch (error) {
        console.error('❌ Failed to fetch API keys:', error);
        // Don't show alert on fetch failure, just log it
      }
    };

    if (activeConsoleTab === 'api-keys') {
      fetchApiKeys();
    }
  }, [activeConsoleTab, selectedBrand]);

  const handleAddUser = () => {
    setIsAddUserModalOpen(true);
  };

  const handleAddUsers = (emails, role) => {
    const newUsers = emails.map((email, index) => ({
      id: users.length + index + 1,
      email: email,
      role: role,
      initial: email.charAt(0).toUpperCase(),
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    }));
    setUsers([...users, ...newUsers]);
  };

  const handleUserMenu = (userId) => {
    setOpenMenuId(openMenuId === userId ? null : userId);
  };

  const handleEditUser = (userId) => {
    const user = users.find(u => u.id === userId);
    setEditingUser(user);
    setIsEditUserModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSaveUserRole = (userId, newRole) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ));
  };

  const handleDeleteUser = (userId) => {
    setUsers(users.filter(user => user.id !== userId));
    setOpenMenuId(null);
  };

  // API Key functions
  const generateApiKey = () => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let key = 'sk_';
    for (let i = 0; i < 48; i++) {
      key += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return key;
  };

  const handleCreateApiKey = async () => {
    console.log('🔵 Create API Key clicked');
    
    if (!newKeyName.trim()) {
      alert('Please enter a name for the API key');
      return;
    }

    const token = getAuthToken();
    const brandId = localStorage.getItem('defaultBrandId');
    
    console.log('🔵 Token:', token ? 'Found' : 'Not found');
    console.log('🔵 Brand ID:', brandId || 'Not found');
    console.log('🔵 API URL:', getApiUrl('/api/key/'));

    if (!token) {
      console.error('❌ No authentication token found');
      alert('Authentication required. Please log in again.');
      return;
    }

    if (!brandId) {
      console.error('❌ No brand ID found');
      alert('Brand ID is required. Please select a brand.');
      return;
    }

    const requestBody = {
      brandId: brandId,
      name: newKeyName,
      description: newKeyDescription
    };

    console.log('🔵 Request body:', requestBody);

    try {
      const response = await fetch(getApiUrl('/api/key/'), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      console.log('🔵 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ API Error:', errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ API Key created successfully:', data);

      const newKey = {
        id: data._id || data.id,
        name: data.name || newKeyName,
        description: data.description || newKeyDescription,
        key: data.maskedKey || data.key || generateApiKey(),  // Use maskedKey from API response
        fullKey: data.key || null,  // Store full unmasked key if available
        brandName: data.brandId?.name || selectedBrand,
        brandId: data.brandId?._id || brandId,
        createdAt: data.createdAt || new Date().toISOString(),
        lastUsed: data.lastUsedAt || null,
        isActive: data.isActive || true,
        permissions: data.permissions || [],
        prefix: data.prefix || ''
      };

      setApiKeys([...apiKeys, newKey]);
      // Use fullKey for display if available, otherwise use maskedKey
      setGeneratedKey(data.key || data.maskedKey || newKey.key);
      setShowGeneratedKey(true);
      setNewKeyName('');
      setNewKeyDescription('');
      setIsCreatingKey(false);

      console.log('✅ API Key added to state');
    } catch (error) {
      console.error('❌ Failed to create API key:', error);
      alert(`Failed to create API key: ${error.message}`);
    }
  };

  const handleCancelCreateKey = () => {
    setIsCreatingKey(false);
    setNewKeyName('');
    setNewKeyDescription('');
  };

  const handleCopyKey = (key) => {
    navigator.clipboard.writeText(key);
    alert('API key copied to clipboard!');
  };

  const handleDeleteApiKey = async (keyId) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return;
    }

    const token = getAuthToken();
    console.log('🔵 Deleting API key:', keyId);

    if (!token) {
      console.error('❌ No authentication token found');
      alert('Authentication required. Please log in again.');
      return;
    }

    try {
      const response = await fetch(getApiUrl(`/api/key/${keyId}`), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('🔵 Delete response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Delete API Error:', errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      console.log('✅ API Key deleted successfully');
      setApiKeys(apiKeys.filter(key => key.id !== keyId));
    } catch (error) {
      console.error('❌ Failed to delete API key:', error);
      alert(`Failed to delete API key: ${error.message}`);
    }
  };

  const maskApiKey = (key) => {
    if (!key || typeof key !== 'string') {
      return 'Invalid key';
    }
    if (key.length < 11) {
      return key; // If key is too short, return as is
    }
    return `${key.substring(0, 7)}...${key.substring(key.length - 4)}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="console-container">
      <Header 
        activeTab="console" 
        selectedBrand={selectedBrand}
        onBrandChange={handleBrandChange}
      />

      <div className="console-tabs">
        <button 
          className={`console-tab ${activeConsoleTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveConsoleTab('users')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3 16a6 6 0 0112 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Users
        </button>
        <button 
          className={`console-tab ${activeConsoleTab === 'api-keys' ? 'active' : ''}`}
          onClick={() => setActiveConsoleTab('api-keys')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M12 8a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 11v5m-2-2h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          API Keys
        </button>
        <button 
          className={`console-tab ${activeConsoleTab === 'templates' ? 'active' : ''}`}
          onClick={() => setActiveConsoleTab('templates')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="2" y="3" width="14" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 6h14M6 3v12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Templates
        </button>
        <button 
          className={`console-tab ${activeConsoleTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveConsoleTab('billing')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="2" y="4" width="14" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 7h14" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Billing
        </button>
        <button 
          className={`console-tab ${activeConsoleTab === 'account' ? 'active' : ''}`}
          onClick={() => setActiveConsoleTab('account')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="9" cy="7" r="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5 13a4 4 0 018 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Account
        </button>
      </div>

      <main className="console-main">
        {activeConsoleTab === 'users' && (
          <>
            <div className="console-content-header">
              <div className="content-title">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 20a8 8 0 0116 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div>
                  <h2>User Management</h2>
                  <p className="subtitle">Managing {users.length} user</p>
                </div>
              </div>
              <button className="btn-add-user" onClick={handleAddUser}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M3 14a5 5 0 0110 0M11 7v6m-3-3h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Add Users
              </button>
            </div>

            <div className="users-grid">
              {users.map((user) => (
                <div key={user.id} className="user-card">
                  <div className="user-info">
                    <div 
                      className="user-avatar" 
                      style={{ backgroundColor: user.color }}
                    >
                      {user.initial}
                    </div>
                    <div className="user-details">
                      <p className="user-email">{user.email}</p>
                      <span className="user-role">{user.role}</span>
                    </div>
                  </div>
                  <button className="user-menu-btn" onClick={() => handleUserMenu(user.id)}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="3" r="1" fill="currentColor" />
                      <circle cx="8" cy="8" r="1" fill="currentColor" />
                      <circle cx="8" cy="13" r="1" fill="currentColor" />
                    </svg>
                  </button>
                  
                  {openMenuId === user.id && (
                    <div className="user-dropdown-menu" ref={menuRef}>
                      <button className="dropdown-item" onClick={() => handleEditUser(user.id)}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M11.333 2.00004C11.5081 1.82494 11.716 1.68605 11.9447 1.59129C12.1735 1.49653 12.4187 1.44775 12.6663 1.44775C12.914 1.44775 13.1592 1.49653 13.3879 1.59129C13.6167 1.68605 13.8246 1.82494 13.9997 2.00004C14.1748 2.17513 14.3137 2.383 14.4084 2.61178C14.5032 2.84055 14.552 3.08575 14.552 3.33337C14.552 3.58099 14.5032 3.82619 14.4084 4.05497C14.3137 4.28374 14.1748 4.49161 13.9997 4.66671L5.33301 13.3334L1.99967 14.1667L2.83301 10.8334L11.333 2.00004Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Edit
                      </button>
                      <button className="dropdown-item delete" onClick={() => handleDeleteUser(user.id)}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M2 4H3.33333H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M5.33301 4.00004V2.66671C5.33301 2.31309 5.47348 1.97395 5.72353 1.7239C5.97358 1.47385 6.31272 1.33337 6.66634 1.33337H9.33301C9.68663 1.33337 10.0258 1.47385 10.2758 1.7239C10.5259 1.97395 10.6663 2.31309 10.6663 2.66671V4.00004M12.6663 4.00004V13.3334C12.6663 13.687 12.5259 14.0261 12.2758 14.2762C12.0258 14.5262 11.6866 14.6667 11.333 14.6667H4.66634C4.31272 14.6667 3.97358 14.5262 3.72353 14.2762C3.47348 14.0261 3.33301 13.687 3.33301 13.3334V4.00004H12.6663Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {activeConsoleTab !== 'users' && activeConsoleTab !== 'api-keys' && (
          <div className="console-content-header">
            <div className="content-title">
              <h2>{activeConsoleTab.charAt(0).toUpperCase() + activeConsoleTab.slice(1).replace('-', ' ')}</h2>
              <p className="subtitle">This section is under development</p>
            </div>
          </div>
        )}

        {activeConsoleTab === 'api-keys' && (
          <>
            <div className="console-content-header">
              <div className="content-title">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M15 9a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 12v6m-2.5-2.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div>
                  <h2>API Keys</h2>
                  <p className="subtitle">Manage API keys for {selectedBrand}</p>
                </div>
              </div>
              {!isCreatingKey && (
                <button className="btn-add-user" onClick={() => setIsCreatingKey(true)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Create API Key
                </button>
              )}
            </div>

            {isCreatingKey && (
              <div className="api-key-form">
                <h3>Create New API Key</h3>
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    placeholder="e.g., Production API Key"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Description (Optional)</label>
                  <textarea
                    placeholder="What will this API key be used for?"
                    value={newKeyDescription}
                    onChange={(e) => setNewKeyDescription(e.target.value)}
                    className="form-textarea"
                    rows="3"
                  />
                </div>
                <div className="form-actions">
                  <button className="btn-cancel" onClick={handleCancelCreateKey}>Cancel</button>
                  <button className="btn-create" onClick={handleCreateApiKey}>Create Key</button>
                </div>
              </div>
            )}

            {showGeneratedKey && generatedKey && (
              <div className="generated-key-modal">
                <div className="generated-key-content">
                  <div className="warning-icon">⚠️</div>
                  <h3>Save Your API Key</h3>
                  <p className="warning-text">
                    Make sure to copy your API key now. You won't be able to see it again!
                  </p>
                  <div className="key-display">
                    <code>{generatedKey}</code>
                    <button className="btn-copy" onClick={() => handleCopyKey(generatedKey)}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <rect x="5" y="5" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M3 11V3a1 1 0 011-1h8" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                      Copy
                    </button>
                  </div>
                  <button className="btn-done" onClick={() => setShowGeneratedKey(false)}>
                    I've saved my key
                  </button>
                </div>
              </div>
            )}

            {console.log('🔍 Debug - apiKeys.length:', apiKeys.length, 'isCreatingKey:', isCreatingKey, 'apiKeys:', apiKeys)}
            
            {apiKeys.length === 0 && !isCreatingKey ? (
              <div className="empty-state">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                  <path d="M32 24a8 8 0 11-16 0 8 8 0 0116 0z" stroke="currentColor" strokeWidth="2" />
                  <path d="M24 32v16m-6-6h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <h3>No API Keys Yet</h3>
                <p>Create your first API key to start integrating with the {selectedBrand} API</p>
              </div>
            ) : (
              <div className="api-keys-list">
                {apiKeys.map((apiKey) => (
                  <div key={apiKey.id} className="api-key-card">
                    <div className="api-key-header">
                      <div className="api-key-info">
                        <h4>{apiKey.name}</h4>
                        {apiKey.description && <p className="api-key-description">{apiKey.description}</p>}
                      </div>
                      <button 
                        className="btn-delete-key" 
                        onClick={() => handleDeleteApiKey(apiKey.id)}
                        title="Delete API key"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M2 4H3.33333H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M5.33301 4.00004V2.66671C5.33301 2.31309 5.47348 1.97395 5.72353 1.7239C5.97358 1.47385 6.31272 1.33337 6.66634 1.33337H9.33301C9.68663 1.33337 10.0258 1.47385 10.2758 1.7239C10.5259 1.97395 10.6663 2.31309 10.6663 2.66671V4.00004M12.6663 4.00004V13.3334C12.6663 13.687 12.5259 14.0261 12.2758 14.2762C12.0258 14.5262 11.6866 14.6667 11.333 14.6667H4.66634C4.31272 14.6667 3.97358 14.5262 3.72353 14.2762C3.47348 14.0261 3.33301 13.687 3.33301 13.3334V4.00004H12.6663Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                    <div className="api-key-details">
                      <div className="api-key-row">
                        <span className="label">Key:</span>
                        <div className="key-value">
                          <code>{maskApiKey(apiKey.key)}</code>
                        </div>
                      </div>
                      <div className="api-key-row">
                        <span className="label">Brand:</span>
                        <span className="value">{apiKey.brandName}</span>
                      </div>
                      <div className="api-key-row">
                        <span className="label">Created:</span>
                        <span className="value">{formatDate(apiKey.createdAt)}</span>
                      </div>
                      {apiKey.lastUsed && (
                        <div className="api-key-row">
                          <span className="label">Last Used:</span>
                          <span className="value">{formatDate(apiKey.lastUsed)}</span>
                        </div>
                      )}
                      {apiKey.expiresAt && (
                        <div className="api-key-row">
                          <span className="label">Expires At:</span>
                          <span className="value">{formatDate(apiKey.expiresAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <AddUserModal 
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onAddUsers={handleAddUsers}
      />

      <EditUserModal
        isOpen={isEditUserModalOpen}
        onClose={() => setIsEditUserModalOpen(false)}
        user={editingUser}
        onSave={handleSaveUserRole}
      />
    </div>
  );
}

export default Console;
