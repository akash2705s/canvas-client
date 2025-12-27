import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddBrandModal from '../../components/Modals/AddBrandModal';
import CanvasInitScriptModal from '../../components/Modals/CanvasInitScriptModal';
import rokuLogo from '../../assets/Env/roku.svg';
import firetvLogo from '../../assets/Env/firetv.svg';
import vizioLogo from '../../assets/Env/vizio.svg';
import samsungLogo from '../../assets/Env/samsung.svg';
import lgLogo from '../../assets/Env/Lg.svg';
import codeIcon from '../../assets/code.png';
import scriptIcon from '../../assets/script.png';
import './Scripts.css';

function Scripts() {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState('OTT Studio');
  const [brands, setBrands] = useState(['OTT Studio', 'Origin', 'Freemovies+']);
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [isAddBrandModalOpen, setIsAddBrandModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('tv');
  const [selectedTVEnvironment, setSelectedTVEnvironment] = useState('roku');
  const [selectedVideoPlayer, setSelectedVideoPlayer] = useState('ROKU Video Node');
  const [isCanvasInitModalOpen, setIsCanvasInitModalOpen] = useState(false);
  const [isTVEnvironmentDropdownOpen, setIsTVEnvironmentDropdownOpen] = useState(false);
  const brandDropdownRef = useRef(null);
  const tvEnvironmentDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (brandDropdownRef.current && !brandDropdownRef.current.contains(event.target)) {
        setIsBrandDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const platforms = [
    { id: 'android', name: 'Android', icon: 'smartphone' },
    { id: 'ios', name: 'iOS', icon: 'smartphone' },
    { id: 'web', name: 'Web', icon: 'monitor' },
    { id: 'tv', name: 'Connected TV', icon: 'tv' }
  ];

  const tvEnvironments = [
    { id: 'roku', name: 'ROKU', logo: rokuLogo },
    { id: 'firetv', name: 'Fire TV', logo: firetvLogo },
    { id: 'vizio', name: 'VIZIO', logo: vizioLogo },
    { id: 'samsung', name: 'Samsung', logo: samsungLogo },
    { id: 'lg', name: 'LG', logo: lgLogo }
  ];

  const videoPlayers = {
    android: ['ExoPlayer', 'MediaPlayer', 'IMA SDK'],
    ios: ['AVPlayer', 'IMA SDK', 'VLCKit'],
    web: ['Video.js', 'Plyr', 'JW Player', 'Shaka Player'],
    tv: {
      roku: ['ROKU Video Node', 'ROKU SDK Player', 'BrightScript Video Component'],
      firetv: ['Fire TV Player', 'ExoPlayer', 'MediaPlayer'],
      vizio: ['VIZIO Player', 'Custom Player'],
      samsung: ['Samsung Tizen Player', 'Samsung SDK Player'],
      lg: ['LG webOS Player', 'LG SDK Player']
    }
  };

  const handleLogout = () => {
    navigate('/');
  };

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand);
    setIsBrandDropdownOpen(false);
  };

  const handleAddBrand = () => {
    setIsBrandDropdownOpen(false);
    setIsAddBrandModalOpen(true);
  };

  const handleCreateBrand = (brandName) => {
    if (brandName.trim() && !brands.includes(brandName.trim())) {
      setBrands([...brands, brandName.trim()]);
      setSelectedBrand(brandName.trim());
    }
  };

  const handlePlatformSelect = (platformId) => {
    setSelectedPlatform(platformId);
    if (platformId === 'tv') {
      setSelectedTVEnvironment('roku');
      setSelectedVideoPlayer(videoPlayers.tv.roku[0]);
    } else {
      setSelectedVideoPlayer(videoPlayers[platformId][0]);
    }
  };

  const handleTVEnvironmentSelect = (envId) => {
    setSelectedTVEnvironment(envId);
    if (selectedPlatform === 'tv' && videoPlayers.tv[envId]) {
      setSelectedVideoPlayer(videoPlayers.tv[envId][0]);
    }
  };

  const handleDownloadScripts = () => {
    setIsCanvasInitModalOpen(true);
  };

  const getPlatformIcon = (iconType) => {
    switch (iconType) {
      case 'smartphone':
        return (
          <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
            <rect x="14" y="6" width="20" height="36" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M14 10h20M14 38h20" stroke="currentColor" strokeWidth="2" />
            <circle cx="24" cy="40" r="1" fill="currentColor" />
          </svg>
        );
      case 'monitor':
        return (
          <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
            <rect x="6" y="10" width="36" height="24" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M18 34h12M24 34v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'tv':
        return (
          <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
            <rect x="8" y="12" width="32" height="24" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M18 8l6 4 6-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="38" cy="18" r="2" fill="currentColor" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="scripts-container">
      <header className="scripts-header">
        <div className="header-content">
          <div className="header-left">
            <div className="brand-selector" ref={brandDropdownRef}>
              <svg className="brand-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M2 7h16M7 2v16" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span className="brand-label">Brand:</span>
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
                  {brands.map((brand) => (
                    <button
                      key={brand}
                      className={`brand-dropdown-item ${selectedBrand === brand ? 'selected' : ''}`}
                      onClick={() => handleBrandSelect(brand)}
                    >
                      {brand}
                      {selectedBrand === brand && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M13.333 4L6 11.333L2.667 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  ))}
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
              className="tab-button"
              onClick={() => navigate('/listing')}
            >
              Interactive Ads
            </button>
            <button
              className="tab-button"
              onClick={() => navigate('/console')}
            >
              Console
            </button>
            <button
              className="tab-button active"
            >
              Scripts
            </button>
          </div>
          <div className="header-right">
            <button className="btn-icon" onClick={handleLogout}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="6" r="4" stroke="currentColor" strokeWidth="1.5" />
                <path d="M4 18a6 6 0 0112 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="scripts-main">
        <div className="download-scripts-section">
          <div className="platform-selection-container">
            <h1>Download Scripts</h1>
            <p className="section-subtitle">
              <img src={codeIcon} alt="code" style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', width: '16px', height: '16px' }} />
              Select your platform and video player to download the integration SDK
            </p>
            <div className="platform-section">
              <h3 className="section-label">Select Platform</h3>
              <div className="platform-grid">
                {platforms.map((platform) => (
                  <button
                    key={platform.id}
                    className={`platform-card ${selectedPlatform === platform.id ? 'selected' : ''}`}
                    onClick={() => handlePlatformSelect(platform.id)}
                  >
                    <div className="platform-icon">
                      {getPlatformIcon(platform.icon)}
                    </div>
                    <span className="platform-name">{platform.name}</span>
                    {selectedPlatform === platform.id && (
                      <div className="selected-indicator">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <circle cx="10" cy="10" r="10" fill="#3b82f6" />
                          <path d="M6 10l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {selectedPlatform === 'tv' && (
              <div className="tv-environment-section">
                <h3 className="section-label">Select TV Environment</h3>
                <div className="tv-environment-dropdown-wrapper" ref={tvEnvironmentDropdownRef}>
                  <button
                    type="button"
                    className="tv-environment-dropdown"
                    onClick={() => setIsTVEnvironmentDropdownOpen(!isTVEnvironmentDropdownOpen)}
                  >
                    <img
                      src={tvEnvironments.find(e => e.id === selectedTVEnvironment)?.logo}
                      alt={tvEnvironments.find(e => e.id === selectedTVEnvironment)?.name}
                      className="tv-environment-logo"
                    />
                    <span>{tvEnvironments.find(e => e.id === selectedTVEnvironment)?.name}</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginLeft: 'auto' }}>
                      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {isTVEnvironmentDropdownOpen && (
                    <div className="tv-environment-dropdown-menu">
                      {tvEnvironments.map((env) => (
                        <button
                          key={env.id}
                          type="button"
                          className={`tv-environment-dropdown-item ${selectedTVEnvironment === env.id ? 'selected' : ''}`}
                          onClick={() => {
                            handleTVEnvironmentSelect(env.id);
                            setIsTVEnvironmentDropdownOpen(false);
                          }}
                        >
                          <img src={env.logo} alt={env.name} className="tv-environment-logo" />
                          <span>{env.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="video-player-section">
              <h3 className="section-label">Select Video Player</h3>
              <select
                className="video-player-dropdown"
                value={selectedVideoPlayer}
                onChange={(e) => setSelectedVideoPlayer(e.target.value)}
              >
                {selectedPlatform === 'tv'
                  ? videoPlayers.tv[selectedTVEnvironment]?.map((player) => (
                    <option key={player} value={player}>{player}</option>
                  ))
                  : videoPlayers[selectedPlatform]?.map((player) => (
                    <option key={player} value={player}>{player}</option>
                  ))
                }
              </select>
            </div>

            <button className="btn-download-scripts" onClick={handleDownloadScripts}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2v9m0 0l3-3m-3 3L5 8M3 14h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Download Scripts
            </button>
          </div>

          <div className="sdk-information">
            <h3 className="sdk-title">
              <img src={scriptIcon} alt="script" style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', width: '18px', height: '18px' }} />
              SDK Information
            </h3>
            <div className="sdk-details">
              <div className="sdk-detail-item">
                <span className="detail-label">• Platform:</span>
                <span className="detail-value">{platforms.find(p => p.id === selectedPlatform)?.name}</span>
              </div>
              <div className="sdk-detail-item">
                <span className="detail-label">• Video Player:</span>
                <span className="detail-value">{selectedVideoPlayer}</span>
              </div>
            </div>
            <p className="sdk-description">
              The SDK package includes integration guides, sample code, and documentation to help you implement interactive ads in your application.
            </p>
          </div>
        </div>
      </main>

      <AddBrandModal
        isOpen={isAddBrandModalOpen}
        onClose={() => setIsAddBrandModalOpen(false)}
        onCreate={handleCreateBrand}
      />

      <CanvasInitScriptModal
        isOpen={isCanvasInitModalOpen}
        onClose={() => setIsCanvasInitModalOpen(false)}
        platform={selectedPlatform}
        tvEnvironment={selectedPlatform === 'tv' ? selectedTVEnvironment : null}
        videoPlayer={selectedVideoPlayer}
      />
    </div>
  );
}

export default Scripts;
