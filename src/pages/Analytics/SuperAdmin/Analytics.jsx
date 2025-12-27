import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header';
import { getAuthToken, getDefaultBrandName } from '../../../utils/auth';
import { getApiUrl } from '../../../utils/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, ComposedChart } from 'recharts';
import EngagementTab from '../../../components/Analytics/SuperAdmin/EngagementTab';
import FunnelTab from '../../../components/Analytics/SuperAdmin/FunnelTab';
import BehavioralTab from '../../../components/Analytics/SuperAdmin/BehavioralTab';
import TechnicalTab from '../../../components/Analytics/SuperAdmin/TechnicalTab';
import PlaybackTab from '../../../components/Analytics/SuperAdmin/PlaybackTab';
import BusinessTab from '../../../components/Analytics/SuperAdmin/BusinessTab';
import './Analytics.css';
import lgLogo from '../../../assets/LG.svg';
import arrowIcon from '../../../assets/arrow.svg';
import engageIcon from '../../../assets/engage.svg';
import avgTimeIcon from '../../../assets/avgt.svg';

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function Analytics() {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState(getDefaultBrandName() || 'Select Brand');
  const [analyticsByElement, setAnalyticsByElement] = useState({});
  const [elements, setElements] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeViewTab, setActiveViewTab] = useState('baseline'); // baseline, engagement, etc.
  const [selectedEnv, setSelectedEnv] = useState('roku');
  const [selectedRange, setSelectedRange] = useState('7d');

  // Helper to normalize element ID from different shapes
  const getElementId = (element) => {
    if (!element) return null;
    return (
      element._id ||
      element.id ||
      element.meta?.id ||
      element.data?.meta?.id ||
      element.meta?._id ||
      element.data?.meta?._id ||
      null
    );
  };

  // Fetch brands list
  const fetchBrands = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch(getApiUrl('/api/brands'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const fetchedBrands = data.brands || [];
        setBrands(fetchedBrands);

        // Sync brand name if we have brands
        const defaultBrandName = getDefaultBrandName();
        if (defaultBrandName) {
          const brand = fetchedBrands.find(b => b.name === defaultBrandName);
          if (brand) {
            setSelectedBrand(defaultBrandName);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  // Handle brand change from Header
  const handleBrandChange = (brandName) => {
    setSelectedBrand(brandName);
    // The Header component will handle updating localStorage via its own logic
  };

  // Load cached analytics from localStorage on mount
  useEffect(() => {
    try {
      const cachedAnalytics = localStorage.getItem('analytics_data');
      const cachedElements = localStorage.getItem('analytics_elements');
      const cachedLastUpdated = localStorage.getItem('analytics_last_updated');

      if (cachedAnalytics) {
        const parsed = JSON.parse(cachedAnalytics);
        setAnalyticsByElement(parsed);
        console.log('[Analytics] Loaded from localStorage:', Object.keys(parsed).length, 'entries');
      }

      if (cachedElements) {
        const parsed = JSON.parse(cachedElements);
        setElements(parsed);
        console.log('[Analytics] Loaded elements from localStorage:', parsed.length);
      }

      if (cachedLastUpdated) {
        setLastUpdated(new Date(cachedLastUpdated));
      }

      // Sync brand name from localStorage
      const defaultBrandName = getDefaultBrandName();
      if (defaultBrandName) {
        setSelectedBrand(defaultBrandName);
      }

      setLoading(false);
    } catch (error) {
      console.error('[Analytics] Error loading from localStorage:', error);
      setLoading(false);
    }
  }, []);

  // Fetch brands on mount
  useEffect(() => {
    fetchBrands();
  }, []);

  // Fetch analytics function - only called on Refresh button click
  const fetchAllAnalytics = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();
      if (!token) {
        console.error('No auth token for analytics');
        setLoading(false);
        return;
      }

      const commonHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      // 1) Fetch all elements for the current user
      const elementsRes = await fetch(getApiUrl('/api/elements'), {
        method: 'GET',
        headers: commonHeaders,
      });

      if (!elementsRes.ok) {
        const errorData = await elementsRes.json().catch(() => ({}));
        console.error('Failed to fetch elements for analytics:', elementsRes.status, errorData);
        setLoading(false);
        return;
      }

      const elementsPayload = await elementsRes.json();
      const fetchedElements = elementsPayload.elements || [];
      setElements(fetchedElements);

      // Save elements to localStorage
      localStorage.setItem('analytics_elements', JSON.stringify(fetchedElements));

      // 2) For each element, fetch its analytics
      const analyticsEntries = await Promise.all(
        fetchedElements.map(async (el) => {
          const id = getElementId(el);
          if (!id) return null;

          try {
            const res = await fetch(getApiUrl(`/api/analytics/${id}`), {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
              console.warn(`[Analytics] Failed to fetch analytics for ${id}:`, res.status);
              return null;
            }
            const data = await res.json();
            return { id, data };
          } catch (err) {
            console.error('Error fetching analytics for element', id, err);
            return null;
          }
        })
      );

      const map = {};
      analyticsEntries.forEach((entry) => {
        if (entry && entry.id && entry.data) {
          map[entry.id] = entry.data;
        }
      });

      setAnalyticsByElement(map);

      // Save analytics to localStorage with timestamp
      const now = new Date();
      localStorage.setItem('analytics_data', JSON.stringify(map));
      localStorage.setItem('analytics_last_updated', now.toISOString());
      setLastUpdated(now);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching aggregated analytics:', error);
      setLoading(false);
    }
  };

  const analyticsList = Object.values(analyticsByElement || {});

  // Build per-element summaries (align with Listing card data)
  const elementSummaries = elements.map((el) => {
    const id = getElementId(el);
    const a = (id && analyticsByElement[id]) || {};
    const views = a.impression || a.views || 0;
    const engagement =
      a.conversions ||
      a.engagement ||
      a.totalClicks ||
      Object.values(a.clicks || {}).reduce((acc, v) => acc + v, 0) ||
      0;
    const rate = views > 0 ? (engagement / views) * 100 : a.conversionRate || 0;

    // Derive avg time (seconds)
    const avgSeconds =
      a.avgWatchTimeSeconds ??
      (a.avgTimeToConvert != null
        ? a.avgTimeToConvert / 1000
        : a.avgTimeToConvertMs != null
          ? a.avgTimeToConvertMs / 1000
          : a.avgWatchTimeMs != null
            ? a.avgWatchTimeMs / 1000
            : 0);

    return {
      id,
      views,
      engagement,
      rate,
      avgSeconds,
    };
  });

  // Totals
  const totalViews = elementSummaries.reduce((sum, e) => sum + e.views, 0);
  const engagementCount = elementSummaries.reduce((sum, e) => sum + e.engagement, 0);
  const conversionRate = totalViews > 0 ? (engagementCount / totalViews) * 100 : 0;

  // Weighted avg time (prefer engagement weight, fallback to views)
  let wtSum = 0;
  let wtWeight = 0;
  elementSummaries.forEach((e) => {
    const weight = e.engagement > 0 ? e.engagement : e.views;
    if (weight > 0 && e.avgSeconds > 0) {
      wtSum += e.avgSeconds * weight;
      wtWeight += weight;
    }
  });
  const avgWatchTime = wtWeight > 0 ? Number((wtSum / wtWeight).toFixed(1)) : 0;

  // Calculate change percentages (mock data for now - can be enhanced with historical data)
  const viewsChange = 12.5;
  const engagementChange = 5.3;
  const watchTimeChange = 2.1;
  const conversionChange = 0.8;

  // Weekly engagement data from API
  // Use maximum value per day (to avoid double-counting when data is already aggregated)
  const weeklyMap = {};
  analyticsList.forEach((a) => {
    (a.weeklyEngagement || []).forEach((row) => {
      const day = row.day;
      if (!day) return;
      const value = row.value1 || 0;
      // Use maximum value per day (assumes data might already be aggregated)
      if (!weeklyMap[day] || value > weeklyMap[day]) {
        weeklyMap[day] = value;
      }
    });
  });
  const weeklyEngagement = dayNames.map((day) => ({
    day,
    engagement: weeklyMap[day] || 0,
  }));

  // Interaction types data from API
  const interactionTypeColors = {
    'Spin Wheel': '#8b5cf6',
    'Gift Box': '#f97316',
    'Forms': '#3b82f6',
    'Poll': '#10b981',
    'L-Squeeze': '#1e40af',
    'Corner Banner': '#facc15',
    'Full Page Ad': '#22c55e',
  };

  // Count elements by interaction type (not sum values)
  // Map element types to interaction type names
  const elementTypeToInteractionType = {
    'l-banner': 'L-Squeeze',
    'corner-banner': 'Corner Banner',
    'full-page-ad': 'Full Page Ad',
    // Add more mappings as needed
  };

  const interactionTypeMap = {};
  elements.forEach((el) => {
    // Get element type from various possible locations
    const elementType =
      el.tag ||
      el.elementType ||
      el.meta?.elementType ||
      el.data?.meta?.elementType ||
      '';

    // Map to interaction type name
    const interactionTypeName =
      elementTypeToInteractionType[elementType] || elementType || 'Other';

    // Count elements (not sum values)
    if (!interactionTypeMap[interactionTypeName]) {
      interactionTypeMap[interactionTypeName] = 0;
    }
    interactionTypeMap[interactionTypeName] += 1;
  });

  const interactionTypes = Object.entries(interactionTypeMap)
    .filter(([name, count]) => count > 0) // Only show types that have elements
    .map(([name, count]) => ({
      name,
      value: count, // This is now count of elements, not sum of values
      color: interactionTypeColors[name] || '#6b7280',
    }));

  // Only show types that have elements (filter out zeros)
  const displayInteractionTypes = interactionTypes.length > 0 ? interactionTypes : [
    { name: 'L-Squeeze', value: 0, color: '#1e40af' }
  ];

  // Conversion rate over time from API (first element as representative for now)
  const conversionOverTime =
    analyticsList[0]?.conversionOverTime || [];

  const COLORS = ['#8b5cf6', '#f97316', '#3b82f6', '#10b981', '#1e40af'];

  // Auto-fetch analytics on mount if none are loaded
  useEffect(() => {
    if (!loading && Object.keys(analyticsByElement || {}).length === 0) {
      fetchAllAnalytics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // Performance trends data (Dwell Time vs Hover Events) – fallback if API data is missing
  const performanceTrends =
    conversionOverTime.length > 0
      ? conversionOverTime.map((point, idx) => ({
        time: point.time || `00:${String(idx * 5).padStart(2, '0')}`,
        dwellTime:
          point.dwellTime ??
          (point.rate != null ? Number(point.rate.toFixed(1)) : 10 + idx * 3),
        hoverEvents:
          point.hoverEvents ??
          (point.rate != null ? Number((point.rate * 1.2).toFixed(1)) : 40 + idx * 5),
      }))
      : [
        { time: '00:00', dwellTime: 10, hoverEvents: 45 },
        { time: '00:05', dwellTime: 18, hoverEvents: 52 },
        { time: '00:10', dwellTime: 25, hoverEvents: 65 },
        { time: '00:15', dwellTime: 32, hoverEvents: 78 },
        { time: '00:20', dwellTime: 30, hoverEvents: 72 },
        { time: '00:25', dwellTime: 36, hoverEvents: 82 },
      ];

  if (loading) {
    return (
      <div className="analytics-container">
        <Header activeTab="interactive-ads" selectedBrand={selectedBrand} onBrandChange={handleBrandChange} brands={brands} />
        <div className="analytics-loading">
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      <Header activeTab="interactive-ads" selectedBrand={selectedBrand} onBrandChange={handleBrandChange} brands={brands} />

      {/* Top nav / breadcrumb bar */}
      <div className="analytics-topbar">
        <div className="analytics-topbar-left">
          <button className="analytics-back" onClick={() => navigate('/listing')}>
            <span className="analytics-back-icon">←</span>
            <span>Back</span>
          </button>
          <div className="analytics-title-block">
            <p className="analytics-subtitle">
              Campaign Analytics Dashboard
              {lastUpdated && (
                <span className="analytics-last-updated">
                  Last updated: {lastUpdated.toLocaleString()}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="analytics-topbar-right">
          <div className="analytics-env-select">
            <span className="analytics-env-label">Environment:</span>
            <button className="analytics-env-pill">
              <span className="analytics-env-badge">
                <img src={lgLogo} alt="LG" width="20" height="20" />
              </span>
              <span className="analytics-env-text">LG</span>
            </button>
          </div>
          <div className="analytics-range-select">
            <button className="analytics-range-pill">
              Last 7 Days
              <span className="analytics-range-caret">▾</span>
            </button>
          </div>
          <button
            className="analytics-refresh"
            onClick={fetchAllAnalytics}
            disabled={loading}
            title="Refresh analytics from server"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Secondary tabs (Baseline / Engagement / etc.) */}
      <div className="analytics-secondary-tabs">
        {['baseline', 'engagement', 'funnel', 'behavioral', 'technical', 'playback', 'business'].map(
          (tabKey) => {
            const label =
              tabKey === 'baseline'
                ? 'Baseline'
                : tabKey.charAt(0).toUpperCase() + tabKey.slice(1);
            return (
              <button
                key={tabKey}
                className={`analytics-secondary-tab ${activeViewTab === tabKey ? 'active' : ''
                  }`}
                onClick={() => setActiveViewTab(tabKey)}
              >
                {label}
              </button>
            );
          }
        )}
      </div>

      <div className="analytics-content">
        {/* Show Tab content based on active tab */}
        {activeViewTab === 'engagement' ? (
          <EngagementTab />
        ) : activeViewTab === 'funnel' ? (
          <FunnelTab />
        ) : activeViewTab === 'behavioral' ? (
          <BehavioralTab />
        ) : activeViewTab === 'technical' ? (
          <TechnicalTab />
        ) : activeViewTab === 'playback' ? (
          <PlaybackTab />
        ) : activeViewTab === 'business' ? (
          <BusinessTab />
        ) : (
          <>
            {/* KPI cards row */}
            <div className="analytics-kpi-row">
              <div className="kpi-card kpi-card--blue">
                <div className="kpi-card-header">
                  <div className="kpi-label">Impressions</div>
                  <span className="kpi-pill positive">+{viewsChange}%</span>
                </div>
                <div className="kpi-icon">
                  <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.92056 17.4894C2.80252 17.1714 2.80252 16.8216 2.92056 16.5036C4.07024 13.716 6.02174 11.3325 8.52768 9.6553C11.0336 7.97811 13.9811 7.08276 16.9965 7.08276C20.0119 7.08276 22.9594 7.97811 25.4654 9.6553C27.9713 11.3325 29.9228 13.716 31.0725 16.5036C31.1905 16.8216 31.1905 17.1714 31.0725 17.4894C29.9228 20.2771 27.9713 22.6606 25.4654 24.3378C22.9594 26.015 20.0119 26.9103 16.9965 26.9103C13.9811 26.9103 11.0336 26.015 8.52768 24.3378C6.02174 22.6606 4.07024 20.2771 2.92056 17.4894Z" stroke="#51A2FF" stroke-width="2.83275" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M16.9966 21.2457C19.3433 21.2457 21.2457 19.3433 21.2457 16.9966C21.2457 14.6498 19.3433 12.7474 16.9966 12.7474C14.6498 12.7474 12.7474 14.6498 12.7474 16.9966C12.7474 19.3433 14.6498 21.2457 16.9966 21.2457Z" stroke="#51A2FF" stroke-width="2.83275" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>

                </div>
                <div className="kpi-content">
                  <div className="kpi-value">{totalViews.toLocaleString()}</div>
                  <div className="kpi-caption">Total impressions across all campaigns</div>
                </div>
              </div>

              <div className="kpi-card kpi-card--purple">
                <div className="kpi-card-header">
                  <div className="kpi-label">Engagements</div>
                  <span className="kpi-pill positive">+{engagementChange}%</span>
                </div>
                <div className="kpi-icon">
                  <img src={arrowIcon} alt="Engagements" width="34" height="34" />
                </div>
                <div className="kpi-content">
                  <div className="kpi-value">{engagementCount.toLocaleString()}</div>
                  <div className="kpi-caption">Clicks, interactions & poll responses</div>
                </div>
              </div>

              <div className="kpi-card kpi-card--magenta">
                <div className="kpi-card-header">
                  <div className="kpi-label">Engagement Rate</div>
                  <span className="kpi-pill positive">+{conversionChange}%</span>
                </div>
                <div className="kpi-icon">
                  <img src={engageIcon} alt="Engagement Rate" width="34" height="34" />
                </div>
                <div className="kpi-content">
                  <div className="kpi-value">{conversionRate.toFixed(1)}%</div>
                  <div className="kpi-caption">Engagements divided by impressions</div>
                </div>
              </div>

              <div className="kpi-card kpi-card--green">
                <div className="kpi-card-header">
                  <div className="kpi-label">Avg Time</div>
                  <span className="kpi-pill positive">+{watchTimeChange}s</span>
                </div>
                <div className="kpi-icon">
                  <img src={avgTimeIcon} alt="Avg Time" width="34" height="34" />
                </div>
                <div className="kpi-content">
                  <div className="kpi-value">
                    {avgWatchTime.toFixed(1)}s
                  </div>
                  <div className="kpi-caption">Average dwell time before engagement</div>
                </div>
              </div>
            </div>

            {/* Performance Trends chart */}
            <div className="chart-card full-width">
              <h3>Performance Trends</h3>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={performanceTrends} margin={{ left: -20, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #1f2937',
                      borderRadius: '10px',
                      color: '#e5e7eb',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="dwellTime"
                    name="Dwell Time"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    dot={{ r: 3, strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="hoverEvents"
                    name="Hover Events"
                    stroke="#a855f7"
                    strokeWidth={2.5}
                    dot={{ r: 3, strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Analytics;

