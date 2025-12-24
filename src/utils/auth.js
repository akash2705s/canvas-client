// Authentication utility functions

/**
 * Store authentication token in localStorage
 * @param {string} token - JWT token
 */
export const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

/**
 * Get authentication token from localStorage
 * @returns {string|null} JWT token or null if not found
 */
export const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Remove authentication token from localStorage
 */
export const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

/**
 * Store user data in localStorage
 * @param {object} user - User object
 */
export const setUserData = (user) => {
  localStorage.setItem('userData', JSON.stringify(user));
};

/**
 * Get user data from localStorage
 * @returns {object|null} User object or null if not found
 */
export const getUserData = () => {
  const userData = localStorage.getItem('userData');
  return userData ? JSON.parse(userData) : null;
};

/**
 * Remove user data from localStorage
 */
export const removeUserData = () => {
  localStorage.removeItem('userData');
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token
 */
export const isAuthenticated = () => {
  return !!getAuthToken();
};

/**
 * Clear all authentication data (logout)
 */
export const clearAuth = () => {
  removeAuthToken();
  removeUserData();
  removeDefaultBrandId();
  removeDefaultBrandName();
};

/**
 * Store default brand ID in localStorage
 * @param {string} brandId - Default brand ID
 */
export const setDefaultBrandId = (brandId) => {
  localStorage.setItem('defaultBrandId', brandId);
};

/**
 * Get default brand ID from localStorage
 * @returns {string|null} Brand ID or null if not found
 */
export const getDefaultBrandId = () => {
  return localStorage.getItem('defaultBrandId');
};

/**
 * Remove default brand ID from localStorage
 */
export const removeDefaultBrandId = () => {
  localStorage.removeItem('defaultBrandId');
};

/**
 * Store default brand name in localStorage
 * @param {string} brandName - Default brand name
 */
export const setDefaultBrandName = (brandName) => {
  localStorage.setItem('defaultBrandName', brandName);
};

/**
 * Get default brand name from localStorage
 * @returns {string|null} Brand name or null if not found
 */
export const getDefaultBrandName = () => {
  return localStorage.getItem('defaultBrandName');
};

/**
 * Remove default brand name from localStorage
 */
export const removeDefaultBrandName = () => {
  localStorage.removeItem('defaultBrandName');
};

/**
 * Get authorization header for API requests
 * @returns {object} Headers object with Authorization
 */
export const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};
