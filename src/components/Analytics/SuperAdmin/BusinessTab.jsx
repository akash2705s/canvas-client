import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import './css/BusinessTab.css';
import cpmUpliftIcon from '../../../assets/Business/cpm_unit.svg';
import interactiveCpmIcon from '../../../assets/Business/interactive_cpm.svg';
import totalRevenueIcon from '../../../assets/Business/total_revenue.svg';
import perInteractionIcon from '../../../assets/Business/per_interaction.svg';

// Dummy data for campaign comparison
const campaignComparisonData = [
  {
    campaign: 'Holiday Sale',
    impressions: 240000,
    interactions: 190000,
    revenue: 8500
  },
  {
    campaign: 'Winter Special',
    impressions: 190000,
    interactions: 140000,
    revenue: 7500
  },
  {
    campaign: 'New Year',
    impressions: 180000,
    interactions: 130000,
    revenue: 7200
  },
  {
    campaign: 'Spring Launch',
    impressions: 150000,
    interactions: 100000,
    revenue: 6000
  }
];

function BusinessTab() {
  return (
    <div className="business-tab-container">
      {/* Top Row: KPI Cards */}
      <div className="business-kpi-row">
        {/* CPM Uplift Card */}
        <div className="business-kpi-card business-kpi-card--green">
          <div className="business-kpi-header-row">
            <div className="business-kpi-icon">
              <img src={cpmUpliftIcon} alt="CPM Uplift" width="32" height="32" />
            </div>
            <div className="business-kpi-title">CPM Uplift</div>
          </div>
          <div className="business-kpi-content">
            <div className="business-kpi-value">245%</div>
            <div className="business-kpi-caption">vs standard ads</div>
          </div>
        </div>

        {/* Interactive CPM Card */}
        <div className="business-kpi-card business-kpi-card--blue">
          <div className="business-kpi-header-row">
            <div className="business-kpi-icon">
              <img src={interactiveCpmIcon} alt="Interactive CPM" width="32" height="32" />
            </div>
            <div className="business-kpi-title">Interactive CPM</div>
          </div>
          <div className="business-kpi-content">
            <div className="business-kpi-value">$43.13</div>
            <div className="business-kpi-caption">Standard: $12.5</div>
          </div>
        </div>

        {/* Total Revenue Card */}
        <div className="business-kpi-card business-kpi-card--purple">
          <div className="business-kpi-header-row">
            <div className="business-kpi-icon">
              <img src={totalRevenueIcon} alt="Total Revenue" width="32" height="32" />
            </div>
            <div className="business-kpi-title">Total Revenue</div>
            <span className="business-kpi-pill business-kpi-pill--positive">+18.3%</span>
          </div>
          <div className="business-kpi-content">
            <div className="business-kpi-value">$10,587.46</div>
          </div>
        </div>

        {/* Per Interaction Card */}
        <div className="business-kpi-card business-kpi-card--red">
          <div className="business-kpi-header-row">
            <div className="business-kpi-icon">
              <img src={perInteractionIcon} alt="Per Interaction" width="32" height="32" />
            </div>
            <div className="business-kpi-title">Per Interaction</div>
          </div>
          <div className="business-kpi-content">
            <div className="business-kpi-value">$0.055</div>
            <div className="business-kpi-caption">Revenue</div>
          </div>
        </div>
      </div>

      {/* Campaign Comparison Chart */}
      <div className="business-chart-card">
        <h3 className="business-chart-title">Campaign Comparison</h3>
        <ResponsiveContainer width="100%" height={450}>
          <BarChart
            data={campaignComparisonData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="campaign"
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              angle={0}
              textAnchor="middle"
              height={80}
            />
            <YAxis
              stroke="#9ca3af"
              domain={[0, 260000]}
              ticks={[0, 65000, 130000, 195000, 260000]}
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #1f2937',
                borderRadius: '10px',
                color: '#e5e7eb',
              }}
              formatter={(value, name) => {
                if (name === 'revenue') {
                  return [`$${value.toLocaleString()}`, 'Revenue ($)'];
                }
                return [value.toLocaleString(), name];
              }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
            />
            <Bar dataKey="impressions" fill="#3b82f6" name="Impressions" radius={[8, 8, 0, 0]} />
            <Bar dataKey="interactions" fill="#8b5cf6" name="Interactions" radius={[8, 8, 0, 0]} />
            <Bar dataKey="revenue" fill="#10b981" name="Revenue ($)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default BusinessTab;

