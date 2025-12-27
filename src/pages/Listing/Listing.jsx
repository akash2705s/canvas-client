import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateElementModal from '../../components/Modals/CreateElementModal';
import AddBrandModal from '../../components/Modals/AddBrandModal';
import BrandScriptModal from '../../components/Modals/BrandScriptModal';
import CanvasInitScriptModal from '../../components/Modals/CanvasInitScriptModal';
import Header from '../../components/Header';
import { getDefaultBrandId, getDefaultBrandName, setDefaultBrandId, setDefaultBrandName, getAuthToken, removeDefaultBrandId, removeDefaultBrandName } from '../../utils/auth';
import { getApiUrl } from '../../utils/api';
import rokuLogo from '../../assets/Env/roku.svg';
import firetvLogo from '../../assets/Env/firetv.svg';
import vizioLogo from '../../assets/Env/vizio.svg';
import samsungLogo from '../../assets/Env/samsung.svg';
import lgLogo from '../../assets/Env/Lg.svg';
import codeIcon from '../../assets/code.png';
import scriptIcon from '../../assets/script.png';
import './Listing.css';
import '../Configuration.css';

function Listing() {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState(getDefaultBrandName() || 'Select Brand');
  const [activeContentTab, setActiveContentTab] = useState('elements');
  const [isCreateElementModalOpen, setIsCreateElementModalOpen] = useState(false);
  const [isAddBrandModalOpen, setIsAddBrandModalOpen] = useState(false);
  const [isBrandScriptModalOpen, setIsBrandScriptModalOpen] = useState(false);
  const [analytics, setAnalytics] = useState({});
  const [selectedPlatform, setSelectedPlatform] = useState('tv');
  const [selectedTVEnvironment, setSelectedTVEnvironment] = useState('roku');
  const [selectedVideoPlayer, setSelectedVideoPlayer] = useState('ROKU Video Node');
  const [isCanvasInitModalOpen, setIsCanvasInitModalOpen] = useState(false);
  const [isTVEnvironmentDropdownOpen, setIsTVEnvironmentDropdownOpen] = useState(false);
  const tvEnvironmentDropdownRef = useRef(null);
  const [elements, setElements] = useState([]);
  const [isLoadingElements, setIsLoadingElements] = useState(false);
  const [brands, setBrands] = useState([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(false);
  const [hasBrandId, setHasBrandId] = useState(false);
  const [elementActions, setElementActions] = useState({});
  const [selectedBrandId, setSelectedBrandId] = useState(getDefaultBrandId() || '');
  const [showBannersOnPause, setShowBannersOnPause] = useState(true);
  const [limitAdsToFirstVideo, setLimitAdsToFirstVideo] = useState(false);
  const [isSavingGlobalSetting, setIsSavingGlobalSetting] = useState(false);

  // Fetch analytics for an element (with caching)
  const fetchAnalytics = async (elementId, useCache = true) => {
    const token = getAuthToken();
    if (!token) return null;

    // Check cache first if enabled
    if (useCache) {
      const cacheKey = `listing_analytics_${elementId}`;
      const cacheTimeKey = `listing_analytics_time_${elementId}`;
      const cached = localStorage.getItem(cacheKey);
      const cachedTime = localStorage.getItem(cacheTimeKey);

      if (cached && cachedTime) {
        const age = Date.now() - parseInt(cachedTime, 10);
        const CACHE_TTL = 30000; // 30 seconds cache

        if (age < CACHE_TTL) {
          try {
            const data = JSON.parse(cached);
            setAnalytics(prev => ({ ...prev, [elementId]: data }));
            return data; // Return cached data immediately
          } catch (e) {
            console.warn('Failed to parse cached analytics:', e);
          }
        }
      }
    }

    // Fetch fresh data
    try {
      const response = await fetch(getApiUrl(`/api/analytics/${elementId}`), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(prev => ({ ...prev, [elementId]: data }));

        // Cache the result
        const cacheKey = `listing_analytics_${elementId}`;
        const cacheTimeKey = `listing_analytics_time_${elementId}`;
        localStorage.setItem(cacheKey, JSON.stringify(data));
        localStorage.setItem(cacheTimeKey, Date.now().toString());

        return data;
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
    return null;
  };

  // Fetch analytics for all elements in parallel
  const fetchAllAnalytics = async (elementIds, useCache = true) => {
    const token = getAuthToken();
    if (!token) return {};

    // Load from cache first for instant display
    const cachedAnalytics = {};
    if (useCache) {
      elementIds.forEach(elementId => {
        const cacheKey = `listing_analytics_${elementId}`;
        const cacheTimeKey = `listing_analytics_time_${elementId}`;
        const cached = localStorage.getItem(cacheKey);
        const cachedTime = localStorage.getItem(cacheTimeKey);

        if (cached && cachedTime) {
          const age = Date.now() - parseInt(cachedTime, 10);
          const CACHE_TTL = 30000; // 30 seconds

          if (age < CACHE_TTL) {
            try {
              cachedAnalytics[elementId] = JSON.parse(cached);
            } catch (e) {
              console.warn('Failed to parse cached analytics:', e);
            }
          }
        }
      });

      // Set cached analytics immediately
      if (Object.keys(cachedAnalytics).length > 0) {
        setAnalytics(prev => ({ ...prev, ...cachedAnalytics }));
      }
    }

    // Fetch fresh data in parallel for all elements
    const analyticsPromises = elementIds.map(async (elementId) => {
      try {
        const response = await fetch(getApiUrl(`/api/analytics/${elementId}`), {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();

          // Cache the result
          const cacheKey = `listing_analytics_${elementId}`;
          const cacheTimeKey = `listing_analytics_time_${elementId}`;
          localStorage.setItem(cacheKey, JSON.stringify(data));
          localStorage.setItem(cacheTimeKey, Date.now().toString());

          return { elementId, data };
        }
      } catch (error) {
        console.error(`Error fetching analytics for ${elementId}:`, error);
      }
      return null;
    });

    const results = await Promise.all(analyticsPromises);
    const freshAnalytics = {};

    results.forEach(result => {
      if (result) {
        freshAnalytics[result.elementId] = result.data;
      }
    });

    // Update state with fresh data
    if (Object.keys(freshAnalytics).length > 0) {
      setAnalytics(prev => ({ ...prev, ...freshAnalytics }));
    }

    return { ...cachedAnalytics, ...freshAnalytics };
  };

  // Fetch overlay elements for current user (with caching)
  const fetchOverlayElements = async (brandId = null, useCache = true) => {
    setIsLoadingElements(true);
    const token = getAuthToken();

    if (!token) {
      console.error('No authentication token found');
      alert('Authentication required. Please log in again.');
      setIsLoadingElements(false);
      return;
    }

    // Load cached elements immediately for instant display
    if (useCache) {
      const cacheKey = `listing_elements_${brandId || 'all'}`;
      const cacheTimeKey = `listing_elements_time_${brandId || 'all'}`;
      const cached = localStorage.getItem(cacheKey);
      const cachedTime = localStorage.getItem(cacheTimeKey);

      if (cached && cachedTime) {
        const age = Date.now() - parseInt(cachedTime, 10);
        const CACHE_TTL = 60000; // 60 seconds cache for elements

        if (age < CACHE_TTL) {
          try {
            const cachedElements = JSON.parse(cached);
            setElements(cachedElements);

            // Load cached analytics for these elements
            const elementIds = cachedElements
              .map(el => getElementId(el))
              .filter(id => id);

            if (elementIds.length > 0) {
              fetchAllAnalytics(elementIds, true);
            }

            // Still fetch fresh data in background
            setIsLoadingElements(false);
          } catch (e) {
            console.warn('Failed to parse cached elements:', e);
          }
        }
      }
    }

    console.log('Fetching overlay elements with token');
    if (brandId) {
      console.log('Brand ID context:', brandId);
    }

    try {
      const response = await fetch(getApiUrl('/api/elements'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch overlay elements: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Overlay elements received:', data);
      const fetchedElements = data.elements || [];
      setElements(fetchedElements);

      // Cache elements
      const cacheKey = `listing_elements_${brandId || 'all'}`;
      const cacheTimeKey = `listing_elements_time_${brandId || 'all'}`;
      localStorage.setItem(cacheKey, JSON.stringify(fetchedElements));
      localStorage.setItem(cacheTimeKey, Date.now().toString());

      // Fetch analytics for all elements in parallel (much faster)
      const elementIds = fetchedElements
        .map(element => getElementId(element))
        .filter(id => id);

      if (elementIds.length > 0) {
        // Fetch all analytics in parallel instead of sequentially
        fetchAllAnalytics(elementIds, true);
      }
    } catch (error) {
      console.error('Error fetching overlay elements:', error);
      alert(`Failed to fetch overlay elements: ${error.message}`);
    } finally {
      setIsLoadingElements(false);
    }
  };

  // Fetch list of brands for current user (with caching)
  const fetchBrandsList = async (useCache = true) => {
    setIsLoadingBrands(true);
    const token = getAuthToken();

    if (!token) {
      console.error('No authentication token found');
      alert('Authentication required. Please log in again.');
      setIsLoadingBrands(false);
      return;
    }

    // Load cached brands immediately
    if (useCache) {
      const cacheKey = 'listing_brands';
      const cacheTimeKey = 'listing_brands_time';
      const cached = localStorage.getItem(cacheKey);
      const cachedTime = localStorage.getItem(cacheTimeKey);

      if (cached && cachedTime) {
        const age = Date.now() - parseInt(cachedTime, 10);
        const CACHE_TTL = 120000; // 2 minutes cache for brands (they change less frequently)

        if (age < CACHE_TTL) {
          try {
            const cachedBrands = JSON.parse(cached);
            setBrands(cachedBrands);
            setIsLoadingBrands(false);
            // Still fetch fresh data in background
          } catch (e) {
            console.warn('Failed to parse cached brands:', e);
          }
        }
      }
    }

    console.log('Fetching brands for current user with token');

    try {
      const response = await fetch(getApiUrl('/api/brands'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch brands: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('User brands received:', data);
      const fetchedBrands = data.brands || [];
      setBrands(fetchedBrands);

      // Cache brands
      localStorage.setItem('listing_brands', JSON.stringify(fetchedBrands));
      localStorage.setItem('listing_brands_time', Date.now().toString());
    } catch (error) {
      console.error('Error fetching brands:', error);
      alert(`Failed to fetch brands: ${error.message}`);
    } finally {
      setIsLoadingBrands(false);
    }
  };

  // Check for default brand ID and fetch data accordingly
  useEffect(() => {
    console.log('=== Listing Component Mounted ===');
    console.log('fetchBrandsList function exists:', typeof fetchBrandsList);
    console.log('fetchOverlayElements function exists:', typeof fetchOverlayElements);

    let defaultBrandId = getDefaultBrandId();
    console.log('Default Brand ID from localStorage:', defaultBrandId);
    console.log('Type of defaultBrandId:', typeof defaultBrandId);

    // Clean up corrupted data - if brandId is "[object Object]", clear it
    if (defaultBrandId === '[object Object]' || defaultBrandId === 'null' || defaultBrandId === 'undefined') {
      console.warn('⚠️ Corrupted brand ID detected, clearing localStorage');
      removeDefaultBrandId();
      removeDefaultBrandName();
      defaultBrandId = null;
    }

    // Always fetch brands list first for the header dropdown
    console.log('Fetching brands list for header dropdown...');
    fetchBrandsList();

    // Explicitly check for null, undefined, or empty string
    if (defaultBrandId && defaultBrandId !== '' && defaultBrandId !== 'null' && defaultBrandId !== 'undefined') {
      // User has a default brand, fetch overlay elements
      console.log('✓ Valid Brand ID found - Fetching overlay elements');
      setHasBrandId(true);
      setSelectedBrandId(defaultBrandId);
      fetchOverlayElements(defaultBrandId);
    } else {
      // No default brand, show brand selection UI
      console.log('✗ No valid Brand ID - Showing brand selection');
      setHasBrandId(false);
      setSelectedBrandId('');
    }
  }, []);

  // Create a new brand
  const handleCreateBrand = async (brandName) => {
    const token = getAuthToken();

    try {
      const response = await fetch(getApiUrl('/api/brands'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: brandName })
      });

      if (!response.ok) {
        throw new Error(`Failed to create brand: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Create brand response:', data);

      // Handle different response structures (data.brand or data directly)
      const newBrand = data.brand || data;

      console.log('Extracted brand object:', newBrand);
      console.log('Brand ID (_id):', newBrand._id);
      console.log('Brand ID (id):', newBrand.id);

      // Extract brand ID from _id field (MongoDB style) or fallback to id
      const brandId = newBrand._id || newBrand.id;

      if (!brandId) {
        throw new Error('Brand ID not received from API');
      }

      // Add new brand to the list
      setBrands([...brands, newBrand]);

      // Auto-select the new brand
      setSelectedBrand(newBrand.name);

      console.log('Setting defaultBrandId in localStorage:', brandId);

      // Ensure we store only the ID string, not an object
      const brandIdString = typeof brandId === 'object' ? (brandId._id || brandId.id) : brandId;

      // Store both brand ID and name
      setDefaultBrandId(brandIdString);
      setDefaultBrandName(newBrand.name);
      setSelectedBrandId(brandIdString);

      // Also update userData to include both
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      userData.defaultBrandId = brandId;
      userData.defaultBrandName = newBrand.name;
      localStorage.setItem('userData', JSON.stringify(userData));

      console.log('Updated localStorage. Calling fetchOverlayElements with:', brandId);

      setHasBrandId(true);
      // Clear cache when brand changes to force fresh fetch
      clearAllListingCache();
      fetchOverlayElements(brandId, false); // Force fresh fetch

      alert('Brand created successfully!');
    } catch (error) {
      console.error('Error creating brand:', error);
      alert(`Failed to create brand: ${error.message}`);
    }
  };

  // Sync selectedBrand name with defaultBrandId when brands are loaded
  useEffect(() => {
    if (brands.length > 0) {
      const defaultBrandId = getDefaultBrandId();
      if (defaultBrandId && defaultBrandId !== '' && defaultBrandId !== 'null' && defaultBrandId !== 'undefined') {
        // Find the brand with this ID
        const brand = brands.find(b => (b._id || b.id) === defaultBrandId);
        if (brand && brand.name) {
          console.log('Syncing selectedBrand with defaultBrandId:', brand.name);
          setSelectedBrand(brand.name);
        }
      }
    }
  }, [brands]);

  // Fetch global L-Banner showBannersOnPause setting + playback flags
  const fetchGlobalLBannerSetting = async () => {
    if (!selectedBrandId) return;

    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch(getApiUrl(`/api/adconfig`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const adConfig = Array.isArray(data.adConfigs) && data.adConfigs.length > 0
          ? data.adConfigs.find(c => {
            const configBrandId = c.brandId?._id || c.brandId?.toString() || c.brandId;
            return configBrandId === selectedBrandId || configBrandId?.toString() === selectedBrandId;
          })
          : data.adConfig;

        if (adConfig?.lBanner?.showBannersOnPause !== undefined) {
          setShowBannersOnPause(adConfig.lBanner.showBannersOnPause);
        } else {
          setShowBannersOnPause(true); // default
        }

        if (adConfig?.playback?.disableAdsAfterFirstVideo !== undefined) {
          setLimitAdsToFirstVideo(adConfig.playback.disableAdsAfterFirstVideo);
        } else {
          setLimitAdsToFirstVideo(false); // default
        }
      }
    } catch (error) {
      console.error('Error fetching global L-Banner setting:', error);
    }
  };

  // Save global L-Banner showBannersOnPause setting
  const saveGlobalLBannerSetting = async (value) => {
    if (!selectedBrandId) return;

    setIsSavingGlobalSetting(true);
    const token = getAuthToken();
    if (!token) {
      setIsSavingGlobalSetting(false);
      return;
    }

    try {
      // First get current ad config to preserve other settings
      const getResponse = await fetch(getApiUrl(`/api/adconfig`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      let currentConfig = {};
      if (getResponse.ok) {
        const data = await getResponse.json();
        const adConfig = Array.isArray(data.adConfigs) && data.adConfigs.length > 0
          ? data.adConfigs.find(c => {
            const configBrandId = c.brandId?._id || c.brandId?.toString() || c.brandId;
            return configBrandId === selectedBrandId || configBrandId?.toString() === selectedBrandId;
          })
          : data.adConfig;
        if (adConfig) {
          currentConfig = {
            adPlacement: adConfig.adPlacement,
            targeting: adConfig.targeting,
            playback: adConfig.playback,
            isActive: adConfig.isActive
          };
        }
      }

      // Merge playback with existing disableAdsAfterFirstVideo flag
      const updatedPlayback = {
        ...(currentConfig.playback || {}),
        disableAdsAfterFirstVideo: limitAdsToFirstVideo,
      };

      // Update with new L-Banner setting
      const response = await fetch(getApiUrl('/api/adconfig'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          brandId: selectedBrandId,
          brandName: selectedBrand,
          ...currentConfig,
          playback: updatedPlayback,
          lBanner: {
            showBannersOnPause: value
          }
        })
      });

      if (response.ok) {
        setShowBannersOnPause(value);
        console.log('Global L-Banner setting saved:', value);
      } else {
        throw new Error('Failed to save setting');
      }
    } catch (error) {
      console.error('Error saving global L-Banner setting:', error);
      alert('Failed to save global setting. Please try again.');
    } finally {
      setIsSavingGlobalSetting(false);
    }
  };

  // Save global playback setting: "Show ads only on first video per session"
  const saveGlobalLimitAdsSetting = async (value) => {
    if (!selectedBrandId) return;

    setIsSavingGlobalSetting(true);
    const token = getAuthToken();
    if (!token) {
      setIsSavingGlobalSetting(false);
      return;
    }

    try {
      // First get current ad config to preserve other settings
      const getResponse = await fetch(getApiUrl(`/api/adconfig`), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      let currentConfig = {};
      if (getResponse.ok) {
        const data = await getResponse.json();
        const adConfig = Array.isArray(data.adConfigs) && data.adConfigs.length > 0
          ? data.adConfigs.find(c => {
            const configBrandId = c.brandId?._id || c.brandId?.toString() || c.brandId;
            return configBrandId === selectedBrandId || configBrandId?.toString() === selectedBrandId;
          })
          : data.adConfig;
        if (adConfig) {
          currentConfig = {
            adPlacement: adConfig.adPlacement,
            targeting: adConfig.targeting,
            playback: adConfig.playback,
            isActive: adConfig.isActive
          };
        }
      }

      const updatedPlayback = {
        ...(currentConfig.playback || {}),
        disableAdsAfterFirstVideo: value,
      };

      const response = await fetch(getApiUrl('/api/adconfig'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          brandId: selectedBrandId,
          brandName: selectedBrand,
          ...currentConfig,
          playback: updatedPlayback,
          lBanner: {
            showBannersOnPause,
          },
        })
      });

      if (response.ok) {
        setLimitAdsToFirstVideo(value);
        console.log('Global playback limitAdsToFirstVideo saved:', value);
      } else {
        throw new Error('Failed to save playback setting');
      }
    } catch (error) {
      console.error('Error saving global playback limit setting:', error);
      alert('Failed to save playback setting. Please try again.');
    } finally {
      setIsSavingGlobalSetting(false);
    }
  };

  // Fetch global setting when brand changes
  useEffect(() => {
    if (selectedBrandId && hasBrandId) {
      fetchGlobalLBannerSetting();
    }
  }, [selectedBrandId, hasBrandId]);

  const handleBrandChange = (brandName) => {
    setSelectedBrand(brandName);

    // Find the brand object by name and set as default
    const brand = brands.find(b => b.name === brandName);
    if (brand && brand._id) {
      console.log('Brand selected from dropdown:', brand);

      // Store both brand ID and name
      setDefaultBrandId(brand._id);
      setDefaultBrandName(brand.name);
      setSelectedBrandId(brand._id);

      // Also update userData
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      userData.defaultBrandId = brand._id;
      userData.defaultBrandName = brand.name;
      localStorage.setItem('userData', JSON.stringify(userData));

      // Fetch overlay elements for selected brand
      fetchOverlayElements(brand._id);
      setHasBrandId(true);
    }
  };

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
      roku: ['ROKU Video Node', 'ROKU SDK Player', 'BrightScript Video Component']
    }
  };

  const getStatusColor = (status) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'live':
        return 'status-live';
      case 'review':
        return 'status-review';
      case 'stopped':
        return 'status-stopped';
      default:
        return '';
    }
  };

  // Helper to clear cache for an element
  const clearElementCache = (elementId) => {
    if (!elementId) return;
    localStorage.removeItem(`listing_analytics_${elementId}`);
    localStorage.removeItem(`listing_analytics_time_${elementId}`);
  };

  // Helper to clear all listing cache
  const clearAllListingCache = () => {
    // Clear elements cache
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('listing_elements_') || key.startsWith('listing_elements_time_')) {
        localStorage.removeItem(key);
      }
      if (key.startsWith('listing_analytics_') || key.startsWith('listing_analytics_time_')) {
        localStorage.removeItem(key);
      }
    });
  };

  const getElementId = (element) => {
    if (!element) return null;
    return element._id || element.id || element.meta?.id || element.data?.meta?.id || element.meta?._id || element.data?.meta?._id;
  };

  const getElementMeta = (element) => {
    if (!element) return {};
    if (element.meta) return element.meta;
    if (element.data?.meta) return element.data.meta;
    return {};
  };

  const updateElementStatusLocally = (elementId, newStatus) => {
    setElements((prev) =>
      prev.map((el) => {
        if (getElementId(el) !== elementId) {
          return el;
        }
        const updatedMeta = { ...getElementMeta(el), status: newStatus };
        if (el.meta) {
          return { ...el, meta: updatedMeta, status: newStatus };
        }
        if (el.data) {
          return { ...el, data: { ...el.data, meta: updatedMeta }, status: newStatus };
        }
        return { ...el, status: newStatus };
      })
    );
    // Clear analytics cache for this element when status changes
    clearElementCache(elementId);
  };

  const handleStopElement = async (event, element) => {
    event.stopPropagation();
    const elementId = getElementId(element);
    if (!elementId) {
      alert('Unable to determine element ID.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      alert('Authentication required. Please log in again.');
      return;
    }

    const metaPayload = { ...getElementMeta(element), status: 'stopped' };
    if (!metaPayload.brandId) {
      metaPayload.brandId =
        element.brandId ||
        element.meta?.brandId ||
        element.data?.meta?.brandId ||
        getDefaultBrandId();
    }

    setElementActions((prev) => ({ ...prev, [elementId]: 'stopping' }));

    try {
      const formData = new FormData();
      formData.append('meta', JSON.stringify(metaPayload));

      const response = await fetch(getApiUrl(`/api/elements/${elementId}`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Failed to stop element: ${response.statusText}`);
      }

      updateElementStatusLocally(elementId, 'stopped');
    } catch (error) {
      console.error('Error stopping element:', error);
      alert(error.message || 'Failed to stop element.');
    } finally {
      setElementActions((prev) => {
        const updated = { ...prev };
        delete updated[elementId];
        return updated;
      });
    }
  };

  const handleEnableElement = async (event, element) => {
    event.stopPropagation();
    const elementId = getElementId(element);
    if (!elementId) {
      alert('Unable to determine element ID.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      alert('Authentication required. Please log in again.');
      return;
    }

    const metaPayload = { ...getElementMeta(element), status: 'live' };
    if (!metaPayload.brandId) {
      metaPayload.brandId =
        element.brandId ||
        element.meta?.brandId ||
        element.data?.meta?.brandId ||
        getDefaultBrandId();
    }

    setElementActions((prev) => ({ ...prev, [elementId]: 'enabling' }));

    try {
      const formData = new FormData();
      formData.append('meta', JSON.stringify(metaPayload));

      const response = await fetch(getApiUrl(`/api/elements/${elementId}`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Failed to enable element: ${response.statusText}`);
      }

      updateElementStatusLocally(elementId, 'live');
    } catch (error) {
      console.error('Error enabling element:', error);
      alert(error.message || 'Failed to enable element.');
    } finally {
      setElementActions((prev) => {
        const updated = { ...prev };
        delete updated[elementId];
        return updated;
      });
    }
  };

  const handleDeleteElement = async (event, element) => {
    event.stopPropagation();
    const elementId = getElementId(element);
    if (!elementId) {
      alert('Unable to determine element ID.');
      return;
    }

    if (!window.confirm('Delete this element permanently?')) {
      return;
    }

    const token = getAuthToken();
    if (!token) {
      alert('Authentication required. Please log in again.');
      return;
    }

    setElementActions((prev) => ({ ...prev, [elementId]: 'deleting' }));

    try {
      const response = await fetch(getApiUrl(`/api/elements/${elementId}`), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to delete element: ${response.statusText}`);
      }

      setElements((prev) => prev.filter((el) => getElementId(el) !== elementId));

      // Clear cache for deleted element
      clearElementCache(elementId);

      // Remove from analytics state
      setAnalytics(prev => {
        const updated = { ...prev };
        delete updated[elementId];
        return updated;
      });
    } catch (error) {
      console.error('Error deleting element:', error);
      alert(error.message || 'Failed to delete element.');
    } finally {
      setElementActions((prev) => {
        const updated = { ...prev };
        delete updated[elementId];
        return updated;
      });
    }
  };

  const handleCreateElement = async (name, type) => {
    const token = getAuthToken();
    let defaultBrandId = getDefaultBrandId();

    if (!token) {
      alert('Authentication required. Please log in again.');
      return;
    }

    // Check if brandId is an object and extract the _id
    if (typeof defaultBrandId === 'object' && defaultBrandId !== null) {
      console.warn('⚠️ defaultBrandId is an object:', defaultBrandId);
      defaultBrandId = defaultBrandId._id || defaultBrandId.id;
      console.log('Extracted brand ID:', defaultBrandId);
    }

    console.log('🔵 Brand ID type:', typeof defaultBrandId);
    console.log('🔵 Brand ID value:', defaultBrandId);

    if (!defaultBrandId) {
      alert('Please select a brand first.');
      return;
    }

    try {
      // Create initial element structure based on type
      const timestamp = new Date().toISOString();
      const elementId = `elem_${type.replace(/-/g, '_')}_${Date.now()}`;

      let elementData = {
        meta: {
          id: elementId,
          brandId: defaultBrandId,
          title: name,
          elementType: type,
          status: 'live',
          createdAt: timestamp,
          updatedAt: timestamp,
          createdBy: 'current_user'
        },
        configuration: {}
      };

      // Set default configuration based on element type
      // Handle L-banner with subtypes (l-banner-left-bottom, l-banner-right-bottom)
      if (type.startsWith('l-banner-')) {
        const lBannerSubtype = type.split('-').slice(2).join('-'); // Extract 'left-bottom' or 'right-bottom'
        const isRightBottom = lBannerSubtype === 'right-bottom';

        elementData.meta.elementType = 'l-banner'; // Store base type in meta
        elementData.configuration = {
          layout: {
            position: lBannerSubtype, // 'left-bottom' or 'right-bottom'
            mode: 'standard',
            segments: [
              {
                id: 'segment1',
                width: 250,
                height: 400,
                position: isRightBottom ? 'right' : 'left',
                x: isRightBottom ? 890 : 40,
                y: 260,
                type: 'vertical',
              },
              {
                id: 'segment2',
                width: 400,
                height: 120,
                position: 'bottom',
                x: isRightBottom ? 520 : 40,
                y: 760,
                type: 'horizontal',
              }
            ]
          },
          content: {
            segment1: { type: 'image', mediaSource: '', backgroundColor: '#1e293b' },
            segment2: {
              type: 'image',
              mediaSource: '',
              backgroundColor: '#1e293b',
              interactiveHorizontal: {
                defaultIndex: 0,
                wrap: true,
                navigation: { order: 'sequential', direction: 'ltr' },
                creatives: [],
                buttons: {
                  leftId: 'segment2-nav-left',
                  rightId: 'segment2-nav-right',
                  left: { label: 'Left', position: { x: 40, y: 900, width: 120, height: 48 } },
                  right: { label: 'Right', position: { x: 180, y: 900, width: 120, height: 48 } },
                },
              },
            }
          },
          animation: { type: 'slide', duration: 0.5 },
          behavior: { showCloseButton: true, dismissOnClick: false, showBannersOnPause: true }
        };
      } else if (type === 'corner-banner') {
        elementData.configuration = {
          layout: {
            position: 'top-right',
            dimensions: { width: 300, height: 220 }
          },
          content: {
            style: 'standard',
            type: 'poll',
            backgroundColor: '#6366f1',
            pollQuestion: '',
            pollOptions: [],
            cornerImage: {
              enabled: false,
              url: '',
              uploadedMedia: null
            }
          },
          animation: { type: 'slide', duration: 0.5 },
          behavior: { showCloseButton: true, showBannersOnPause: true }
        };
      } else if (type === 'full-page-ad') {
        elementData.configuration = {
          content: {
            type: 'poll',
            backgroundColor: '#000000',
            overlayOpacity: 0.85,
            showCloseButton: true,
            closeButtonPosition: 'top-right',
            poll: {
              heading: "Santa's checking his list",
              question: "Want to see if your child is on the nice list or Naughty list?",
              options: ['Press Left for Nice List', 'Press Right for Naughty List'],
              backgroundImage: '',
              backgroundImageUploaded: null,
              qrBackgroundImage: '',
              qrBackgroundImageUploaded: null,
              qrCode: {
                text: "Send your child a custom letter from Santa",
                subtext: "Scan Here",
                branding: "Brought to you by PackageFromSanta.com",
                url: '',
                uploadedMedia: null
              }
            }
          },
          animation: { type: 'fade', duration: 0.4 },
          behavior: { dismissOnClick: false, dismissDelay: 10, showCountdown: true },
          vast: {
            display: {
              timeTriggers: [
                { triggerTime: '00:01:00', duration: 15 },
                { triggerTime: '00:03:00', duration: 15 },
                { triggerTime: '00:05:00', duration: 15 }
              ]
            }
          }
        };
      }

      // Create element in database
      console.log('Creating element in database:', { type, name, brandId: defaultBrandId });
      console.log('Element data to send:', elementData);

      const response = await fetch(getApiUrl('/api/elements/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          brandId: defaultBrandId,
          elementType: type,
          meta: JSON.stringify(elementData.meta),
          configuration: JSON.stringify(elementData.configuration)
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to create element: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Element created successfully. Full response:', result);
      console.log('🔍 Response keys:', Object.keys(result));

      // Try to extract ID from various possible response structures
      const extractedId = result._id || result.id || result.elementId ||
        result.element?._id || result.element?.id ||
        result.data?._id || result.data?.id;

      console.log('📌 Extracted element ID:', extractedId);

      if (!extractedId) {
        console.error('❌ Backend did not return element ID. Full response:', JSON.stringify(result, null, 2));
        alert('Element created but ID not returned. Please check backend response.');
        return;
      }

      // Navigate to editor with the created element info
      navigate('/editor', {
        state: {
          elementName: name,
          elementType: type,
          elementId: extractedId,
          elementData: elementData
        }
      });
    } catch (error) {
      console.error('Error creating element:', error);
      alert(`Failed to create element: ${error.message}`);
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

  const handleShowBrandScript = () => {
    if (!selectedBrandId) {
      alert('Please select a brand first.');
      return;
    }
    setIsBrandScriptModalOpen(true);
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
    <div className="listing-container">
      <Header
        activeTab="interactive-ads"
        selectedBrand={selectedBrand}
        onBrandChange={handleBrandChange}
        brands={brands}
        onAddBrand={() => setIsAddBrandModalOpen(true)}
        onShowBrandScript={handleShowBrandScript}
        brandScriptDisabled={!selectedBrandId}
      />

      <div className="content-tabs">
        <button
          className={`content-tab ${activeContentTab === 'elements' ? 'active' : ''}`}
          onClick={() => setActiveContentTab('elements')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 3h5v5H3V3zM10 3h5v5h-5V3zM3 10h5v5H3v-5zM10 10h5v5h-5v-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          Elements
        </button>
        <button
          className={`content-tab ${activeContentTab === 'download' ? 'active' : ''}`}
          onClick={() => setActiveContentTab('download')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 3v9m0 0l3-3m-3 3L6 9M3 15h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download Script
        </button>
        <button
          className={`content-tab ${activeContentTab === 'analytics' ? 'active' : ''}`}
          onClick={() => {
            // Navigate to analytics page if an element is selected, otherwise just switch tab
            const selectedElement = elements.find(el => el.meta?.id);
            if (selectedElement?.meta?.id) {
              navigate('/analytics', { state: { elementId: selectedElement.meta.id } });
            } else {
              setActiveContentTab('analytics');
            }
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M2 16h14M3 13V9m4 4V5m4 8V7m4 6V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Analytics
        </button>
      </div>

      <main className="listing-main">
        {!hasBrandId && activeContentTab === 'elements' && (
          <>
            <div className="listing-title-section">
              <div>
                <h2>Select a Brand</h2>
                <p className="subtitle">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }}>
                    <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M2 6h12M6 2v12" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  Choose a brand to view and manage overlay elements
                </p>
              </div>
            </div>

            {isLoadingBrands ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading brands...</p>
              </div>
            ) : brands.length === 0 ? (
              <div className="empty-state">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                  <rect x="8" y="8" width="48" height="48" rx="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 24h48M24 8v48" stroke="currentColor" strokeWidth="2" />
                </svg>
                <h3>No brands available</h3>
                <p>Create your first brand to get started with interactive ad elements</p>
                <button className="btn-primary" onClick={() => setIsAddBrandModalOpen(true)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Create Brand
                </button>
              </div>
            ) : (
              <div className="elements-grid">
                {brands.map((brand) => {
                  const brandId = brand._id || brand.id;
                  return (
                    <div key={brandId} className="element-card brand-card" onClick={() => {
                      const resolvedBrandId = brand._id || brand.id;

                      if (!resolvedBrandId) {
                        console.error('No brand ID found');
                        return;
                      }

                      setSelectedBrand(brand.name);

                      // Store both brand ID and name
                      setDefaultBrandId(resolvedBrandId);
                      setDefaultBrandName(brand.name);
                      setSelectedBrandId(resolvedBrandId);

                      // Update userData
                      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
                      userData.defaultBrandId = resolvedBrandId;
                      userData.defaultBrandName = brand.name;
                      localStorage.setItem('userData', JSON.stringify(userData));

                      setHasBrandId(true);
                      // Clear cache when brand changes to force fresh fetch
                      clearAllListingCache();
                      fetchOverlayElements(resolvedBrandId, false); // Force fresh fetch
                    }}>
                      <div className="card-header">
                        <h3>{brand.name}</h3>
                      </div>
                      <div className="card-stats">
                        <div className="stat">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <rect x="2" y="2" width="10" height="10" rx="1" stroke="currentColor" strokeWidth="1.2" />
                            <path d="M2 5h10M5 2v10" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                          <span className="stat-label">Elements</span>
                          <span className="stat-value">{brand.elementCount || 0}</span>
                        </div>
                      </div>
                      <div className="card-footer">
                        <span className="view-link">Select Brand →</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {hasBrandId && activeContentTab === 'elements' && (
          <>
            <div className="listing-title-section" style={{ position: 'relative' }}>
              <div>
                <h2>Campaigns</h2>
                <p className="subtitle">

                  Manage campaigns across different TV platforms for {selectedBrand}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

                <button className="btn-add-campaign" onClick={() => setIsCreateElementModalOpen(true)}>
                  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3.54102 8.49829H13.4557" stroke="white" stroke-width="1.41638" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M8.49829 3.54102V13.4557" stroke="white" stroke-width="1.41638" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>


                  Add Interactive Element
                </button>
              </div>
            </div>

            {isLoadingElements ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading elements for {selectedBrand}...</p>
              </div>
            ) : elements.length === 0 ? (
              <div className="empty-state">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                  <rect x="8" y="8" width="48" height="48" rx="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 24h48M24 8v48" stroke="currentColor" strokeWidth="2" />
                </svg>
                <h3>No elements found for {selectedBrand}</h3>
                <p>Create your first interactive element to get started</p>
                <button className="btn-primary" onClick={() => setIsCreateElementModalOpen(true)}>
                  Add Interactive Element
                </button>
              </div>
            ) : (
              <div className="elements-grid">
                {elements.map((element, index) => {
                  // Extract title from nested structure if needed
                  const title = element.title || element.meta?.title || element.data?.meta?.title || 'Untitled Element';
                  const elementType = element.tag || element.elementType || element.meta?.elementType || element.data?.meta?.elementType || 'Element';
                  const status = element.status || element.meta?.status || element.data?.meta?.status || 'Draft';
                  const elementId = getElementId(element) || index;
                  const normalizedStatus = (status || '').toLowerCase();
                  const isStopped = normalizedStatus === 'stopped';
                  const isRunning = normalizedStatus === 'live' || normalizedStatus === 'running' || normalizedStatus === 'enabled';
                  const actionState = elementActions[elementId];

                  const handleElementClick = () => {
                    navigate('/editor', {
                      state: {
                        elementName: title,
                        elementType: elementType,
                        elementId: elementId,
                        elementData: element.data || element
                      }
                    });
                  };

                  const elementAnalytics = analytics[elementId] || {};

                  const stopButtonLabel = actionState === 'stopping' ? 'Stopping...' : 'Stop';
                  const enableButtonLabel = actionState === 'enabling' ? 'Enabling...' : 'Enable';
                  const deleteButtonLabel = actionState === 'deleting' ? 'Deleting...' : 'Delete';

                  let displayStatus = status;
                  let statusClass = getStatusColor(status);
                  if (isStopped) {
                    displayStatus = 'Stopped';
                    statusClass = 'status-stopped';
                  } else if (isRunning) {
                    displayStatus = 'Running';
                    statusClass = 'status-live';
                  }

                  return (
                    <div key={elementId} className="element-card" onClick={handleElementClick} style={{ cursor: 'pointer' }}>
                      <div className="card-header">
                        <h3>{title}</h3>
                        <div className="element-card-actions">
                          {isStopped && (
                            <button
                              className="element-card-action"
                              disabled={actionState === 'enabling'}
                              onClick={(event) => handleEnableElement(event, element)}
                            >
                              {enableButtonLabel}
                            </button>
                          )}
                          {!isStopped && (
                            <button
                              className="element-card-action"
                              disabled={actionState === 'stopping'}
                              onClick={(event) => handleStopElement(event, element)}
                            >
                              {stopButtonLabel}
                            </button>
                          )}
                          <button
                            className="element-card-action danger"
                            disabled={actionState === 'deleting'}
                            onClick={(event) => handleDeleteElement(event, element)}
                          >
                            {deleteButtonLabel}
                          </button>
                        </div>
                      </div>
                      <div className="card-tags">
                        <span className="tag-type">{elementType}</span>
                        <span className={`tag-status ${statusClass}`}>
                          ● {displayStatus}
                        </span>
                      </div>
                      <div className="card-stats">
                        <div className="stat">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z" stroke="currentColor" strokeWidth="1.2" />
                            <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                          <span className="stat-label">Impressions</span>
                          <span className="stat-value">{(elementAnalytics.impression || 0).toLocaleString()}</span>
                        </div>
                        <div className="stat">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 1l1.5 4.5h4.5l-3.5 2.5 1.5 4.5L7 10l-3.5 2.5 1.5-4.5L1 5.5h4.5L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                          </svg>
                          <span className="stat-label">Engagement</span>
                          <span className="stat-value">{(elementAnalytics.conversions || 0).toLocaleString()}</span>
                        </div>
                        <div className="stat">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                          </svg>
                          <span className="stat-label">Engagement %</span>
                          <span className="stat-value">{(elementAnalytics.conversionRate || 0).toFixed(1)}%</span>
                        </div>
                        {elementAnalytics.avgTimeToConvert > 0 && (
                          <div className="stat">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
                              <path d="M7 3v4l3 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                            </svg>
                            <span className="stat-label">Avg Time</span>
                            <span className="stat-value">
                              {(elementAnalytics.avgTimeToConvert / 1000).toFixed(1)}s
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="card-footer">
                        <span className="created-date">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <rect x="1" y="2" width="10" height="9" rx="1" stroke="currentColor" strokeWidth="1.2" />
                            <path d="M4 1v2M8 1v2M1 5h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                          </svg>
                          Created {(() => {
                            const createdAt = element.createdAt || element.meta?.createdAt || element.data?.meta?.createdAt;
                            if (!createdAt) return 'N/A';
                            try {
                              const date = new Date(createdAt);
                              if (isNaN(date.getTime())) return 'N/A';
                              return date.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              });
                            } catch (e) {
                              return 'N/A';
                            }
                          })()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeContentTab === 'download' && (
          <div className="download-scripts-section">
            <div className="platform-selection-container">
              <h1 className="download-title">Download Scripts</h1>
              <p className="download-subtitle">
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
        )}

        {activeContentTab === 'analytics' && (
          <div className="listing-content">
            <div className="listing-title-section">
              <div>
                <h2>Analytics</h2>
                <p className="subtitle">View detailed analytics for your elements</p>
              </div>
            </div>
            {elements.length === 0 ? (
              <div className="empty-state">
                <p>No elements found. Create an element to view analytics.</p>
              </div>
            ) : (
              <div className="elements-grid">
                {elements.map((element) => {
                  const elementAnalytics = analytics[element.meta?.id] || {};
                  return (
                    <div
                      key={element.meta?.id}
                      className="element-card"
                      onClick={() => navigate('/analytics', { state: { elementId: element.meta?.id } })}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="element-header">
                        <h3>{element.meta?.title || 'Untitled Element'}</h3>
                        <span className={`element-status ${getStatusColor(element.meta?.status)}`}>
                          {element.meta?.status || 'Draft'}
                        </span>
                      </div>
                      <div className="element-stats">
                        <div className="stat-item">
                          <span className="stat-label">Impressions</span>
                          <span className="stat-value">{(elementAnalytics.impression || 0).toLocaleString()}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Engagement</span>
                          <span className="stat-value">{(elementAnalytics.conversions || 0).toLocaleString()}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Engagement Rate</span>
                          <span className="stat-value">{(elementAnalytics.conversionRate || 0).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <CreateElementModal
        isOpen={isCreateElementModalOpen}
        onClose={() => setIsCreateElementModalOpen(false)}
        onCreate={handleCreateElement}
      />

      <AddBrandModal
        isOpen={isAddBrandModalOpen}
        onClose={() => setIsAddBrandModalOpen(false)}
        onAddBrand={handleCreateBrand}
      />

      <BrandScriptModal
        isOpen={isBrandScriptModalOpen}
        onClose={() => setIsBrandScriptModalOpen(false)}
        brandId={selectedBrandId}
        brandName={selectedBrand}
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

export default Listing;
