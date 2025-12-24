/**
 * Centralized API configuration utility
 * Automatically detects environment (localhost vs Vercel) and uses appropriate base URL
 */

/**
 * Get the API base URL based on environment
 * Priority:
 * 1. VITE_API_BASE_URL environment variable (explicit override)
 * 2. Auto-detect: if client is on Vercel, use Vercel server URL
 * 3. Default: localhost for local development
 */
export const getApiBaseUrl = () => {
  // Explicit override from environment variable
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Auto-detect: if we're on Vercel, use Vercel server URL
  const isVercel = import.meta.env.VITE_VERCEL === 'true' || 
                   window.location.hostname.includes('vercel.app');
  
  if (isVercel) {
    // Use the Vercel server URL from environment or default
    return import.meta.env.VITE_VERCEL_SERVER_URL || 'https://canvas-siau-server-dev.vercel.app';
  }

  // Default: localhost for local development
  return 'http://localhost:3000';
};

/**
 * Get the full API endpoint URL
 * @param {string} endpoint - API endpoint path (e.g., '/api/auth/signin')
 * @returns {string} Full URL
 */
export const getApiUrl = (endpoint) => {
  const baseUrl = getApiBaseUrl();
  // Ensure endpoint starts with /
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${path}`;
};

/**
 * Get the server base URL (for external scripts/embeds)
 * Dynamically detects environment: localhost vs production server
 */
export const getServerBaseUrl = () => {
  // Explicit override from environment variable
  if (import.meta.env.VITE_SERVER_BASE_URL) {
    return import.meta.env.VITE_SERVER_BASE_URL;
  }
  
  // Check if we're running on localhost (client-side detection)
  const isLocalhost = window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1' ||
                      window.location.hostname === '';
  
  // If running locally, use localhost server URL
  if (isLocalhost) {
    return import.meta.env.VITE_LOCAL_SERVER_URL || 'http://localhost:3000';
  }
  
  // Auto-detect: if we're on Vercel, use Vercel server URL
  const isVercel = import.meta.env.VITE_VERCEL === 'true' || 
                   window.location.hostname.includes('vercel.app');
  
  if (isVercel) {
    return import.meta.env.VITE_VERCEL_SERVER_URL || 'https://canvas-siau-server-dev.vercel.app';
  }

  // Default to production server URL
  return 'https://canvas-siau-server-dev.vercel.app';
};

// Export the base URL as a constant for convenience
export const API_BASE_URL = getApiBaseUrl();
export const SERVER_BASE_URL = getServerBaseUrl();

