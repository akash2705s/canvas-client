import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { getAuthToken } from '../utils/auth';
import { getApiUrl } from '../utils/api';
import './Configuration.css';

function Configuration() {
  const [selectedBrand, setSelectedBrand] = useState('OTT Studio');
  const [activeTab, setActiveTab] = useState('ad-placement');
  const [isLoading, setIsLoading] = useState(false);  // Changed from true to false
  const [isSaving, setIsSaving] = useState(false);

  // Ad Placement Settings
  const [preRollEnabled, setPreRollEnabled] = useState(true);
  const [preRollFrequency, setPreRollFrequency] = useState(100);
  const [midRollEnabled, setMidRollEnabled] = useState(true);
  const [midRollInterval, setMidRollInterval] = useState(600); // seconds
  const [midRollMaxAds, setMidRollMaxAds] = useState(3);
  const [postRollEnabled, setPostRollEnabled] = useState(false);
  const [pauseRollEnabled, setPauseRollEnabled] = useState(true);

  // Targeting
  const [geoTargeting, setGeoTargeting] = useState([]);
  const [deviceTargeting, setDeviceTargeting] = useState(['mobile', 'tablet', 'desktop', 'tv']);
  const [contentRating, setContentRating] = useState(['G', 'PG', 'PG-13', 'R']);
  const [timeTargeting, setTimeTargeting] = useState('all-day');

  // Playback Settings
  const [skipEnabled, setSkipEnabled] = useState(true);
  const [skipDelay, setSkipDelay] = useState(5); // seconds
  const [autoPlay, setAutoPlay] = useState(true);
  const [volume, setVolume] = useState(80);
  const [muteOnStart, setMuteOnStart] = useState(false);

  // Fetch ad configuration on component mount
  useEffect(() => {
    fetchAdConfiguration();
  }, []);

  const fetchAdConfiguration = async () => {
    console.log('🟢 Fetching ad configuration on mount...');
    setIsLoading(true);
    const token = getAuthToken();
    
    console.log('🟢 Token:', token ? 'Found' : 'Not found');
    console.log('🟢 API URL:', getApiUrl('/api/adconfig'));
    
    if (!token) {
      console.warn('⚠️  No authentication token found - using default values');
      // Don't alert on initial load, just use defaults
      setIsLoading(false);
      return;
    }

    try {
      console.log('🟢 Sending GET request...');
      const response = await fetch(getApiUrl('/api/adconfig'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('🟢 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response error:', errorText);
        throw new Error(`Failed to fetch ad configuration: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Ad configuration loaded:', data);

      // Load configuration data into state
      if (data) {
        // Brand
        if (data.brandName) setSelectedBrand(data.brandName);

        // Ad Placement
        if (data.adPlacement) {
          const { preRoll, midRoll, postRoll, pauseRoll } = data.adPlacement;
          if (preRoll) {
            setPreRollEnabled(preRoll.enabled ?? true);
            setPreRollFrequency(preRoll.frequency ?? 100);
          }
          if (midRoll) {
            setMidRollEnabled(midRoll.enabled ?? true);
            setMidRollInterval(midRoll.interval ?? 600);
            setMidRollMaxAds(midRoll.maxAds ?? 3);
          }
          if (postRoll) {
            setPostRollEnabled(postRoll.enabled ?? false);
          }
          if (pauseRoll) {
            setPauseRollEnabled(pauseRoll.enabled ?? true);
          }
        }

        // Targeting
        if (data.targeting) {
          const { geo, devices, contentRating: rating, timeTargeting: time } = data.targeting;
          if (geo) setGeoTargeting(geo);
          if (devices) setDeviceTargeting(devices);
          if (rating) setContentRating(rating);
          if (time) setTimeTargeting(time);
        }

        // Playback
        if (data.playback) {
          const { skipEnabled: skip, skipDelay: delay, autoPlay: auto, volume: vol, muteOnStart: mute } = data.playback;
          if (skip !== undefined) setSkipEnabled(skip);
          if (delay !== undefined) setSkipDelay(delay);
          if (auto !== undefined) setAutoPlay(auto);
          if (vol !== undefined) setVolume(vol);
          if (mute !== undefined) setMuteOnStart(mute);
        }
      }
      
    } catch (error) {
      console.error('Error fetching ad configuration:', error);
      // Don't show alert on initial load failure, just use defaults
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrandChange = (brandName) => {
    setSelectedBrand(brandName);
  };

  const handleSaveConfiguration = async () => {
    console.log('🔵 Save button clicked!');
    setIsSaving(true);
    const token = getAuthToken();
    
    console.log('🔵 Token:', token ? 'Found' : 'Not found');
    console.log('🔵 API URL:', getApiUrl('/api/adconfig'));
    
    if (!token) {
      console.error('❌ No authentication token found');
      alert('Authentication required. Please log in again.');
      setIsSaving(false);
      return;
    }

    // Get brandId from localStorage
    const brandId = localStorage.getItem('defaultBrandId');
    console.log('🔵 Brand ID:', brandId || 'Not found');

    const config = {
      brandId: brandId || null,  // ✅ Added brandId
      brandName: selectedBrand,
      adPlacement: {
        preRoll: { enabled: preRollEnabled, frequency: preRollFrequency },
        midRoll: { enabled: midRollEnabled, interval: midRollInterval, maxAds: midRollMaxAds },
        postRoll: { enabled: postRollEnabled },
        pauseRoll: { enabled: pauseRollEnabled }
      },
      targeting: {
        geo: geoTargeting,
        devices: deviceTargeting,
        contentRating,
        timeTargeting
      },
      playback: {
        skipEnabled,
        skipDelay,
        autoPlay,
        volume,
        muteOnStart
      }
    };
    
    console.log('🔵 Configuration to save:', config);

    try {
      console.log('🔵 Sending POST request...');
      const response = await fetch(getApiUrl('/api/adconfig'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(config)
      });

      console.log('🔵 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response error:', errorText);
        throw new Error(`Failed to save configuration: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Configuration saved successfully:', data);
      alert('Configuration saved successfully!');
      
    } catch (error) {
      console.error('❌ Error saving configuration:', error);
      alert(`Failed to save configuration: ${error.message}`);
    } finally {
      setIsSaving(false);
      console.log('🔵 Save operation completed');
    }
  };

  return (
    <div className="configuration-container">
      <Header 
        activeTab="configuration" 
        selectedBrand={selectedBrand}
        onBrandChange={handleBrandChange}
      />

      <div className="configuration-content">
        <div className="configuration-header">
          <div>
            <h1>Ad Configuration</h1>
            <p className="configuration-subtitle">Configure ad serving rules and playback settings</p>
          </div>
          <button 
            className="btn-save-config" 
            onClick={handleSaveConfiguration}
            disabled={isSaving}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15.833 17.5H4.167A1.667 1.667 0 0 1 2.5 15.833V4.167A1.667 1.667 0 0 1 4.167 2.5h8.333L17.5 7.5v8.333a1.667 1.667 0 0 1-1.667 1.667z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14.167 17.5v-6.667H5.833V17.5M5.833 2.5v5h6.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>

        <div className="configuration-tabs">
          <button 
            className={`config-tab ${activeTab === 'ad-placement' ? 'active' : ''}`}
            onClick={() => setActiveTab('ad-placement')}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M6 2v14M2 6h14M2 12h14" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            Ad Placement
          </button>
          <button 
            className={`config-tab ${activeTab === 'targeting' ? 'active' : ''}`}
            onClick={() => setActiveTab('targeting')}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="9" cy="9" r="1" fill="currentColor"/>
            </svg>
            Targeting
          </button>
          <button 
            className={`config-tab ${activeTab === 'playback' ? 'active' : ''}`}
            onClick={() => setActiveTab('playback')}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M6 4.5l8 4.5-8 4.5V4.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            Playback
          </button>
        </div>

        <div className="configuration-panels">
          {isLoading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#666' }}>
              <p>Loading configuration...</p>
            </div>
          ) : (
            <>
          {/* Ad Placement Panel */}
          {activeTab === 'ad-placement' && (
            <div className="config-panel">
              <div className="config-section">
                <div className="section-header">
                  <h2>Pre-Roll Ads</h2>
                  <p>Ads shown before content starts</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={preRollEnabled}
                        onChange={(e) => setPreRollEnabled(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Enable Pre-Roll Ads</span>
                    </label>
                  </div>
                  {preRollEnabled && (
                    <div className="config-group">
                      <label>Frequency</label>
                      <div className="slider-group">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={preRollFrequency}
                          onChange={(e) => setPreRollFrequency(Number(e.target.value))}
                          className="config-slider"
                        />
                        <span className="slider-value">{preRollFrequency}%</span>
                      </div>
                      <small>Percentage of sessions that will see pre-roll ads</small>
                    </div>
                  )}
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Mid-Roll Ads</h2>
                  <p>Ads shown during content playback</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={midRollEnabled}
                        onChange={(e) => setMidRollEnabled(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Enable Mid-Roll Ads</span>
                    </label>
                  </div>
                  {midRollEnabled && (
                    <>
                      <div className="config-group">
                        <label>Time Interval</label>
                        <div className="input-with-unit">
                          <input 
                            type="number" 
                            min="60" 
                            max="1800"
                            value={midRollInterval}
                            onChange={(e) => setMidRollInterval(Number(e.target.value))}
                            className="config-input"
                          />
                          <span className="input-unit">seconds</span>
                        </div>
                        <small>Time between mid-roll ad breaks (10-30 minutes recommended)</small>
                      </div>
                      <div className="config-group">
                        <label>Maximum Ads Per Session</label>
                        <input 
                          type="number" 
                          min="1" 
                          max="10"
                          value={midRollMaxAds}
                          onChange={(e) => setMidRollMaxAds(Number(e.target.value))}
                          className="config-input"
                        />
                        <small>Maximum number of mid-roll ad breaks in one viewing session</small>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Post-Roll Ads</h2>
                  <p>Ads shown after content ends</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={postRollEnabled}
                        onChange={(e) => setPostRollEnabled(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Enable Post-Roll Ads</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Pause-Roll Ads</h2>
                  <p>Ads shown when user pauses content</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={pauseRollEnabled}
                        onChange={(e) => setPauseRollEnabled(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Enable Pause-Roll Ads</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Targeting Panel */}
          {activeTab === 'targeting' && (
            <div className="config-panel">
              <div className="config-section">
                <div className="section-header">
                  <h2>Device Targeting</h2>
                  <p>Select which devices should display ads</p>
                </div>
                <div className="section-content">
                  <div className="checkbox-group">
                    {['mobile', 'tablet', 'desktop', 'tv'].map((device) => (
                      <label key={device} className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={deviceTargeting.includes(device)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setDeviceTargeting([...deviceTargeting, device]);
                            } else {
                              setDeviceTargeting(deviceTargeting.filter(d => d !== device));
                            }
                          }}
                        />
                        <span className="capitalize">{device}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Content Rating</h2>
                  <p>Target ads based on content rating</p>
                </div>
                <div className="section-content">
                  <div className="checkbox-group">
                    {['G', 'PG', 'PG-13', 'R', 'NC-17'].map((rating) => (
                      <label key={rating} className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={contentRating.includes(rating)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setContentRating([...contentRating, rating]);
                            } else {
                              setContentRating(contentRating.filter(r => r !== rating));
                            }
                          }}
                        />
                        <span>{rating}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Time Targeting</h2>
                  <p>Schedule when ads should be displayed</p>
                </div>
                <div className="section-content">
                  <div className="radio-group">
                    {[
                      { value: 'all-day', label: 'All Day' },
                      { value: 'business-hours', label: 'Business Hours (9 AM - 5 PM)' },
                      { value: 'peak-hours', label: 'Peak Hours (6 PM - 11 PM)' },
                      { value: 'custom', label: 'Custom Schedule' }
                    ].map((option) => (
                      <label key={option.value} className="radio-label">
                        <input 
                          type="radio" 
                          name="timeTargeting"
                          value={option.value}
                          checked={timeTargeting === option.value}
                          onChange={(e) => setTimeTargeting(e.target.value)}
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Geographic Targeting</h2>
                  <p>Target specific regions or countries</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <select className="config-select" multiple size="5">
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>Canada</option>
                      <option>Australia</option>
                      <option>Germany</option>
                      <option>France</option>
                      <option>India</option>
                      <option>Japan</option>
                    </select>
                    <small>Hold Ctrl/Cmd to select multiple countries</small>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Playback Panel */}
          {activeTab === 'playback' && (
            <div className="config-panel">
              <div className="config-section">
                <div className="section-header">
                  <h2>Skip Settings</h2>
                  <p>Configure skip button behavior</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={skipEnabled}
                        onChange={(e) => setSkipEnabled(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Allow Skip</span>
                    </label>
                  </div>
                  {skipEnabled && (
                    <div className="config-group">
                      <label>Skip Delay</label>
                      <div className="input-with-unit">
                        <input 
                          type="number" 
                          min="0" 
                          max="30"
                          value={skipDelay}
                          onChange={(e) => setSkipDelay(Number(e.target.value))}
                          className="config-input"
                        />
                        <span className="input-unit">seconds</span>
                      </div>
                      <small>Time before skip button appears (0-30 seconds)</small>
                    </div>
                  )}
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Playback Controls</h2>
                  <p>Configure ad playback behavior</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={autoPlay}
                        onChange={(e) => setAutoPlay(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Auto-Play</span>
                    </label>
                    <small>Automatically start playing ads</small>
                  </div>
                  <div className="config-group">
                    <label className="toggle-label">
                      <input 
                        type="checkbox" 
                        checked={muteOnStart}
                        onChange={(e) => setMuteOnStart(e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-slider"></span>
                      <span>Mute on Start</span>
                    </label>
                    <small>Start ads with audio muted</small>
                  </div>
                </div>
              </div>

              <div className="config-section">
                <div className="section-header">
                  <h2>Volume Settings</h2>
                  <p>Set default volume level</p>
                </div>
                <div className="section-content">
                  <div className="config-group">
                    <label>Default Volume</label>
                    <div className="slider-group">
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="config-slider"
                      />
                      <span className="slider-value">{volume}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Configuration;
