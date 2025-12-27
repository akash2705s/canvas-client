import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LBannerEditor from '../../components/Editor/LBannerEditor';
import CornerBannerEditor from '../../components/Editor/CornerBannerEditor';
import FullPageAdEditor from '../../components/Editor/FullPageAdEditor';
import { getApiUrl } from '../../utils/api';
import './Editor.css';

function Editor() {
  const navigate = useNavigate();
  const location = useLocation();
  const [elementName, setElementName] = useState('');
  const [elementType, setElementType] = useState('');
  const [elementId, setElementId] = useState('');
  const [selectedBrand] = useState('OTT Studio');
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [mainVideoUrl, setMainVideoUrl] = useState('');

  // L-Banner State - using minimal structure
  const [lBannerData, setLBannerData] = useState({
    meta: {
      id: '',
      brandId: 'brand_ottStudio',
      title: '',
      elementType: 'l-banner',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'user_123'
    },
    configuration: {
      mainVideoUrl: '',
      layout: {
        position: 'left-bottom',
        mode: 'standard',
        segments: [
          {
            id: 'segment1',
            width: 250,
            height: 400,
            position: 'left'
          },
          {
            id: 'segment2',
            width: 400,
            height: 120,
            position: 'bottom'
          }
        ]
      },
      content: {
        type: 'multi-segment',
        elements: [
          {
            id: 'segment1',
            segmentId: 'segment1',
            type: 'image',
            backgroundColor: '#6366f1',
            media: {
              url: ''
            },
            button: {
              enabled: false,
              label: '',
              url: '',
              position: {
                x: 60,
                y: 640,
                width: 140,
                height: 60
              }
            }
          },
          {
            id: 'segment2',
            segmentId: 'segment2',
            type: 'image',
            backgroundColor: '#1a1f2e',
            media: {
              url: ''
            },
            button: {
              enabled: false,
              label: '',
              url: '',
              position: {
                x: 60,
                y: 640,
                width: 140,
                height: 60
              }
            }
          }
        ]
      },
      animation: {
        entrance: {
          type: 'slide',
          duration: 0.5
        }
      },
      behavior: {
        display: {
          showCloseButton: true
        },
        showBannersOnPause: true
      },
      interactiveHorizontal: {
        enabled: true,
        defaultIndex: 0,
        navigation: {
          direction: 'ltr',
          order: 'sequential',
          wrap: true
        },
        fallbackImageUrl: '',
        buttons: {
          leftId: 'segment2-nav-left',
          rightId: 'segment2-nav-right',
          left: {
            label: 'Left',
            position: { x: 40, y: 900, width: 140, height: 50 }
          },
          right: {
            label: 'Right',
            position: { x: 200, y: 900, width: 140, height: 50 }
          }
        },
        creatives: [
          {
            id: 'creative_left',
            index: 0,
            direction: 'left',
            imageUrl: '',
            tracking: {}
          },
          {
            id: 'creative_right',
            index: 1,
            direction: 'right',
            imageUrl: '',
            tracking: {}
          }
        ]
      },
      vast: {
        display: {
          startOffset: '00:00:03',
          endOffset: '00:00:13'
        },
        video: {
          clickThrough: '',
          duration: '00:01:00'
        }
      }
    }
  });

  // Corner Banner Data
  const [cornerBannerData, setCornerBannerData] = useState({
    meta: {
      id: '',
      brandId: selectedBrand,
      title: '',
      type: 'corner-banner',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      lastModifiedBy: 'current-user'
    },
    configuration: {
      layout: {
        position: 'top-right',
        dimensions: {
          width: 300,
          height: 250
        }
      },
      content: {
        style: 'standard',
        type: 'image',
        mediaSource: '',
        uploadedMedia: null,
        showButton: false,
        redirectionUrl: '',
        cornerImage: {
          enabled: false,
          url: '',
          uploadedMedia: null
        }
      },
      animation: {
        type: 'slide',
        duration: 0.5
      },
      behavior: {
        showCloseButton: true
      }
    }
  });

  // Full Page Ad Data
  const [fullPageAdData, setFullPageAdData] = useState({
    meta: {
      id: '',
      brandId: selectedBrand,
      title: '',
      type: 'full-page-ad',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      lastModifiedBy: 'current-user'
    },
    configuration: {
      content: {
        type: 'image',
        mediaSource: '',
        uploadedMedia: null,
        backgroundColor: '#000000',
        overlayOpacity: 0.8,
        showCloseButton: true,
        closeButtonPosition: 'top-right',
        headline: '',
        description: '',
        ctaButton: {
          show: false,
          text: 'Learn More',
          color: '#10b981',
          url: ''
        }
      },
      animation: {
        type: 'fade',
        duration: 0.3
      },
      behavior: {
        dismissOnClick: false,
        dismissDelay: 0,
        showCountdown: false
      }
    }
  });

  useEffect(() => {
    if (location.state) {
      const elementName = location.state.elementName || '';
      const elementType = location.state.elementType || '';
      const elementId = location.state.elementId || '';
      const elementData = location.state.elementData;

      setElementName(elementName);
      setElementType(elementType);
      setElementId(elementId);

      // Priority 1: If elementData is provided (newly created), use it directly
      if (elementData) {
        loadElementDataFromState(elementData, elementType);
      }
      // Priority 2: If elementId exists but no data, fetch from API (existing element)
      else if (elementId) {
        fetchElementDetails(elementId, elementType);
      }
      // Priority 3: No ID and no data, initialize new element
      else {
        initializeNewElement(elementType, elementName);
      }
    }
  }, [location.state]);

  // Fetch element details from API
  const fetchElementDetails = async (elementId, elementType) => {
    const token = localStorage.getItem('authToken');

    if (!token) {
      console.error('No authentication token found');
      alert('Authentication required. Please log in again.');
      return;
    }

    try {
      console.log(`Fetching element details for ID: ${elementId}`);

      const response = await fetch(getApiUrl(`/api/elements/${elementId}`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch element: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Element details received:', data);

      // Load the fetched data into appropriate state based on element type
      loadElementDataFromAPI(data, elementType);

    } catch (error) {
      console.error('Error fetching element details:', error);
      alert(`Failed to load element: ${error.message}`);
    }
  };

  // Helper to check if element type is L-banner (handles subtypes)
  const isLBannerType = (type) => {
    return type === 'l-banner' || (typeof type === 'string' && type.startsWith('l-banner-'));
  };

  // Load element data from API response
  const loadElementDataFromAPI = (apiData, elementType) => {
    // API might return data in different structures, handle both:
    // 1. { element: { meta, configuration } }
    // 2. { meta, configuration }
    // 3. { data: { meta, configuration } }

    const elementData = apiData.element || apiData.data || apiData;

    if (isLBannerType(elementType)) {
      setLBannerData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    } else if (elementType === 'corner-banner') {
      setCornerBannerData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    } else if (elementType === 'full-page-ad') {
      setFullPageAdData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    }
  };

  // Load element data from location.state (fallback)
  const loadElementDataFromState = (elementData, elementType) => {
    if (isLBannerType(elementType)) {
      setLBannerData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    } else if (elementType === 'corner-banner') {
      setCornerBannerData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    } else if (elementType === 'full-page-ad') {
      setFullPageAdData(elementData);
      setMainVideoUrl(elementData.configuration?.mainVideoUrl || '');
    }
  };

  // Initialize new element with default structure
  const initializeNewElement = (elementType, elementName) => {
    if (isLBannerType(elementType)) {
      const defaultVideoUrl = '';
      setLBannerData(prev => ({
        ...prev,
        meta: {
          ...prev.meta,
          id: `elem_lb_${Date.now()}`,
          title: elementName || 'New L-Banner',
          elementType: elementType || 'l-banner'
        },
        configuration: {
          ...prev.configuration,
          layout: {
            ...prev.configuration.layout,
            position: elementType === 'l-banner-left-bottom' ? 'left-bottom' : prev.configuration.layout.position
          },
          mainVideoUrl: defaultVideoUrl
        }
      }));
      setMainVideoUrl(defaultVideoUrl);
    } else if (elementType === 'corner-banner') {
      setCornerBannerData(prev => ({
        ...prev,
        meta: {
          ...prev.meta,
          id: `elem_cb_${Date.now()}`,
          title: elementName || 'New Corner Banner'
        },
        configuration: {
          ...prev.configuration,
          mainVideoUrl: ''
        }
      }));
      setMainVideoUrl('');
    } else if (elementType === 'full-page-ad') {
      setFullPageAdData(prev => ({
        ...prev,
        meta: {
          ...prev.meta,
          id: `elem_fpa_${Date.now()}`,
          title: elementName || 'New Full Page Ad'
        },
        configuration: {
          ...prev.configuration,
          mainVideoUrl: ''
        }
      }));
      setMainVideoUrl('');
    }
  };

  const handleLogout = () => {
    navigate('/');
  };

  const getElementTypeIcon = (type) => {
    const icons = {
      'image': '🖼️',
      'video': '🎬',
      'banner-ad': '📐',
      'l-banner': '📱',
      'l-banner-left-bottom': '📱',
      'corner-banner': '📍',
      'in-stream': '👆'
    };
    return icons[type] || '⚡';
  };

  const getElementTypeLabel = (type) => {
    const labels = {
      'image': 'Image',
      'video': 'Video',
      'banner-ad': 'Banner Ad',
      'l-banner': 'L Banner',
      'l-banner-left-bottom': 'L Banner (Left-Bottom)',
      'corner-banner': 'Corner Banner',
      'in-stream': 'In-Stream Interaction'
    };
    return labels[type] || type;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Live':
        return 'status-live';
      case 'Review':
        return 'status-review';
      default:
        return '';
    }
  };

  // Helper function to extract files from configuration
  const extractFilesFromConfiguration = (configuration) => {
    const filesData = [];

    // Helper to convert base64 data URL to File object
    const dataURLtoFile = (dataUrl, filename) => {
      const arr = dataUrl.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], filename, { type: mime });
    };

    // Recursively search for base64 data URLs or file references
    const searchForFiles = (obj, path = '') => {
      if (!obj || typeof obj !== 'object') return;

      for (const key in obj) {
        const value = obj[key];
        const currentPath = path ? `${path}.${key}` : key;

        if (typeof value === 'string') {
          // Check if it's a base64 data URL
          if (value.startsWith('data:image/') || value.startsWith('data:video/')) {
            // Get filename from metadata if available
            const fileNamePath = currentPath.replace(/\.url$/, '.fileName');
            const fileName = getNestedValue(configuration, fileNamePath) || `file_${filesData.length}`;

            // Convert base64 to File object
            try {
              const file = dataURLtoFile(value, fileName);
              filesData.push({
                path: currentPath,
                file: file
              });
            } catch (error) {
              console.error('Error converting data URL to file:', error);
            }
          }
        } else if (typeof value === 'object') {
          searchForFiles(value, currentPath);
        }
      }
    };

    // Helper to get nested value from object
    const getNestedValue = (obj, path) => {
      return path.split('.').reduce((current, key) => current?.[key], obj);
    };

    searchForFiles(configuration);
    return filesData;
  };

  // Helper function to remove base64 data from configuration (to reduce payload size)
  const removeBase64FromConfiguration = (configuration, filesData) => {
    const cleanConfig = JSON.parse(JSON.stringify(configuration)); // Deep clone

    // Helper to set nested value in object
    const setNestedValue = (obj, path, value) => {
      const keys = path.split('.');
      let current = obj;

      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }

      current[keys[keys.length - 1]] = value;
    };

    // Replace base64 data URLs with placeholder indicating file will be uploaded
    filesData.forEach((fileData, index) => {
      setNestedValue(cleanConfig, fileData.path, `__FILE_UPLOAD_${index}__`);
    });

    return cleanConfig;
  };

  const handleSave = async () => {
    if (isSaving) return; // Prevent duplicate requests

    setIsSaving(true);

    try {
      let dataToSave;
      let apiEndpoint;

      if (isLBannerType(elementType)) {
        dataToSave = {
          ...lBannerData,
          meta: {
            ...lBannerData.meta,
            title: elementName,
            updatedAt: new Date().toISOString()
          },
          configuration: {
            ...lBannerData.configuration,
            mainVideoUrl: mainVideoUrl
          }
        };
        setLBannerData(dataToSave);
      } else if (elementType === 'corner-banner') {
        dataToSave = {
          ...cornerBannerData,
          meta: {
            ...cornerBannerData.meta,
            title: elementName,
            updatedAt: new Date().toISOString()
          },
          configuration: {
            ...cornerBannerData.configuration,
            mainVideoUrl: mainVideoUrl
          }
        };
        setCornerBannerData(dataToSave);
      } else if (elementType === 'full-page-ad') {
        dataToSave = {
          ...fullPageAdData,
          meta: {
            ...fullPageAdData.meta,
            title: elementName,
            updatedAt: new Date().toISOString()
          },
          configuration: {
            ...fullPageAdData.configuration,
            mainVideoUrl: mainVideoUrl
          }
        };
        setFullPageAdData(dataToSave);
      }

      // Use the elementId to determine if this is an update (PUT) or create (POST)
      if (elementId) {
        // Update existing element using PUT
        apiEndpoint = getApiUrl(`/api/elements/${elementId}`);
        console.log('🔵 Updating element with ID:', elementId);
        console.log('🔵 PUT endpoint:', apiEndpoint);
      } else {
        // This shouldn't happen as elements should be created in Listing page
        throw new Error('Element ID not found. Please create element from listing page.');
      }

      // Extract files from configuration (base64 data URLs)
      const filesData = extractFilesFromConfiguration(dataToSave.configuration);

      // Create a clean configuration without base64 data (to reduce payload size)
      const cleanConfiguration = removeBase64FromConfiguration(dataToSave.configuration, filesData);
      cleanConfiguration.mainVideoUrl = mainVideoUrl;

      // Prepare FormData for multipart upload
      const formData = new FormData();

      // Add meta and CLEAN configuration as JSON strings
      formData.append('meta', JSON.stringify(dataToSave.meta));
      formData.append('configuration', JSON.stringify(cleanConfiguration));

      // Add any uploaded files
      filesData.forEach((fileData, index) => {
        if (fileData.file) {
          formData.append(`file_${index}`, fileData.file);
          formData.append(`file_${index}_path`, fileData.path);
        }
      });

      // API call to save element
      const response = await fetch(apiEndpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          // Don't set Content-Type - browser will set it automatically with boundary for FormData
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Save failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Element saved successfully:', result);
      alert(`${getElementTypeLabel(elementType)} saved successfully!`);

    } catch (error) {
      console.error('Save error:', error);
      alert(`Failed to save ${getElementTypeLabel(elementType)}: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (isPublishing) return; // Prevent duplicate requests

    setIsPublishing(true);

    try {
      let dataToPublish;
      let apiEndpoint;

      if (isLBannerType(elementType)) {
        dataToPublish = {
          ...lBannerData,
          meta: {
            ...lBannerData.meta,
            title: elementName,
            status: 'live',
            updatedAt: new Date().toISOString()
          }
        };
        setLBannerData(dataToPublish);
        apiEndpoint = getApiUrl(`/api/elements/l-banner/${dataToPublish.meta.id}/publish`);
      } else if (elementType === 'corner-banner') {
        dataToPublish = {
          ...cornerBannerData,
          meta: {
            ...cornerBannerData.meta,
            title: elementName,
            status: 'live',
            updatedAt: new Date().toISOString()
          }
        };
        setCornerBannerData(dataToPublish);
        apiEndpoint = getApiUrl(`/api/elements/corner-banner/${dataToPublish.meta.id}/publish`);
      } else if (elementType === 'full-page-ad') {
        dataToPublish = {
          ...fullPageAdData,
          meta: {
            ...fullPageAdData.meta,
            title: elementName,
            status: 'live',
            updatedAt: new Date().toISOString()
          }
        };
        setFullPageAdData(dataToPublish);
        apiEndpoint = getApiUrl(`/api/elements/full-page-ad/${dataToPublish.meta.id}/publish`);
      }

      // Check if element has been saved first
      if (!dataToPublish.meta.id) {
        alert('Please save the element before publishing.');
        setIsPublishing(false);
        return;
      }

      // API call to publish element
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({
          brandId: selectedBrand,
          elementType: elementType,
          data: dataToPublish
        })
      });

      if (!response.ok) {
        throw new Error(`Publish failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Element published successfully:', result);

      alert(`${getElementTypeLabel(elementType)} published successfully!`);
      navigate('/listing');

    } catch (error) {
      console.error('Publish error:', error);
      alert(`Failed to publish ${getElementTypeLabel(elementType)}: ${error.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="editor-container">
      <header className="editor-header">
        <div className="header-content">
          <div className="header-left">
            <button className="btn-back" onClick={() => navigate('/listing')}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M12.5 5L7.5 10L12.5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="editor-title-section">
              <h1>{elementName}</h1>
              <div className="element-type-badge">
                <span className="element-icon">{getElementTypeIcon(elementType)}</span>
                <span className="element-type-label">{getElementTypeLabel(elementType)}</span>
              </div>
            </div>
          </div>
          <div className="header-right">
            <button className="btn-save" onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="spinning">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="31.4 31.4" strokeDashoffset="10" />
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13.333 14H2.667A.667.667 0 012 13.333V2.667A.667.667 0 012.667 2h8L14 5.333v8A.667.667 0 0113.333 14z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11.333 14v-5.333H4.667V14M4.667 2v3.333H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Save
                </>
              )}
            </button>
            <button className="btn-publish" onClick={handlePublish} disabled={isPublishing}>
              {isPublishing ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="spinning">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="31.4 31.4" strokeDashoffset="10" />
                  </svg>
                  Publishing...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2v8m0 0L5 7m3 3l3-3M3 14h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Publish
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="editor-workspace">
        <aside className="editor-sidebar">
          <div className="sidebar-section">
            <h3>Properties</h3>
            <div className="property-group">
              <label>Element Name</label>
              <input
                type="text"
                value={elementName}
                onChange={(e) => setElementName(e.target.value)}
                className="property-input"
              />
            </div>
            <div className="property-group">
              <label>Element Type</label>
              <div className="property-value">{getElementTypeLabel(elementType)}</div>
            </div>
          </div>

          {isLBannerType(elementType) && (
            <LBannerEditor
              section="properties"
              data={lBannerData}
              setData={setLBannerData}
              mainVideoUrl={mainVideoUrl}
            />
          )}
          {elementType === 'corner-banner' && (
            <CornerBannerEditor
              section="properties"
              data={cornerBannerData}
              setData={setCornerBannerData}
            />
          )}
          {elementType === 'full-page-ad' && (
            <FullPageAdEditor
              section="properties"
              data={fullPageAdData}
              setData={setFullPageAdData}
            />
          )}
          {!isLBannerType(elementType) && elementType !== 'corner-banner' && elementType !== 'full-page-ad' && (
            <div className="sidebar-section">
              <h3>Settings</h3>
              <div className="property-group">
                <label>Position</label>
                <select className="property-select">
                  <option>Top Left</option>
                  <option>Top Right</option>
                  <option>Bottom Left</option>
                  <option>Bottom Right</option>
                  <option>Center</option>
                </select>
              </div>
              <div className="property-group">
                <label>Display Duration</label>
                <input
                  type="number"
                  placeholder="5"
                  className="property-input"
                />
                <span className="input-hint">seconds</span>
              </div>
            </div>
          )}
        </aside>

        <main className="editor-canvas">
          <div className="canvas-container">
            {isLBannerType(elementType) && (
              <LBannerEditor
                section="canvas"
                data={lBannerData}
                setData={setLBannerData}
                mainVideoUrl={mainVideoUrl}
              />
            )}
            {elementType === 'corner-banner' && (
              <CornerBannerEditor
                section="canvas"
                data={cornerBannerData}
                setData={setCornerBannerData}
              />
            )}
            {elementType === 'full-page-ad' && (
              <FullPageAdEditor
                section="canvas"
                data={fullPageAdData}
                setData={setFullPageAdData}
              />
            )}
            {!isLBannerType(elementType) && elementType !== 'corner-banner' && elementType !== 'full-page-ad' && (
              <div className="canvas-placeholder">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                  <rect x="8" y="8" width="48" height="48" rx="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 20h48M20 8v48" stroke="currentColor" strokeWidth="2" />
                </svg>
                <h3>Editor Canvas</h3>
                <p>Configure your {getElementTypeLabel(elementType).toLowerCase()} element</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Editor;
