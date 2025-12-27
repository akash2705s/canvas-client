import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header';
import { getDefaultBrandName } from '../../../utils/auth';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts';
import './DSP.css';
import lgLogo from '../../../assets/Env/Lg.svg';
import samsungLogo from '../../../assets/Env/samsung.svg';
import rokuLogo from '../../../assets/Env/roku.svg';
import vizioLogo from '../../../assets/Env/vizio.svg';
import firetvLogo from '../../../assets/Env/firetv.svg';
import engagementRateIcon from '../../../assets/DSP/EngagementRate.svg';
import avgEngagementTimeIcon from '../../../assets/DSP/avget.svg';
import engagementDepthIcon from '../../../assets/DSP/engage_depth.svg';
import intentSignalRateIcon from '../../../assets/DSP/intenr_sr.svg';
import timeToFirstActionIcon from '../../../assets/DSP/TFA.svg';
import ertIcon from '../../../assets/DSP/ert.svg';
import aetfIcon from '../../../assets/DSP/aetf.svg';
import engagedepthIcon from '../../../assets/DSP/engagedepth.svg';
import viewToEngageIcon from '../../../assets/DSP/view_to_engage.svg';
import envIcon from '../../../assets/DSP/env.svg';
import isrIcon from '../../../assets/DSP/isr.svg';
import sacrIcon from '../../../assets/DSP/sacr.svg';
import deepLinksIcon from '../../../assets/DSP/deep_links.svg';
import fpcIcon from '../../../assets/DSP/fpc.svg';

