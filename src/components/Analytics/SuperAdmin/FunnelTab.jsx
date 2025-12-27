import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import './css/FunnelTab.css';

// Dummy data for conversion funnel
const funnelData = [
  {
    stage: 'Viewable',
    percentage: 100,
    users: 245680,
    dropOff: 0,
    color: '#3b82f6'
  },
  {
    stage: 'Engaged',
    percentage: 85,
    users: 208828,
    dropOff: 15.0,
    color: '#8b5cf6'
  },
  {
    stage: 'Interacted',
    percentage: 78.3,
    users: 192340,
    dropOff: 6.7,
    color: '#fbbf24'
  },
  {
    stage: 'QR Scan',
    percentage: 34.2,
    users: 84002,
    dropOff: 44.1,
    color: '#10b981'
  }
];

function FunnelTab() {
  return (
    <div className="funnel-tab-container">
      {/* Left Panel: Conversion Funnel Chart */}
      <div className="funnel-chart-panel">
        <h3 className="funnel-panel-title">Conversion Funnel</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={funnelData}
            layout="vertical"
            margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
            <XAxis 
              type="number" 
              domain={[0, 100]}
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              ticks={[0, 25, 50, 75, 100]}
            />
            <YAxis 
              type="category" 
              dataKey="stage" 
              stroke="#9ca3af"
              style={{ fontSize: '14px', fontWeight: '500' }}
              width={80}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #1f2937',
                borderRadius: '10px',
                color: '#e5e7eb',
              }}
              formatter={(value) => [`${value}%`, 'Percentage']}
            />
            <Bar 
              dataKey="percentage" 
              radius={[0, 8, 8, 0]}
              barSize={50}
            >
              {funnelData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Right Panel: Funnel Breakdown */}
      <div className="funnel-breakdown-panel">
        <h3 className="funnel-panel-title">Funnel Breakdown</h3>
        <div className="funnel-breakdown-list">
          {funnelData.map((item, index) => (
            <div key={item.stage} className="funnel-breakdown-item">
              <div className="funnel-item-header">
                <div className="funnel-item-dot" style={{ backgroundColor: item.color }}></div>
                <div className="funnel-item-content">
                  <div className="funnel-item-stage">{item.stage}</div>
                </div>
              </div>
              
              {/* Progress Bar with percentage and users on top right */}
              <div className="funnel-progress-wrapper">
                <div className="funnel-progress-bar-container">
                  <div 
                    className="funnel-progress-bar" 
                    style={{ 
                      width: `${item.percentage}%`,
                      backgroundColor: item.color
                    }}
                  ></div>
                </div>
                <div className="funnel-progress-stats">
                  <span className="funnel-item-percentage">{item.percentage}%</span>
                  <span className="funnel-item-users">({item.users.toLocaleString()} users)</span>
                </div>
              </div>

              {/* Drop-off Rate */}
              {item.dropOff > 0 && (
                <div className="funnel-dropoff">
                  Drop-off: <span className="funnel-dropoff-value">{item.dropOff}%</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FunnelTab;

