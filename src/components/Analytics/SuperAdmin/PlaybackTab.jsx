import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './css/PlaybackTab.css';
import peakInteractionIcon from '../../../assets/Playback/peak_interaction.svg';
import videoStateIcon from '../../../assets/Playback/video_state.svg';
import completionRateIcon from '../../../assets/Playback/completion_rate.svg';

// Dummy data for interaction timeline
const interactionTimelineData = [
  { time: '00:05', interactions: 5000 },
  { time: '00:10', interactions: 7500 },
  { time: '00:15', interactions: 11000 },
  { time: '00:20', interactions: 15000 },
  { time: '00:25', interactions: 18000 },
  { time: '00:30', interactions: 19500 },
];

function PlaybackTab() {
  return (
    <div className="playback-tab-container">
      {/* Interaction Timeline Chart */}
      <div className="playback-chart-card">
        <h3 className="playback-chart-title">Interaction Timeline</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart
            data={interactionTimelineData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorInteractions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis 
              dataKey="time" 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9ca3af"
              domain={[0, 20000]}
              ticks={[0, 5000, 10000, 15000, 20000]}
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #1f2937',
                borderRadius: '10px',
                color: '#e5e7eb',
              }}
              formatter={(value) => [value.toLocaleString(), 'Interactions']}
            />
            <Area
              type="natural"
              dataKey="interactions"
              stroke="#3b82f6"
              fill="url(#colorInteractions)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Data Cards Row */}
      <div className="playback-cards-row">
        {/* Peak Interaction Card */}
        <div className="playback-data-card">
          <div className="playback-card-header">
            <div className="playback-card-icon">
              <img src={peakInteractionIcon} alt="Peak Interaction" width="34" height="34" />
            </div>
            <div className="playback-card-title">Peak Interaction</div>
          </div>
          <div className="playback-card-content">
            <div className="playback-card-value">00:25</div>
            <div className="playback-card-subtitle">Video timestamp</div>
          </div>
        </div>

        {/* Video State Card */}
        <div className="playback-data-card">
          <div className="playback-card-header">
            <div className="playback-card-icon">
              <img src={videoStateIcon} alt="Video State" width="34" height="34" />
            </div>
            <div className="playback-card-title">Video State</div>
          </div>
          <div className="playback-card-content">
            <div className="playback-card-value">Playing</div>
            <div className="playback-card-subtitle">Most common</div>
          </div>
        </div>

        {/* Completion Rate Card */}
        <div className="playback-data-card">
          <div className="playback-card-header">
            <div className="playback-card-icon">
              <img src={completionRateIcon} alt="Completion Rate" width="34" height="34" />
            </div>
            <div className="playback-card-title">Completion Rate</div>
          </div>
          <div className="playback-card-content">
            <div className="playback-card-value">87.3%</div>
            <div className="playback-card-subtitle">Watched to end</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlaybackTab;