function DSP() {
    const navigate = useNavigate();
    const [selectedBrand, setSelectedBrand] = useState(getDefaultBrandName() || 'Select Brand');
    const [selectedDateRange, setSelectedDateRange] = useState('Last 7 Days');
    const [selectedPlatform, setSelectedPlatform] = useState('All Platforms');

    // Dummy data for Engagement Rate Trend
    const engagementRateData = [
        { date: 'Dec 18', rate: 72.5 },
        { date: 'Dec 19', rate: 73.8 },
        { date: 'Dec 20', rate: 75.2 },
        { date: 'Dec 21', rate: 76.5 },
        { date: 'Dec 22', rate: 77.9 },
        { date: 'Dec 23', rate: 79.2 },
        { date: 'Dec 24', rate: 80.5 }
    ];

    // Dummy data for Avg Engagement Time by Format
    const formatEngagementData = [
        { format: 'Commerce', time: 45.2, sessions: 2500 },
        { format: 'Experiential', time: 62.8, sessions: 8900 },
        { format: 'Poll/Quiz', time: 28.5, sessions: 5600 },
        { format: 'Form', time: 38.0, sessions: 3200 },
        { format: 'QR Reveal', time: 52.0, sessions: 4100 }
    ];

    const formatColors = {
        'Commerce': '#3B82F6',
        'Experiential': '#A855F7',
        'Poll/Quiz': '#C084FC',
        'Form': '#10B981',
        'QR Reveal': '#F97316'
    };

    // Dummy data for Engagement Depth
    const engagementDepthData = [
        { actions: '1 Action', count: 4200, percentage: 22.1 },
        { actions: '2 Actions', count: 6900, percentage: 35.8 },
        { actions: '3 Actions', count: 5000, percentage: 26.9 },
        { actions: '4+ Actions', count: 2900, percentage: 15.2 }
    ];

    // Dummy data for Format Performance Comparison
    const formatPerformanceData = [
        { format: 'Spin Wheel', engagement: 84.2, avgTime: 60 },
        { format: 'L-Banner', engagement: 75, avgTime: 42 },
        { format: 'Poll', engagement: 80, avgTime: 27 },
        { format: 'Form', engagement: 68, avgTime: 36 },
        { format: 'Floating', engagement: 70, avgTime: 33 }
    ];

    // Dummy data for View-to-Engagement Funnel
    const funnelData = [
        { stage: 'Views', users: 125400, percentage: 100, dropoff: 16.8, color: '#3B82F6' },
        { stage: 'Hover/Focus', users: 104300, percentage: 83.2, dropoff: 4.9, color: '#A855F7' },
        { stage: 'First Action', users: 98200, percentage: 78.3, dropoff: 8.5, color: '#A855F7' },
        { stage: 'Completion', users: 87600, percentage: 69.8, dropoff: 0, color: '#10B981' }
    ];

    // Platform logo mapping
    const platformLogos = {
        'LG': lgLogo,
        'Samsung': samsungLogo,
        'ROKU': rokuLogo,
        'VIZIO': vizioLogo,
        'Fire TV': firetvLogo
    };

    // Dummy data for Environment Performance
    const platformPerformanceData = [
        { platform: 'LG', engagement: 78.3, avgTime: 45.2, stability: 99.2 },
        { platform: 'Samsung', engagement: 82.1, avgTime: 48.6, stability: 98.8 },
        { platform: 'ROKU', engagement: 85.7, avgTime: 52.1, stability: 99.5 },
        { platform: 'VIZIO', engagement: 79.8, avgTime: 46.3, stability: 98.5 },
        { platform: 'Fire TV', engagement: 88.4, avgTime: 54.7, stability: 99.7 }
    ];

    const radarData = platformPerformanceData.map(p => ({
        platform: p.platform,
        'Engagement %': p.engagement,
        'Stability %': p.stability
    }));

    // Dummy data for Intent Signal Rate
    const intentSignalData = [
        { signal: 'Product Selection', count: 15600, percentage: 82.3 },
        { signal: 'See More Clicked', count: 12800, percentage: 67.5 },
        { signal: 'QR Scanned', count: 9200, percentage: 48.5 },
        { signal: 'Deep Link', count: 6700, percentage: 35.3 }
    ];

    // Dummy data for Scan / Action Completion Rate
    const scanCompletionData = [
        { type: 'QR Scans', count: 9200, percentage: 48.5, label: 'of engaged' },
        { type: 'Deep Links', count: 6700, percentage: 35.3, label: 'of engaged' },
        { type: 'Completion Rate', count: null, percentage: 72.8, label: 'High completion' }
    ];

    // Dummy data for Time-to-First-Action
    const timeToActionData = [
        { range: '0-2s', count: 12400, percentage: 63.2 },
        { range: '2-5s', count: 4800, percentage: 24.5 },
        { range: '5-10s', count: 1900, percentage: 9.7 },
        { range: '10s+', count: 500, percentage: 2.6 }
    ];

    const handleBrandChange = (brandName) => {
        setSelectedBrand(brandName);
    };

    return (
        <div className="dsp-container">
            <Header
                selectedBrand={selectedBrand}
                onBrandChange={handleBrandChange}
            />

            <div className="dsp-content">
                {/* First Section: Header/Navigation */}
                <div className="dsp-header-section">
                    <div className="dsp-header-left">
                        <button className="dsp-back-button" onClick={() => navigate(-1)}>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Back to Campaigns
                        </button>
                        <div className="dsp-title-section">
                            <h1 className="dsp-title">Q1 Mobile Campaign</h1>
                            <p className="dsp-subtitle">Complete Analytics Dashboard</p>
                        </div>
                    </div>
                    <div className="dsp-header-right">
                        <div className="dsp-filter-button">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M2 4H14M4 8H12M6 12H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            <span>{selectedDateRange}</span>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <div className="dsp-filter-button">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M8 2V14M2 8H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            <span>{selectedPlatform}</span>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Second Section: KPI Cards */}
                <div className="dsp-kpi-section">
                    <div className="dsp-kpi-card dsp-kpi-card--blue">
                        <div className="dsp-kpi-header">
                            <div className="dsp-kpi-title">Engagement Rate</div>
                            <img src={engagementRateIcon} alt="Engagement Rate" className="dsp-kpi-icon" />
                        </div>
                        <div className="dsp-kpi-value">78.3%</div>
                        <div className="dsp-kpi-change dsp-kpi-change--positive">+5.2% vs last period</div>
                    </div>

                    <div className="dsp-kpi-card dsp-kpi-card--purple">
                        <div className="dsp-kpi-header">
                            <div className="dsp-kpi-title">Avg Engagement Time</div>
                            <img src={avgEngagementTimeIcon} alt="Avg Engagement Time" className="dsp-kpi-icon" />
                        </div>
                        <div className="dsp-kpi-value">45.2s</div>
                        <div className="dsp-kpi-change dsp-kpi-change--positive">+8.1s vs last period</div>
                    </div>

                    <div className="dsp-kpi-card dsp-kpi-card--maroon">
                        <div className="dsp-kpi-header">
                            <div className="dsp-kpi-title">Engagement Depth</div>
                            <img src={engagementDepthIcon} alt="Engagement Depth" className="dsp-kpi-icon" />
                        </div>
                        <div className="dsp-kpi-value">2.8x</div>
                        <div className="dsp-kpi-subtitle">Avg actions/session</div>
                    </div>

                    <div className="dsp-kpi-card dsp-kpi-card--green">
                        <div className="dsp-kpi-header">
                            <div className="dsp-kpi-title">Intent Signal Rate</div>
                            <img src={intentSignalRateIcon} alt="Intent Signal Rate" className="dsp-kpi-icon" />
                        </div>
                        <div className="dsp-kpi-value">82.3%</div>
                        <div className="dsp-kpi-subtitle dsp-kpi-subtitle--green">High purchase intent</div>
                    </div>

                    <div className="dsp-kpi-card dsp-kpi-card--brown">
                        <div className="dsp-kpi-header">
                            <div className="dsp-kpi-title">Time to First Action</div>
                            <img src={timeToFirstActionIcon} alt="Time to First Action" className="dsp-kpi-icon" />
                        </div>
                        <div className="dsp-kpi-value">1.8s</div>
                        <div className="dsp-kpi-subtitle">Median time</div>
                    </div>
                </div>

                {/* Third Section: Engagement Rate Trend Chart */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={ertIcon} alt="Engagement Rate Trend" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Engagement Rate Trend (Primary KPI)</div>
                                <div className="dsp-chart-arrow-up">↑</div>
                            </div>
                            <div className="dsp-chart-badge">Replaces CTR for CTV</div>
                        </div>
                        <ResponsiveContainer width="100%" height={400}>
                            <AreaChart data={engagementRateData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="engagementRateGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.5} />
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#94A3B8"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94A3B8"
                                    domain={[0, 100]}
                                    ticks={[0, 25, 50, 75, 100]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    label={{ value: 'Engagement %', angle: -90, position: 'insideLeft', fill: '#94A3B8' }}
                                />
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
                                    fill="url(#engagementRateGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                        <div className="dsp-insight-box">
                            <div className="dsp-insight-icon">📊</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">DSP Insight</div>
                                <div className="dsp-insight-text">
                                    Engagement rate of 78.3% shows strong user interaction. This metric is immediately understandable to DSPs and replaces traditional CTR for CTV environments.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Fourth Section: Avg Engagement Time by Format */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={aetfIcon} alt="Avg Engagement Time by Format" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Avg Engagement Time by Format (Critical Differentiator)</div>
                            </div>
                            <div className="dsp-chart-badge dsp-chart-badge--purple">Attention Metric</div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={formatEngagementData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                                <XAxis
                                    dataKey="format"
                                    stroke="#94A3B8"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94A3B8"
                                    domain={[0, 80]}
                                    ticks={[0, 20, 40, 60, 80]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    label={{ value: 'Seconds', angle: -90, position: 'insideLeft', fill: '#94A3B8' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1E293B',
                                        border: '1px solid #2D3748',
                                        borderRadius: '8px',
                                        color: '#E2E8F0'
                                    }}
                                />
                                <Bar dataKey="time" radius={[8, 8, 0, 0]}>
                                    {formatEngagementData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={formatColors[entry.format]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="dsp-format-cards">
                            <div className="dsp-format-card">
                                <div className="dsp-format-label">Commerce</div>
                                <div className="dsp-format-value">45.2</div>
                                <div className="dsp-format-sessions">2,500 sessions</div>
                            </div>
                            <div className="dsp-format-card">
                                <div className="dsp-format-label">Experiential</div>
                                <div className="dsp-format-value">62.8</div>
                                <div className="dsp-format-sessions">8,900 sessions</div>
                            </div>
                            <div className="dsp-format-card">
                                <div className="dsp-format-label">Poll/Quiz</div>
                                <div className="dsp-format-value">28.5</div>
                                <div className="dsp-format-sessions">5,600 sessions</div>
                            </div>
                        </div>
                        <div className="dsp-insight-box dsp-insight-box--red">
                            <div className="dsp-insight-icon">📊</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">DSP Insight</div>
                                <div className="dsp-insight-text">
                                    DSPs think in attention, not clicks. Experiential formats average 62.8s of engagement, proving deep user immersion beyond traditional ad formats.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Fifth Section: Engagement Depth */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={engagedepthIcon} alt="Engagement Depth" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Engagement Depth (Actions per Session)</div>
                            </div>
                            <div className="dsp-chart-metrics">
                                <div className="dsp-metric-pill dsp-metric-pill--pink">Avg: 2.8</div>
                                <div className="dsp-metric-pill dsp-metric-pill--green">Max: 4+</div>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={engagementDepthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                                <XAxis
                                    dataKey="actions"
                                    stroke="#94A3B8"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94A3B8"
                                    domain={[0, 8000]}
                                    ticks={[0, 2000, 4000, 6000, 8000]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1E293B',
                                        border: '1px solid #2D3748',
                                        borderRadius: '8px',
                                        color: '#E2E8F0'
                                    }}
                                    formatter={(value, name) => [value.toLocaleString(), 'Sessions']}
                                />
                                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                    {engagementDepthData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill="#A855F7" />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="dsp-intent-signal">
                            <div className="dsp-intent-signal-text">
                                77.9% of users take 2+ actions per session, proving this is not accidental engagement but intentional interaction showing strong purchase intent.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sixth Section: View-to-Engagement Funnel */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={viewToEngageIcon} alt="View-to-Engagement Funnel" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">View-to-Engagement Funnel (Must-Have for DSPs)</div>
                            </div>
                            <div className="dsp-chart-badge dsp-chart-badge--green">Conversion Funnel</div>
                        </div>
                        <div className="dsp-funnel-container">
                            {funnelData.map((stage, index) => (
                                <div key={index} className="dsp-funnel-stage">
                                    <div className="dsp-funnel-stage-header">
                                        <div className="dsp-funnel-number" style={{ backgroundColor: stage.color }}>
                                            {index + 1}
                                        </div>
                                        <div className="dsp-funnel-stage-info">
                                            <div className="dsp-funnel-stage-label">{stage.stage}</div>
                                            <div className="dsp-funnel-stage-metrics">
                                                <span className="dsp-funnel-users">{stage.users.toLocaleString()}</span>
                                                <span className="dsp-funnel-percentage">{stage.percentage}%</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="dsp-funnel-bar-container">
                                        <div
                                            className="dsp-funnel-bar"
                                            style={{
                                                width: `${stage.percentage}%`,
                                                backgroundColor: stage.color
                                            }}
                                        />
                                    </div>
                                    {stage.dropoff > 0 && (
                                        <div className="dsp-funnel-dropoff">Drop-off: {stage.dropoff}%</div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="dsp-insight-box dsp-insight-box--green">
                            <div className="dsp-insight-icon">✓</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">Optimization Insight</div>
                                <div className="dsp-insight-text">
                                    Healthy 83.2% hover rate proves ad visibility. 69.8% completion rate shows strong follow-through. Drop-offs are natural and show optimization potential.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Format Performance Comparison Section */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={fpcIcon} alt="Format Performance Comparison" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Format Performance Comparison</div>
                            </div>
                            <div className="dsp-chart-badge dsp-chart-badge--orange">System-Level View</div>
                        </div>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={formatPerformanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                                <XAxis
                                    dataKey="format"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    axisLine={{ stroke: '#2D3748' }}
                                />
                                <YAxis
                                    yAxisId="left"
                                    label={{ value: 'Engagement %', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 12 }}
                                    domain={[0, 100]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    axisLine={{ stroke: '#2D3748' }}
                                />
                                <YAxis
                                    yAxisId="right"
                                    orientation="right"
                                    label={{ value: 'Avg Time (s)', angle: 90, position: 'insideRight', fill: '#94A3B8', fontSize: 12 }}
                                    domain={[0, 60]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                    axisLine={{ stroke: '#2D3748' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1E293B',
                                        border: '1px solid #334155',
                                        borderRadius: '8px',
                                        color: '#FFFFFF'
                                    }}
                                />
                                <Legend
                                    wrapperStyle={{ paddingTop: '20px' }}
                                    iconType="square"
                                />
                                <Bar
                                    yAxisId="left"
                                    dataKey="engagement"
                                    fill="#A855F7"
                                    name="Engagement %"
                                    radius={[4, 4, 0, 0]}
                                />
                                <Bar
                                    yAxisId="right"
                                    dataKey="avgTime"
                                    fill="#F97316"
                                    name="Avg Time (s)"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="dsp-insight-box dsp-insight-box--orange">
                            <div className="dsp-insight-icon">💡</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">Agency Insight</div>
                                <div className="dsp-insight-text">
                                    Format comparison helps agencies choose the right ad unit. Spin Wheel leads with 84.2% engagement, making Canvas look like a complete system, not just a widget.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Seventh Section: Environment Performance */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={envIcon} alt="Environment Performance" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Environment Performance (OEM Proof)</div>
                            </div>
                            <div className="dsp-chart-badge">Platform Stability</div>
                        </div>
                        <div className="dsp-platform-cards">
                            {platformPerformanceData.map((platform, index) => (
                                <div key={index} className="dsp-platform-card">
                                    <div className="dsp-platform-logo-container">
                                        <img
                                            src={platformLogos[platform.platform]}
                                            alt={platform.platform}
                                            className={`dsp-platform-logo ${platform.platform === 'LG' ? 'dsp-platform-logo--small' : ''}`}
                                        />
                                    </div>
                                    <div className="dsp-platform-name">{platform.platform}</div>
                                    <div className="dsp-platform-metrics">
                                        <div className="dsp-platform-metric">
                                            <span className="dsp-platform-metric-label">Engagement</span>
                                            <span className="dsp-platform-metric-value">{platform.engagement}%</span>
                                        </div>
                                        <div className="dsp-platform-metric">
                                            <span className="dsp-platform-metric-label">Avg Time</span>
                                            <span className="dsp-platform-metric-value">{platform.avgTime}</span>
                                        </div>
                                        <div className="dsp-platform-metric">
                                            <span className="dsp-platform-metric-label">Stability</span>
                                            <span className="dsp-platform-metric-value dsp-platform-stability">{platform.stability}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <ResponsiveContainer width="100%" height={400}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="#2D3748" />
                                <PolarAngleAxis
                                    dataKey="platform"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <PolarRadiusAxis
                                    angle={90}
                                    domain={[0, 100]}
                                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                                />
                                <Radar
                                    name="Engagement %"
                                    dataKey="Engagement %"
                                    stroke="#A855F7"
                                    fill="#A855F7"
                                    fillOpacity={0.3}
                                />
                                <Radar
                                    name="Stability %"
                                    dataKey="Stability %"
                                    stroke="#10B981"
                                    fill="#10B981"
                                    fillOpacity={0.3}
                                />
                                <Legend
                                    wrapperStyle={{ paddingTop: '20px' }}
                                    iconType="square"
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                        <div className="dsp-insight-box dsp-insight-box--blue">
                            <div className="dsp-insight-icon">📊</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">OEM Proof</div>
                                <div className="dsp-insight-text">
                                    99.5%+ stability across all platforms proves Canvas doesn't break OEM stacks. Fire TV leads with 88.4% engagement and 99.7% uptime. DSPs want this predictability.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Eighth Section: Intent Signal Rate */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={isrIcon} alt="Intent Signal Rate" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Intent Signal Rate (Post-Impression Intent)</div>
                            </div>
                            <div className="dsp-chart-badge dsp-chart-badge--green">Way Stronger than CTR</div>
                        </div>
                        <div className="dsp-intent-cards">
                            {intentSignalData.map((signal, index) => (
                                <div key={index} className="dsp-intent-card">
                                    <div className="dsp-intent-card-header">
                                        <div className="dsp-intent-card-title">{signal.signal}</div>
                                        <div className="dsp-intent-card-percentage">{signal.percentage}%</div>
                                    </div>
                                    <div className="dsp-intent-card-count">{signal.count.toLocaleString()}</div>
                                    <div className="dsp-intent-progress-bar">
                                        <div
                                            className="dsp-intent-progress-fill"
                                            style={{ width: `${signal.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="dsp-powerful-metric">
                            <div className="dsp-powerful-metric-icon">🎯</div>
                            <div className="dsp-powerful-metric-text">
                                <strong>Powerful Metric:</strong> 82.3% product selection rate shows post-impression intent. This is way stronger than CTR and bridges the gap between TV viewing and action.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ninth Section: Scan / Action Completion Rate */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={sacrIcon} alt="Scan / Action Completion Rate" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Scan / Action Completion Rate</div>
                            </div>
                            <div className="dsp-chart-badge">TV → Mobile Bridge</div>
                        </div>
                        <div className="dsp-scan-cards">
                            {scanCompletionData.map((item, index) => {
                                const iconMap = {
                                    0: sacrIcon,      // QR Scans
                                    1: deepLinksIcon, // Deep Links
                                    2: isrIcon        // Completion Rate
                                };
                                return (
                                    <div key={index} className={`dsp-scan-card dsp-scan-card--${index === 0 ? 'blue' : index === 1 ? 'purple' : 'green'}`}>
                                        <div className="dsp-scan-card-header">
                                            <img src={iconMap[index]} alt={item.type} className="dsp-scan-card-icon" />
                                            <div className="dsp-scan-card-title">{item.type}</div>
                                        </div>
                                        <div className="dsp-scan-card-value">
                                            {item.count ? item.count.toLocaleString() : `${item.percentage}%`}
                                        </div>
                                        <div className={`dsp-scan-card-label dsp-scan-card-label--${index === 0 ? 'blue' : index === 1 ? 'purple' : 'green'}`}>
                                            {item.percentage}% {item.label}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="dsp-insight-box dsp-insight-box--mobile">
                            <div className="dsp-insight-icon">📱</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">Mobile Bridge</div>
                                <div className="dsp-insight-text">
                                    72.8% completion rate validates QR isn't just decorative. Successfully bridges TV → mobile with strong follow-through and downstream action.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tenth Section: Time-to-First-Action */}
                <div className="dsp-chart-section">
                    <div className="dsp-chart-card">
                        <div className="dsp-chart-header">
                            <div className="dsp-chart-title-row">
                                <img src={timeToFirstActionIcon} alt="Time-to-First-Action" className="dsp-chart-icon" />
                                <div className="dsp-chart-title">Time-to-First-Action (Immediacy Metric)</div>
                            </div>
                            <div className="dsp-chart-metrics">
                                <div className="dsp-metric-pill dsp-metric-pill--yellow">Median: 1.8s</div>
                                <div className="dsp-metric-pill dsp-metric-pill--green">63.2% within 2s</div>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={timeToActionData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                                <XAxis
                                    dataKey="range"
                                    stroke="#94A3B8"
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94A3B8"
                                    domain={[0, 14000]}
                                    ticks={[0, 3500, 7000, 10500, 14000]}
                                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1E293B',
                                        border: '1px solid #2D3748',
                                        borderRadius: '8px',
                                        color: '#E2E8F0'
                                    }}
                                />
                                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                    {timeToActionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill="#F97316" />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <div className="dsp-time-cards">
                            {timeToActionData.map((item, index) => (
                                <div key={index} className="dsp-time-card">
                                    <div className="dsp-time-card-title">{item.range}</div>
                                    <div className="dsp-time-card-count">{item.count.toLocaleString()}</div>
                                    <div className="dsp-time-card-percentage">{item.percentage}%</div>
                                </div>
                            ))}
                        </div>
                        <div className="dsp-insight-box dsp-insight-box--yellow">
                            <div className="dsp-insight-icon">⚡</div>
                            <div className="dsp-insight-content">
                                <div className="dsp-insight-title">UX Quality Proof</div>
                                <div className="dsp-insight-text">
                                    63.2% of users act within 2 seconds, proving immediacy and excellent UX quality. Fast response time shows intuitive interface and clear value proposition.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DSP;

