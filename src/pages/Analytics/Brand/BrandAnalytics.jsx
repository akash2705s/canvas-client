import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import './BrandAnalytics.css';
import engagementRateIcon from '../../../assets/Brand_analytics/eng_rate.png';
import avgTimeEngagedIcon from '../../../assets/Brand_analytics/avgte.png';
import intentSignalsIcon from '../../../assets/Brand_analytics/intentsignal.png';
import increIcon from '../../../assets/Brand_analytics/incre.png';
import userIcon from '../../../assets/Brand_analytics/user.png';
import timeSpentIcon from '../../../assets/Brand_analytics/timespent.png';
import uedIcon from '../../../assets/Brand_analytics/ued.png';
import dateIcon from '../../../assets/Brand_analytics/date.png';

function BrandAnalytics() {
    const navigate = useNavigate();
    const [selectedDateRange, setSelectedDateRange] = useState('Last 7 Days');

    // Dummy data for "What Did Users Do?"
    const userActionsData = [
        { action: 'Product Selection', users: 15600, percentage: 82.3 },
        { action: 'See More Clicked', users: 12800, percentage: 67.5 },
        { action: 'QR Scanned', users: 9200, percentage: 48.5 },
        { action: 'Deep Link', users: 6700, percentage: 35.3 }
    ];

    // Dummy data for "Time Spent by Ad Type"
    const timeSpentData = [
        { type: 'Commerce', seconds: 45 },
        { type: 'Experiential', seconds: 62 },
        { type: 'Poll/Quiz', seconds: 28 },
        { type: 'Form', seconds: 35 },
        { type: 'QR Reveal', seconds: 50 }
    ];

    // Dummy data for User Engagement Depth
    const engagementDepthData = [
        { actions: '1 Action', users: 4200, percentage: 22.1 },
        { actions: '2 Actions', users: 6800, percentage: 35.8 },
        { actions: '3 Actions', users: 5100, percentage: 26.9 },
        { actions: '4+ Actions', users: 2900, percentage: 15.2 }
    ];

    // Gradient colors for user actions bars
    const getGradientColor = (index) => {
        const gradients = [
            'linear-gradient(90deg, #3B82F6 0%, #A855F7 100%)',
            'linear-gradient(90deg, #3B82F6 0%, #A855F7 100%)',
            'linear-gradient(90deg, #3B82F6 0%, #A855F7 100%)',
            'linear-gradient(90deg, #3B82F6 0%, #A855F7 100%)'
        ];
        return gradients[index % gradients.length];
    };

    return (
        <div className="brand-analytics">
            {/* Header Section */}
            <div className="brand-analytics-header">
                <div className="brand-analytics-nav">
                    <button className="brand-analytics-back-btn" onClick={() => navigate(-1)}>
                        <span className="brand-analytics-back-icon">←</span>
                        <span>Back to Campaigns</span>
                    </button>
                </div>
                <div className="brand-analytics-title-section">
                    <h1 className="brand-analytics-title">New Laptop Series 2026</h1>
                    <p className="brand-analytics-subtitle">Brand Performance Dashboard</p>
                </div>
                <div className="brand-analytics-date-selector">
                    <img src={dateIcon} alt="Date" className="brand-analytics-calendar-icon" />
                    <select
                        value={selectedDateRange}
                        onChange={(e) => setSelectedDateRange(e.target.value)}
                        className="brand-analytics-date-select"
                    >
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                        <option>Last 90 Days</option>
                    </select>
                    <span className="brand-analytics-dropdown-icon">▼</span>
                </div>
            </div>

            {/* KPI Cards Section */}
            <div className="brand-analytics-kpi-section">
                <div className="brand-analytics-kpi-card brand-analytics-kpi-card--blue">
                    <div className="brand-analytics-kpi-icon-container brand-analytics-kpi-icon-container--blue">
                        <img src={engagementRateIcon} alt="Engagement Rate" className="brand-analytics-kpi-icon" />
                    </div>
                    <div className="brand-analytics-kpi-content">
                        <div className="brand-analytics-kpi-label">Engagement Rate</div>
                        <div className="brand-analytics-kpi-value">78.3%</div>
                        <div className="brand-analytics-kpi-trend">
                            <img src={increIcon} alt="Increase" className="brand-analytics-trend-arrow" />
                            <span className="brand-analytics-trend-text">+5.2% vs last period</span>
                        </div>
                    </div>
                </div>

                <div className="brand-analytics-kpi-card brand-analytics-kpi-card--purple">
                    <div className="brand-analytics-kpi-icon-container brand-analytics-kpi-icon-container--purple">
                        <img src={avgTimeEngagedIcon} alt="Avg Time Engaged" className="brand-analytics-kpi-icon" />
                    </div>
                    <div className="brand-analytics-kpi-content">
                        <div className="brand-analytics-kpi-label">Avg Time Engaged</div>
                        <div className="brand-analytics-kpi-value">45.2s</div>
                        <div className="brand-analytics-kpi-trend">
                            <img src={increIcon} alt="Increase" className="brand-analytics-trend-arrow" />
                            <span className="brand-analytics-trend-text">+8.1s vs last period</span>
                        </div>
                    </div>
                </div>

                <div className="brand-analytics-kpi-card brand-analytics-kpi-card--green">
                    <div className="brand-analytics-kpi-icon-container brand-analytics-kpi-icon-container--green">
                        <img src={intentSignalsIcon} alt="Intent Signals" className="brand-analytics-kpi-icon" />
                    </div>
                    <div className="brand-analytics-kpi-content">
                        <div className="brand-analytics-kpi-label">Intent Signals</div>
                        <div className="brand-analytics-kpi-value">82.3%</div>
                        <div className="brand-analytics-kpi-trend">
                            <img src={increIcon} alt="Increase" className="brand-analytics-trend-arrow" />
                            <span className="brand-analytics-trend-text">Strong purchase intent</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* What Did Users Do? Section */}
            <div className="brand-analytics-chart-section">
                <div className="brand-analytics-chart-card">
                    <div className="brand-analytics-chart-header">
                        <div className="brand-analytics-chart-title-row">
                            <img src={userIcon} alt="What Did Users Do?" className="brand-analytics-chart-icon" />
                            <h2 className="brand-analytics-chart-title">What Did Users Do?</h2>
                        </div>
                    </div>
                    <div className="brand-analytics-horizontal-chart">
                        {userActionsData.map((item, index) => (
                            <div key={index} className="brand-analytics-action-row">
                                <div className="brand-analytics-action-left">
                                    <div className="brand-analytics-action-label">{item.action}</div>
                                    <div className="brand-analytics-action-bar-container">
                                        <div
                                            className="brand-analytics-action-bar"
                                            style={{
                                                width: `${item.percentage}%`,
                                                background: getGradientColor(index)
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="brand-analytics-action-stats">
                                    <span className="brand-analytics-action-users">{item.users.toLocaleString()} users</span>
                                    <span className="brand-analytics-action-percentage-badge">{item.percentage}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Time Spent by Ad Type Section */}
            <div className="brand-analytics-chart-section">
                <div className="brand-analytics-chart-card">
                    <div className="brand-analytics-chart-header">
                        <div className="brand-analytics-chart-title-row">
                            <img src={timeSpentIcon} alt="Time Spent by Ad Type" className="brand-analytics-chart-icon" />
                            <h2 className="brand-analytics-chart-title">Time Spent by Ad Type</h2>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={timeSpentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                            <XAxis
                                dataKey="type"
                                tick={{ fill: '#94A3B8', fontSize: 12 }}
                                axisLine={{ stroke: '#2D3748' }}
                            />
                            <YAxis
                                domain={[0, 80]}
                                tick={{ fill: '#94A3B8', fontSize: 12 }}
                                axisLine={{ stroke: '#2D3748' }}
                                label={{ value: 'Seconds', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1E293B',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: '#FFFFFF'
                                }}
                            />
                            <Bar dataKey="seconds" fill="#A855F7" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* User Engagement Depth Section */}
            <div className="brand-analytics-chart-section">
                <div className="brand-analytics-chart-card">
                    <div className="brand-analytics-chart-header">
                        <div className="brand-analytics-chart-title-row">
                            <img src={uedIcon} alt="User Engagement Depth" className="brand-analytics-chart-icon" />
                            <h2 className="brand-analytics-chart-title">User Engagement Depth</h2>
                        </div>
                    </div>
                    <div className="brand-analytics-depth-cards">
                        {engagementDepthData.map((item, index) => (
                            <div key={index} className="brand-analytics-depth-card">
                                <div className="brand-analytics-depth-actions">{item.actions}</div>
                                <div className="brand-analytics-depth-users">{item.users.toLocaleString()}</div>
                                <div className="brand-analytics-depth-percentage">{item.percentage}%</div>
                            </div>
                        ))}
                    </div>
                    <div className="brand-analytics-insight-box">
                        <div className="brand-analytics-insight-icon">💡</div>
                        <div className="brand-analytics-insight-content">
                            <div className="brand-analytics-insight-title">Insight</div>
                            <div className="brand-analytics-insight-text">
                                77.9% of users take 2 or more actions, showing high intent and engagement quality.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BrandAnalytics;

