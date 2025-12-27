import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './css/EngagementTab.css';
import dwellTimeIcon from '../../../assets/Engagements/dwelltime.svg';
import hoverIcon from '../../../assets/Engagements/hover.svg';
import navigationIcon from '../../../assets/Engagements/navigation.svg';
import selectionIcon from '../../../assets/Engagements/selection.svg';

// Dummy data for engagement over time with wavy/fluctuating pattern
const engagementOverTimeData = [
  { time: '00:00', dwellTime: 10, hover: 6, navigation: 4, optionSelection: 2 },
  { time: '00:05', dwellTime: 14, hover: 10, navigation: 7, optionSelection: 4 },
  { time: '00:10', dwellTime: 18, hover: 14, navigation: 9, optionSelection: 6 },
  { time: '00:15', dwellTime: 16, hover: 12, navigation: 8, optionSelection: 5 },
  { time: '00:20', dwellTime: 22, hover: 18, navigation: 12, optionSelection: 9 },
  { time: '00:25', dwellTime: 20, hover: 16, navigation: 11, optionSelection: 8 },
  { time: '00:30', dwellTime: 25, hover: 20, navigation: 14, optionSelection: 11 },
  { time: '00:35', dwellTime: 23, hover: 19, navigation: 13, optionSelection: 10 },
  { time: '00:40', dwellTime: 28, hover: 23, navigation: 16, optionSelection: 13 },
  { time: '00:45', dwellTime: 26, hover: 21, navigation: 15, optionSelection: 12 },
  { time: '00:50', dwellTime: 30, hover: 25, navigation: 18, optionSelection: 15 },
  { time: '00:55', dwellTime: 28, hover: 23, navigation: 17, optionSelection: 14 },
];

function EngagementTab() {
  return (
    <div className="engagement-tab-container">
      {/* Engagement Over Time Chart */}
      <div className="engagement-chart-card">
        <h3 className="engagement-chart-title">Engagement Over Time</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart
            data={engagementOverTimeData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorDwellTime" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorHover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorNavigation" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorOptionSelection" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#ec4899" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="time"
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              interval={1}
            />
            <YAxis
              stroke="#9ca3af"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #1f2937',
                borderRadius: '10px',
                color: '#e5e7eb',
              }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
            />
            <Area
              type="natural"
              dataKey="dwellTime"
              stackId="1"
              stroke="#6366f1"
              fill="url(#colorDwellTime)"
              name="Dwell Time"
              strokeWidth={2}
            />
            <Area
              type="natural"
              dataKey="hover"
              stackId="1"
              stroke="#8b5cf6"
              fill="url(#colorHover)"
              name="Hover"
              strokeWidth={2}
            />
            <Area
              type="natural"
              dataKey="navigation"
              stackId="1"
              stroke="#10b981"
              fill="url(#colorNavigation)"
              name="Navigation"
              strokeWidth={2}
            />
            <Area
              type="natural"
              dataKey="optionSelection"
              stackId="1"
              stroke="#ec4899"
              fill="url(#colorOptionSelection)"
              name="Option Selection"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* KPI Cards Row */}
      <div className="engagement-kpi-row">
        {/* Dwell Time Card */}
        <div className="engagement-kpi-card">
          <div className="engagement-kpi-header">
            <div className="engagement-kpi-icon">
              <img src={dwellTimeIcon} alt="Dwell Time" width="34" height="34" />
            </div>
            <div className="engagement-kpi-label">Dwell Time</div>
          </div>
          <div className="engagement-kpi-content">
            <div className="engagement-kpi-value">18.5s</div>
            <div className="engagement-kpi-caption">Avg per session</div>
          </div>
        </div>

        {/* Hover Events Card */}
        <div className="engagement-kpi-card">
          <div className="engagement-kpi-header">
            <div className="engagement-kpi-icon">
              <img src={hoverIcon} alt="Hover Events" width="34" height="34" />
            </div>
            <div className="engagement-kpi-label">Hover Events</div>
          </div>
          <div className="engagement-kpi-content">
            <div className="engagement-kpi-value">67.2k</div>
            <div className="engagement-kpi-caption">Total events</div>
          </div>
        </div>

        {/* Navigation Card */}
        <div className="engagement-kpi-card">
          <div className="engagement-kpi-header">
            <div className="engagement-kpi-icon">
              <img src={navigationIcon} alt="Navigation" width="34" height="34" />
            </div>
            <div className="engagement-kpi-label">Navigation</div>
          </div>
          <div className="engagement-kpi-content">
            <div className="engagement-kpi-value">42.8k</div>
            <div className="engagement-kpi-caption">Total clicks</div>
          </div>
        </div>

        {/* Selections Card */}
        <div className="engagement-kpi-card">
          <div className="engagement-kpi-header">
            <div className="engagement-kpi-icon">
              <img src={selectionIcon} alt="Selections" width="34" height="34" />
            </div>
            <div className="engagement-kpi-label">Selections</div>
          </div>
          <div className="engagement-kpi-content">
            <div className="engagement-kpi-value">58.3k</div>
            <div className="engagement-kpi-caption">Options chosen</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EngagementTab;

