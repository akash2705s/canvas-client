import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header';
import { getDefaultBrandName } from '../../../utils/auth';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import './Publisher.css';
import totalImpressionsIcon from '../../../assets/Publisher/total_impressions.svg';
import totalConversionsIcon from '../../../assets/Publisher/total_conversions.svg';
import avgTimeToActionIcon from '../../../assets/Publisher/avgta.svg';
import engagementsIcon from '../../../assets/Publisher/engages.svg';
import increIcon from '../../../assets/Publisher/incre.svg';
import decreIcon from '../../../assets/Publisher/decre.svg';
import impressionsIcon from '../../../assets/Publisher/impressions.svg';
import conversionsIcon from '../../../assets/Publisher/conversions.svg';
import qrScansIcon from '../../../assets/Publisher/qrscans.svg';

function Publisher() {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState(getDefaultBrandName() || 'Select Brand');

  // Dummy data for KPI cards
  const kpiData = {
    impressions: {
      value: '125.2K',
      change: '+12.5%',
      changeType: 'positive',
      subtitle: 'Last 30 days'
    },
    conversions: {
      value: '5,247',
      secondaryValue: '4.2%',
      change: '+8.3%',
      changeType: 'positive',
      subtitle: 'Conv. rate'
    },
    avgTimeToAction: {
      value: '3.8s',
      secondaryValue: '5.2s',
      change: '-2.1s',
      changeType: 'negative',
      subtitle: 'Action / Convert'
    },
    engagementsPerSession: {
      value: '4.8',
      secondaryValue: '4.2',
      change: '+5.7%',
      changeType: 'positive',
      subtitle: 'Avg / Median'
    }
  };

  // Dummy data for Conversion Rate Over Time
  const conversionRateData = [
    { date: 'Jan 1', rate: 2.5 },
    { date: 'Jan 8', rate: 2.8 },
    { date: 'Jan 15', rate: 2.2 },
    { date: 'Jan 22', rate: 3.1 },
    { date: 'Jan 29', rate: 3.4 },
    { date: 'Feb 5', rate: 3.6 },
    { date: 'Feb 12', rate: 3.8 },
    { date: 'Feb 19', rate: 3.9 }
  ];

  // Dummy data for Platform Based Avg. Engagements/Session
  const platformEngagementsData = [
    { platform: 'LG', value: 5.5 },
    { platform: 'Samsung', value: 4.8 },
    { platform: 'ROKU', value: 4.2 },
    { platform: 'Fire TV', value: 3.8 },
    { platform: 'VIZIO', value: 3.2 }
  ];

  // Dummy data for Platform Based Conversion Rate
  const platformConversionData = [
    { platform: 'LG', rate: 4.8 },
    { platform: 'Samsung', rate: 4.2 },
    { platform: 'ROKU', rate: 3.8 },
    { platform: 'Fire TV', rate: 3.3 },
    { platform: 'VIZIO', rate: 3.0 }
  ];

  // Dummy data for Platform Based Success Rate
  const platformSuccessData = [
    { platform: 'LG', rate: 88 },
    { platform: 'Samsung', rate: 83 },
    { platform: 'ROKU', rate: 80 },
    { platform: 'Fire TV', rate: 77 },
    { platform: 'VIZIO', rate: 75 }
  ];

  // Dummy data for QR Code Conversion Funnel
  const qrFunnelData = [
    { stage: 'Impressions', value: 125000 },
    { stage: 'Conversions', value: 5200 },
    { stage: 'QR Scans', value: 2850 }
  ];

  // Dummy data for Engagement by Time & Day (heatmap)
  const timeSlots = ['2a', '4a', '6a', '8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p', '12a'];
  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  // Generate realistic engagement patterns based on time of day
  const getEngagementValue = (day, time) => {
    const timeIndex = timeSlots.indexOf(time);
    const basePattern = {
      '2a': 15,   // Very low early morning
      '4a': 75,   // High early morning
      '6a': 85,   // High morning
      '8a': 90,   // Peak morning
      '10a': 88,  // High morning
      '12p': 45,  // Dip at noon
      '2p': 80,   // High afternoon
      '4p': 85,   // High afternoon
      '6p': 75,   // Moderate evening
      '8p': 40,   // Lower late evening
      '10p': 35,  // Lower late evening
      '12a': 80   // High at midnight
    };

    let value = basePattern[time] || 50;

    // Weekend adjustments (Saturday and Sunday have slightly different patterns)
    if (day === 'Sa' || day === 'Su') {
      if (time === '12p') value = 50; // Less of a dip on weekends
      if (time === '8p' || time === '10p') value += 10; // Higher evening engagement on weekends
    }

    // Add slight variation for different days
    const dayVariation = {
      'Mo': 0, 'Tu': 2, 'We': -3, 'Th': 1, 'Fr': 3, 'Sa': 5, 'Su': 4
    };
    value += dayVariation[day] || 0;

    // Ensure value stays within 0-100 range
    return Math.max(0, Math.min(100, value));
  };

  const generateHeatmapData = () => {
    const data = [];
    days.forEach((day, dayIdx) => {
      timeSlots.forEach((time, timeIdx) => {
        const value = getEngagementValue(day, time);
        data.push({ day, time, value, dayIdx, timeIdx });
      });
    });
    return data;
  };
  const heatmapData = generateHeatmapData();

  const getHeatmapColor = (value) => {
    // Blue gradient from dark to bright
    if (value < 30) return 'rgba(30, 41, 57, 1)';      // Low
    if (value < 60) return 'rgba(25, 60, 184, 1)';   // Slight high
    if (value < 85) return 'rgba(20, 71, 230, 1)';   // More high
    return 'rgba(21, 93, 252, 1)';                    // Highest
  };

  const platformColors = {
    'LG': '#EF4444',
    'Samsung': '#3B82F6',
    'ROKU': '#A855F7',
    'Fire TV': '#F97316',
    'VIZIO': '#10B981'
  };

  const handleBrandChange = (brandName) => {
    setSelectedBrand(brandName);
  };

  return (
    <div className="publisher-container">
      <Header
        selectedBrand={selectedBrand}
        onBrandChange={handleBrandChange}
      />

      <div className="publisher-content">
        {/* First Part: KPI Cards */}
        <div className="publisher-kpi-section">
          <div className="publisher-kpi-card publisher-kpi-card--blue">
            <div className="publisher-kpi-header">
              <div className="publisher-kpi-title">Total Impressions</div>
              <div className={`publisher-kpi-change publisher-kpi-change--${kpiData.impressions.changeType}`}>
                <img src={increIcon} alt="Increase" className="publisher-kpi-arrow" />
                {kpiData.impressions.change}
              </div>
            </div>
            <img src={totalImpressionsIcon} alt="Total Impressions" className="publisher-kpi-icon" />
            <div className="publisher-kpi-value">{kpiData.impressions.value}</div>
            <div className="publisher-kpi-subtitle">{kpiData.impressions.subtitle}</div>
          </div>

          <div className="publisher-kpi-card publisher-kpi-card--purple">
            <div className="publisher-kpi-header">
              <div className="publisher-kpi-title">Total Conversions</div>
              <div className={`publisher-kpi-change publisher-kpi-change--${kpiData.conversions.changeType}`}>
                <img src={increIcon} alt="Increase" className="publisher-kpi-arrow" />
                {kpiData.conversions.change}
              </div>
            </div>
            <img src={totalConversionsIcon} alt="Total Conversions" className="publisher-kpi-icon" />
            <div className="publisher-kpi-main-row">
              <div className="publisher-kpi-value">{kpiData.conversions.value}</div>
              <div className="publisher-kpi-secondary">{kpiData.conversions.secondaryValue}</div>
            </div>
            <div className="publisher-kpi-subtitle">{kpiData.conversions.subtitle}</div>
          </div>

          <div className="publisher-kpi-card publisher-kpi-card--orange">
            <div className="publisher-kpi-header">
              <div className="publisher-kpi-title">Avg. Time to Action</div>
              <div className={`publisher-kpi-change publisher-kpi-change--${kpiData.avgTimeToAction.changeType}`}>
                <img src={decreIcon} alt="Decrease" className="publisher-kpi-arrow" />
                {kpiData.avgTimeToAction.change}
              </div>
            </div>
            <img src={avgTimeToActionIcon} alt="Avg Time to Action" className="publisher-kpi-icon" />
            <div className="publisher-kpi-main-row">
              <div className="publisher-kpi-value">{kpiData.avgTimeToAction.value}</div>
              <div className="publisher-kpi-secondary publisher-kpi-secondary--orange">{kpiData.avgTimeToAction.secondaryValue}</div>
            </div>
            <div className="publisher-kpi-subtitle">{kpiData.avgTimeToAction.subtitle}</div>
          </div>

          <div className="publisher-kpi-card publisher-kpi-card--green">
            <div className="publisher-kpi-header">
              <div className="publisher-kpi-title">Engagements/Session</div>
              <div className={`publisher-kpi-change publisher-kpi-change--${kpiData.engagementsPerSession.changeType}`}>
                <img src={increIcon} alt="Increase" className="publisher-kpi-arrow" />
                {kpiData.engagementsPerSession.change}
              </div>
            </div>
            <img src={engagementsIcon} alt="Engagements" className="publisher-kpi-icon" />
            <div className="publisher-kpi-main-row">
              <div className="publisher-kpi-value">{kpiData.engagementsPerSession.value}</div>
              <div className="publisher-kpi-secondary publisher-kpi-secondary--green">{kpiData.engagementsPerSession.secondaryValue}</div>
            </div>
            <div className="publisher-kpi-subtitle">{kpiData.engagementsPerSession.subtitle}</div>
          </div>
        </div>

        {/* Second Part: Dashboard Charts */}
        <div className="publisher-dashboard-section">
          {/* Conversion Rate Over Time */}
          <div className="publisher-chart-card publisher-chart-card--large">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">Conversion Rate Over Time</div>
                <div className="publisher-chart-subtitle">Last 8 weeks</div>
              </div>
              <div className="publisher-chart-change publisher-chart-change--positive">
                <img src={increIcon} alt="Increase" className="publisher-chart-arrow" />
                +18.2%
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={conversionRateData}>
                <defs>
                  <linearGradient id="conversionRateGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                <XAxis dataKey="date" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #2D3748',
                    borderRadius: '8px',
                    color: '#E2E8F0'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#conversionRateGradient)"
                  dot={{ fill: '#3B82F6', r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Platform Based Avg. Engagements/Session */}
          <div className="publisher-chart-card">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">Platform Based Avg. Engagements/Session</div>
                <div className="publisher-chart-subtitle">User interaction metrics</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={platformEngagementsData} layout="vertical" margin={{ left: 10, right: 10, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                <XAxis type="number" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} />
                <YAxis
                  dataKey="platform"
                  type="category"
                  stroke="#E2E8F0"
                  tick={{ fill: '#E2E8F0', fontSize: 14, fontWeight: 500 }}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #2D3748',
                    borderRadius: '8px',
                    color: '#E2E8F0'
                  }}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {platformEngagementsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={platformColors[entry.platform]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Platform Based Conversion Rate */}
          <div className="publisher-chart-card">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">Platform Based Conversion Rate</div>
                <div className="publisher-chart-subtitle">Performance by device</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={platformConversionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                <XAxis dataKey="platform" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #2D3748',
                    borderRadius: '8px',
                    color: '#E2E8F0'
                  }}
                />
                <Bar dataKey="rate" radius={[8, 8, 0, 0]}>
                  {platformConversionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={platformColors[entry.platform]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement by Time & Day */}
          <div className="publisher-chart-card">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">Engagement by Time & Day</div>
              </div>
            </div>
            <div className="publisher-heatmap-container">
              <div className="publisher-heatmap-grid">
                <div className="publisher-heatmap-header-row">
                  <div className="publisher-heatmap-day-label"></div>
                  {timeSlots.map(time => (
                    <div key={time} className="publisher-heatmap-time-label">{time}</div>
                  ))}
                </div>
                {days.map((day, dayIdx) => (
                  <div key={day} className="publisher-heatmap-day-row">
                    <div className="publisher-heatmap-day-label">{day}</div>
                    {timeSlots.map((time, timeIdx) => {
                      const cell = heatmapData.find(d => d.day === day && d.time === time);
                      return (
                        <div
                          key={`${day}-${time}`}
                          className="publisher-heatmap-cell"
                          style={{ backgroundColor: getHeatmapColor(cell?.value || 0) }}
                          title={`${day} ${time}: ${cell?.value || 0}%`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="publisher-heatmap-legend">
                <span>Low</span>
                <div className="publisher-heatmap-legend-gradient"></div>
                <span>High</span>
              </div>
            </div>
          </div>

          {/* Platform Based Success Rate */}
          <div className="publisher-chart-card publisher-chart-card--success-rate">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">Platform Based Success Rate</div>
                <div className="publisher-chart-subtitle">Completion percentage</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={platformSuccessData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                <XAxis dataKey="platform" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #2D3748',
                    borderRadius: '8px',
                    color: '#E2E8F0'
                  }}
                />
                <Bar dataKey="rate" radius={[8, 8, 0, 0]}>
                  {platformSuccessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={platformColors[entry.platform]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* QR Code Conversion Funnel */}
          <div className="publisher-chart-card publisher-chart-card--funnel">
            <div className="publisher-chart-header">
              <div>
                <div className="publisher-chart-title">QR Code Conversion Funnel</div>
                <div className="publisher-chart-subtitle">Journey from impressions to QR scans</div>
              </div>
            </div>
            <div className="publisher-funnel-container">
              <div className="publisher-funnel-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={qrFunnelData} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                    <XAxis
                      type="number"
                      stroke="#94A3B8"
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                      domain={[0, 140000]}
                      ticks={[0, 35000, 70000, 105000, 140000]}
                    />
                    <YAxis
                      dataKey="stage"
                      type="category"
                      stroke="#E2E8F0"
                      tick={{ fill: '#E2E8F0', fontSize: 14, fontWeight: 500 }}
                      width={100}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E293B',
                        border: '1px solid #2D3748',
                        borderRadius: '8px',
                        color: '#E2E8F0'
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      <Cell fill="#3B82F6" />
                      <Cell fill="#A855F7" />
                      <Cell fill="#10B981" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="publisher-funnel-metrics">
                <div className="publisher-funnel-metric-card publisher-funnel-metric-card--impressions">
                  <img src={impressionsIcon} alt="Impressions" className="publisher-funnel-metric-icon" />
                  <div className="publisher-funnel-metric-content">
                    <div className="publisher-funnel-metric-label">Impressions</div>
                    <div className="publisher-funnel-metric-value">125,000</div>
                    <div className="publisher-funnel-metric-desc">Starting point</div>
                  </div>
                </div>
                <div className="publisher-funnel-metric-card publisher-funnel-metric-card--conversions">
                  <img src={conversionsIcon} alt="Conversions" className="publisher-funnel-metric-icon" />
                  <div className="publisher-funnel-metric-content">
                    <div className="publisher-funnel-metric-label">Conversions</div>
                    <div className="publisher-funnel-metric-value">5,200</div>
                    <div className="publisher-funnel-metric-desc">4.16% conv. rate</div>
                  </div>
                </div>
                <div className="publisher-funnel-metric-card publisher-funnel-metric-card--qrscans">
                  <img src={qrScansIcon} alt="QR Scans" className="publisher-funnel-metric-icon" />
                  <div className="publisher-funnel-metric-content">
                    <div className="publisher-funnel-metric-label">QR Scans</div>
                    <div className="publisher-funnel-metric-value">2,850</div>
                    <div className="publisher-funnel-metric-desc">54.8% scan rate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Publisher;

