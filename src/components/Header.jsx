import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAuth } from '../utils/auth';
import './Header.css';

function Header({
  activeTab = 'interactive-ads',
  selectedBrand,
  onBrandChange,
  brands = [],
  onAddBrand,
  onShowBrandScript,
  brandScriptDisabled = false,
}) {
  const navigate = useNavigate();
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const brandDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (brandDropdownRef.current && !brandDropdownRef.current.contains(event.target)) {
        setIsBrandDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    setIsProfileDropdownOpen(false);
    navigate('/profile');
  };

  const handleGetVast = () => {
    navigate('/scripts');
  };

  const handleSignOut = () => {
    clearAuth();
    setIsProfileDropdownOpen(false);
    navigate('/');
  };

  const handleBrandSelect = (brandName) => {
    if (onBrandChange) {
      onBrandChange(brandName);
    }
    setIsBrandDropdownOpen(false);
  };

  const handleAddBrand = () => {
    setIsBrandDropdownOpen(false);
    if (onAddBrand) {
      onAddBrand();
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <div className="brand-selector" ref={brandDropdownRef}>
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clip-path="url(#clip0_121_1004)">
                  <path d="M5.3125 19.4792V3.54167C5.3125 3.07201 5.49907 2.62159 5.83117 2.2895C6.16326 1.9574 6.61368 1.77083 7.08333 1.77083H14.1667C14.6363 1.77083 15.0867 1.9574 15.4188 2.2895C15.7509 2.62159 15.9375 3.07201 15.9375 3.54167V19.4792H5.3125Z" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M5.31248 10.625H3.54165C3.07199 10.625 2.62157 10.8116 2.28948 11.1437C1.95738 11.4758 1.77081 11.9262 1.77081 12.3958V17.7083C1.77081 18.178 1.95738 18.6284 2.28948 18.9605C2.62157 19.2926 3.07199 19.4792 3.54165 19.4792H5.31248" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M15.9375 7.96875H17.7083C18.178 7.96875 18.6284 8.15532 18.9605 8.48742C19.2926 8.81951 19.4792 9.26993 19.4792 9.73959V17.7083C19.4792 18.178 19.2926 18.6284 18.9605 18.9605C18.6284 19.2926 18.178 19.4792 17.7083 19.4792H15.9375" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M8.85419 5.3125H12.3959" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M8.85419 8.85417H12.3959" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M8.85419 12.3958H12.3959" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M8.85419 15.9375H12.3959" stroke="#C27AFF" stroke-width="1.77083" stroke-linecap="round" stroke-linejoin="round" />
                </g>
                <defs>
                  <clipPath id="clip0_121_1004">
                    <rect width="21.25" height="21.25" fill="white" />
                  </clipPath>
                </defs>
              </svg>

              <span className="brand-label">Client:</span>
              <button
                className="brand-dropdown-btn"
                onClick={() => setIsBrandDropdownOpen(!isBrandDropdownOpen)}
              >
                {selectedBrand}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {isBrandDropdownOpen && (
                <div className="brand-dropdown-menu">
                  {brands.length === 0 ? (
                    <div className="brand-dropdown-item disabled">
                      No brands available
                    </div>
                  ) : (
                    brands.map((brand) => {
                      const brandName = brand.name || brand;
                      const brandKey = brand._id || brandName;
                      return (
                        <button
                          key={brandKey}
                          className={`brand-dropdown-item ${selectedBrand === brandName ? 'selected' : ''}`}
                          onClick={() => handleBrandSelect(brandName)}
                        >
                          {brandName}
                          {selectedBrand === brandName && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M13.333 4L6 11.333L2.667 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>
                      );
                    })
                  )}
                  <div className="brand-dropdown-divider"></div>
                  <button className="brand-dropdown-item add-brand" onClick={handleAddBrand}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3.333v9.334M3.333 8h9.334" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Add Brand
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="header-center">
            <button
              className={`tab-button ${activeTab === 'interactive-ads' ? 'active' : ''}`}
              onClick={() => navigate('/listing')}
            >
              Campaigns
            </button>
            <button
              className={`tab-button ${activeTab === 'configuration' ? 'active' : ''}`}
              onClick={() => navigate('/configuration')}
            >
              Configuration
            </button>
            <button
              className={`tab-button ${activeTab === 'console' ? 'active' : ''}`}
              onClick={() => navigate('/console')}
            >
              Console
            </button>
          </div>
          <div className="header-right">
            {onShowBrandScript && (
              <button
                className="btn-brand-script"
                onClick={onShowBrandScript}
                disabled={brandScriptDisabled}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 3h10v10H3z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M5 5l6 6M11 5L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Brand Script
              </button>
            )}
            <button className="btn-get-vast" onClick={handleGetVast}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 3h12M2 8h12M2 13h12M5 3v10M11 3v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              Get Vast
            </button>
            <div className="profile-selector" ref={profileDropdownRef}>
              <button
                className="btn-icon"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M4 18a6 6 0 0112 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>

              {isProfileDropdownOpen && (
                <div className="profile-dropdown-menu">
                  <button className="profile-dropdown-item" onClick={handleProfileClick}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 8a3 3 0 100-6 3 3 0 000 6zM3 14c0-2.209 2.239-4 5-4s5 1.791 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Profile
                  </button>
                  <button className="profile-dropdown-item sign-out" onClick={handleSignOut}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M6 14H3.333A1.333 1.333 0 012 12.667V3.333A1.333 1.333 0 013.333 2H6M10.667 11.333L14 8M14 8L10.667 4.667M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default Header;
