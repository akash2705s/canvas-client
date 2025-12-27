import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './css/TechnicalTab.css';
import avgLatencyIcon from '../../../assets/Technical/avg_latency.svg';
import errorRateIcon from '../../../assets/Technical/error_rate.svg';
import loadTimeIcon from '../../../assets/Technical/load_time.svg';
import bufferRateIcon from '../../../assets/Technical/buffer_rate.svg';
import deviceIcon from '../../../assets/Technical/device.svg';

// Dummy data for device distribution
const deviceDistributionData = [
  { name: 'LG WebOS 6.0', value: 32.5, color: '#3b82f6' },
  { name: 'Samsung Tizen 7', value: 28.3, color: '#8b5cf6' },
  { name: 'ROKU OS 12', value: 22.1, color: '#ec4899' },
  { name: 'Fire TV 9', value: 12.4, color: '#10b981' },
  { name: 'Other', value: 4.7, color: '#6b7280' },
];

function TechnicalTab() {
  return (
    <div className="technical-tab-container">
      {/* Top Row: KPI Widgets */}
      <div className="technical-kpi-row">
        {/* Avg Latency Widget */}
        <div className="technical-kpi-widget technical-kpi-widget--blue">
          <div className="technical-kpi-header">
            <div className="technical-kpi-icon">
              <img src={avgLatencyIcon} alt="Avg Latency" width="32" height="32" />
            </div>
            <div className="technical-kpi-title">Avg Latency</div>
          </div>
          <div className="technical-kpi-content">
            <div className="technical-kpi-value">142ms</div>
            <div className="technical-kpi-status technical-kpi-status--good">Excellent</div>
          </div>
        </div>

        {/* Error Rate Widget */}
        <div className="technical-kpi-widget technical-kpi-widget--green">
          <div className="technical-kpi-header">
            <div className="technical-kpi-icon">
              <img src={errorRateIcon} alt="Error Rate" width="32" height="32" />
            </div>
            <div className="technical-kpi-title">Error Rate</div>
          </div>
          <div className="technical-kpi-content">
            <div className="technical-kpi-value">0.8%</div>
            <div className="technical-kpi-status technical-kpi-status--good">Low</div>
          </div>
        </div>

        {/* Load Time Widget */}
        <div className="technical-kpi-widget technical-kpi-widget--purple">
          <div className="technical-kpi-header">
            <div className="technical-kpi-icon">
              <img src={loadTimeIcon} alt="Load Time" width="32" height="32" />
            </div>
            <div className="technical-kpi-title">Load Time</div>
          </div>
          <div className="technical-kpi-content">
            <div className="technical-kpi-value">1.2s</div>
            <div className="technical-kpi-status technical-kpi-status--good">Fast</div>
          </div>
        </div>

        {/* Buffer Rate Widget */}
        <div className="technical-kpi-widget technical-kpi-widget--red">
          <div className="technical-kpi-header">
            <div className="technical-kpi-icon">
              <img src={bufferRateIcon} alt="Buffer Rate" width="32" height="32" />
            </div>
            <div className="technical-kpi-title">Buffer Rate</div>
          </div>
          <div className="technical-kpi-content">
            <div className="technical-kpi-value">2.1%</div>
            <div className="technical-kpi-status technical-kpi-status--good">Good</div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Device Distribution */}
      <div className="technical-device-row">
        {/* Device Distribution Pie Chart */}
        <div className="technical-device-chart-panel">
          <h3 className="technical-panel-title">Device Distribution</h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={deviceDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {deviceDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#020617',
                  border: '1px solid #1f2937',
                  borderRadius: '10px',
                  color: '#e5e7eb',
                }}
                formatter={(value) => [`${value}%`, 'Percentage']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Device Breakdown List */}
        <div className="technical-device-breakdown-panel">
          <h3 className="technical-panel-title">Device Breakdown</h3>
          <div className="technical-device-list">
            {deviceDistributionData.map((device, index) => (
              <div key={device.name} className="technical-device-item">
                <img src={deviceIcon} alt="Device" className="technical-device-icon" />
                <div className="technical-device-content">
                  <div className="technical-device-name">{device.name}</div>
                  <div className="technical-device-bar-container">
                    <div
                      className="technical-device-bar"
                      style={{
                        width: `${device.value}%`,
                        backgroundColor: device.color
                      }}
                    ></div>
                  </div>
                </div>
                <div className="technical-device-percentage">{device.value}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TechnicalTab;

