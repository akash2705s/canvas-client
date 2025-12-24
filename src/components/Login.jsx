import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiUrl } from '../utils/api';
import logo from '../assets/logo.svg';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
      // User is already logged in, redirect to listing
      navigate('/listing');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isSignup) {
      // Signup validation
      if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      await handleSignup();
    } else {
      // Login
      await handleSignin();
    }
  };

  const handleSignup = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch(getApiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
      }

      // Store user data and token
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }
      if (data.user) {
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        // Store default brand ID if available
        if (data.user.defaultBrandId) {
          localStorage.setItem('defaultBrandId', data.user.defaultBrandId);
        }
      }

      alert('Account created successfully!');
      
      // Navigate to listing page after successful signup
      navigate('/listing');
      
    } catch (error) {
      console.error('Signup error:', error);
      alert(error.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignin = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch(getApiUrl('/api/auth/signin'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Signin failed');
      }

      // Store user data and token
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }
      if (data.user) {
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        // Store default brand ID if available
        if (data.user.defaultBrandId) {
          localStorage.setItem('defaultBrandId', data.user.defaultBrandId);
        }
      }

      console.log('Login successful:', { user: data.user });
      
      // Navigate to listing page after successful login
      navigate('/listing');
      
    } catch (error) {
      console.error('Signin error:', error);
      alert(error.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log('Google login clicked');
    // Navigate to listing page after Google login
    navigate('/listing');
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <img src={logo} alt="Canvas" className="logo" />
      </div>

      <div className="login-form-container">
        <h2>{isSignup ? 'Create your account' : 'Sign in to your account'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <div className="input-wrapper">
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
              <input
                type="email"
                id="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect
                  x="3"
                  y="8"
                  width="14"
                  height="9"
                  rx="1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M6 8V6a4 4 0 018 0v2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder={isSignup ? 'Create a password' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M2 2l16 16M6.71 6.71A6 6 0 0117 10M10 3C5 3 2 10 2 10s.9 2.1 2.29 3.71"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M2 10s3-7 8-7 8 7 8 7-3 7-8 7-8-7-8-7z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {isSignup && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper">
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect
                    x="3"
                    y="8"
                    width="14"
                    height="9"
                    rx="1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M6 8V6a4 4 0 018 0v2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path
                        d="M2 2l16 16M6.71 6.71A6 6 0 0117 10M10 3C5 3 2 10 2 10s.9 2.1 2.29 3.71"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path
                        d="M2 10s3-7 8-7 8 7 8 7-3 7-8 7-8-7-8-7z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {!isSignup && (
            <div className="form-options">
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="checkbox-label">Remember me</span>
              </label>
              <a href="#" className="forgot-password">
                Forgot password?
              </a>
            </div>
          )}

          <button type="submit" className="signin-button" disabled={isLoading}>
            {isLoading ? (
              <>
                <svg className="spinner" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="50.27 50.27" strokeDashoffset="12.5"/>
                </svg>
                {isSignup ? 'Creating account...' : 'Signing in...'}
              </>
            ) : (
              isSignup ? 'Sign up' : 'Sign in'
            )}
          </button>
        </form>

        <div className="divider">
          <span>Or continue with</span>
        </div>

        <button className="google-button" onClick={handleGoogleLogin}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M18 10.2c0-.7-.1-1.4-.2-2H10v3.8h4.5c-.2 1-.8 1.9-1.7 2.5v2h2.7c1.6-1.5 2.5-3.6 2.5-6.3z"
              fill="#4285F4"
            />
            <path
              d="M10 18c2.4 0 4.5-.8 6-2.2l-2.7-2c-.8.5-1.8.9-3.3.9-2.5 0-4.7-1.7-5.4-4H1.8v2.1C3.3 15.8 6.5 18 10 18z"
              fill="#34A853"
            />
            <path
              d="M4.6 10.7c-.4-1.1-.4-2.4 0-3.5V5.1H1.8c-1.2 2.4-1.2 5.3 0 7.7l2.8-2.1z"
              fill="#FBBC04"
            />
            <path
              d="M10 4.1c1.3 0 2.5.5 3.4 1.3l2.5-2.5C14.5 1.3 12.4.5 10 .5 6.5.5 3.3 2.7 1.8 5.7l2.8 2.1C5.3 5.8 7.5 4.1 10 4.1z"
              fill="#EA4335"
            />
          </svg>
          Google
        </button>

        <div className="signup-link">
          {isSignup ? (
            <>
              Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); toggleMode(); }}>Sign in</a>
            </>
          ) : (
            <>
              Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); toggleMode(); }}>Sign up</a>
            </>
          )}
        </div>
      </div>

      <div className="footer">© 2025 Canvas. All rights reserved.</div>
    </div>
  );
}

export default Login;
