import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import './css/BehavioralTab.css';
import avgTimeIcon from '../../../assets/Behaviourial/avgti.svg';
import hesitationRateIcon from '../../../assets/Behaviourial/hesitation_rate.svg';
import dwellPatternIcon from '../../../assets/Behaviourial/dwell_pattern.svg';

// Dummy data for time to interact distribution
const timeToInteractData = [
  { interval: '0-5s', count: 44000 },
  { interval: '5-10s', count: 67000 },
  { interval: '10-15s', count: 54000 },
  { interval: '15-20s', count: 18000 },
  { interval: '20s+', count: 8000 },
];

function BehavioralTab() {
  return (
    <div className="behavioral-tab-container">
      {/* Time to Interact Distribution Chart */}
      <div className="behavioral-chart-card">
        <h3 className="behavioral-chart-title">Time to Interact Distribution</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={timeToInteractData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis 
              dataKey="interval" 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9ca3af"
              domain={[0, 80000]}
              ticks={[0, 20000, 40000, 60000, 80000]}
              style={{ fontSize: '12px' }}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#9ca3af' } }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #1f2937',
                borderRadius: '10px',
                color: '#e5e7eb',
              }}
              formatter={(value) => [value.toLocaleString(), 'Count']}
            />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {timeToInteractData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill="#3b82f6" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Metric Cards Row */}
      <div className="behavioral-metrics-row">
        {/* Avg Time to Interact Card */}
        <div className="behavioral-metric-card">
          <div className="behavioral-metric-header">
            <div className="behavioral-metric-icon">
              <img src={avgTimeIcon} alt="Avg Time to Interact" width="34" height="34" />
            </div>
            <div className="behavioral-metric-label">Avg Time to Interact</div>
          </div>
          <div className="behavioral-metric-content">
            <div className="behavioral-metric-value">8.3s</div>
            <div className="behavioral-metric-caption">From ad start</div>
          </div>
        </div>

        {/* Hesitation Rate Card */}
        <div className="behavioral-metric-card">
          <div className="behavioral-metric-header">
            <div className="behavioral-metric-icon">
              <img src={hesitationRateIcon} alt="Hesitation Rate" width="34" height="34" />
            </div>
            <div className="behavioral-metric-label">Hesitation Rate</div>
          </div>
          <div className="behavioral-metric-content">
            <div className="behavioral-metric-value">23.4%</div>
            <div className="behavioral-metric-caption">Users who paused</div>
          </div>
        </div>

        {/* Dwell Pattern Card */}
        <div className="behavioral-metric-card">
          <div className="behavioral-metric-header">
            <div className="behavioral-metric-icon">
              <img src={dwellPatternIcon} alt="Dwell Pattern" width="34" height="34" />
            </div>
            <div className="behavioral-metric-label">Dwell Pattern</div>
          </div>
          <div className="behavioral-metric-content">
            <div className="behavioral-metric-value">Peak</div>
            <div className="behavioral-metric-caption">At 00:15 mark</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BehavioralTab;

