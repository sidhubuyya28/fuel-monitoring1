import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ShieldAlert, BarChart3, HelpCircle, Fuel, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function Consumption({ vehicles, theftLogs, refuelLogs }) {
  // 1. Weekly Fuel Consumption Trend Data
  const weeklyConsumptionData = [
    { name: 'Mon', Volvo: 140, Scania: 160, Mercedes: 90 },
    { name: 'Tue', Volvo: 155, Scania: 142, Mercedes: 95 },
    { name: 'Wed', Volvo: 170, Scania: 180, Mercedes: 110 },
    { name: 'Thu', Volvo: 130, Scania: 150, Mercedes: 85 },
    { name: 'Fri', Volvo: 185, Scania: 175, Mercedes: 120 },
    { name: 'Sat', Volvo: 90, Scania: 80, Mercedes: 60 },
    { name: 'Sun', Volvo: 70, Scania: 95, Mercedes: 40 },
  ];

  // Calculate dynamic average efficiency
  const totalFleetEfficiency = (vehicles.reduce((acc, v) => acc + v.efficiency, 0) / vehicles.length).toFixed(1);

  // 2. Efficiency Comparison Chart Data
  const efficiencyData = vehicles.map(v => ({
    name: v.id,
    fullName: v.name.split(' ')[0],
    efficiency: v.efficiency,
    capacity: v.fuelCapacity,
  }));

  // Custom tooltips styling for charts matching our dark theme HSL colors
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: '#111726',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            boxShadow: '0 10px 20px rgba(0,0,0,0.3)'
          }}
        >
          <p style={{ fontWeight: 'bold', marginBottom: '6px', color: '#fff' }}>{label}</p>
          {payload.map((pld, idx) => (
            <div key={idx} style={{ color: pld.color, display: 'flex', gap: '8px', justifyContent: 'space-between', margin: '2px 0' }}>
              <span>{pld.name}:</span>
              <span style={{ fontWeight: 'bold' }}>{pld.value} L</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomEfficiencyTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: '#111726',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            boxShadow: '0 10px 20px rgba(0,0,0,0.3)'
          }}
        >
          <p style={{ fontWeight: 'bold', marginBottom: '4px', color: '#fff' }}>{payload[0].payload.fullName} ({label})</p>
          <p style={{ color: 'hsl(var(--color-accent))', margin: '2px 0' }}>
            Efficiency: <strong style={{ color: '#fff' }}>{payload[0].value} L/100km</strong>
          </p>
          <p style={{ color: 'hsl(var(--text-secondary))', margin: '2px 0' }}>
            Fuel Capacity: <strong style={{ color: '#fff' }}>{payload[0].payload.capacity} L</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ animation: 'slide-in 0.4s ease-out' }}>
      
      {/* Dynamic Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="metric-icon-box" style={{ background: 'hsla(var(--color-accent), 0.1)', color: 'hsl(var(--color-accent))' }}>
            <BarChart3 size={24} />
          </div>
          <div>
            <span className="metric-label" style={{ fontSize: '0.75rem' }}>Fleet Average Fuel Efficiency</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginTop: '0.2rem' }}>
              {totalFleetEfficiency} L/100km
            </div>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Computed from active sensors</span>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="metric-icon-box emerald" style={{ background: 'hsla(var(--color-emerald), 0.1)', color: 'hsl(var(--color-emerald))' }}>
            <Fuel size={24} />
          </div>
          <div>
            <span className="metric-label" style={{ fontSize: '0.75rem' }}>Estimated Carbon Savings</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginTop: '0.2rem' }}>
              +382.5 kg CO₂
            </div>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--color-emerald))' }}>Optimal routing bypasses</span>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="metric-icon-box crimson" style={{ background: 'hsla(var(--color-crimson), 0.1)', color: 'hsl(var(--color-crimson))' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <span className="metric-label" style={{ fontSize: '0.75rem' }}>Total Fuel Stolen Incident</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginTop: '0.2rem', color: 'hsl(var(--color-crimson))' }}>
              {theftLogs.reduce((sum, log) => sum + log.litersStolen, 0).toFixed(1)} L
            </div>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))' }}>Across {theftLogs.length} anomalies</span>
          </div>
        </div>
      </div>

      {/* Main Charts Split */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Weekly Consumption Graph */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
            Weekly Fuel Consumption Trend (Liters)
          </h3>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <LineChart data={weeklyConsumptionData}>
                <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--text-muted))" fontSize={12} tickLine={false} />
                <YAxis stroke="hsl(var(--text-muted))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '0.8rem', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="Volvo" stroke="hsl(var(--color-accent))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Scania" stroke="hsl(var(--color-emerald))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Mercedes" stroke="hsl(var(--color-amber))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vehicle Efficiency Bar Chart */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
            Sensor Fuel Efficiency (L/100km)
          </h3>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={efficiencyData}>
                <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--text-muted))" fontSize={12} tickLine={false} />
                <YAxis stroke="hsl(var(--text-muted))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomEfficiencyTooltip />} />
                <Bar dataKey="efficiency" fill="hsl(var(--color-accent))" radius={[8, 8, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Fuel Theft Logs Grid Panel */}
      <div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
          <ShieldAlert size={20} color="hsl(var(--color-crimson))" />
          Fleet Fuel Theft & Anomaly Audits
        </h3>

        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Vehicle ID</th>
                <th>Driver Profile</th>
                <th>Estimated Loss</th>
                <th>Flagged Depot Area</th>
                <th>Time Logged</th>
                <th>Audit Action</th>
              </tr>
            </thead>
            <tbody>
              {theftLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '3rem' }}>
                    <ShieldCheck size={32} color="hsl(var(--color-emerald))" style={{ marginBottom: '0.5rem', opacity: 0.7 }} />
                    <p style={{ fontSize: '0.85rem' }}>No theft incident logs written.</p>
                  </td>
                </tr>
              ) : (
                theftLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 700, color: 'hsl(var(--color-crimson))' }}>{log.vehicleId}</td>
                    <td>
                      <div>{log.driver}</div>
                      <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>{log.vehicleName}</span>
                    </td>
                    <td style={{ color: 'hsl(var(--color-crimson))', fontWeight: 700 }}>-{log.litersStolen} L</td>
                    <td>{log.locationName}</td>
                    <td style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
                      {new Date(log.date).toLocaleDateString()} at {new Date(log.date).toLocaleTimeString()}
                    </td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          backgroundColor: log.status === 'Resolved' ? 'hsla(var(--color-emerald), 0.15)' : 'hsla(var(--color-amber), 0.15)',
                          color: log.status === 'Resolved' ? 'hsl(var(--color-emerald))' : 'hsl(var(--color-amber))',
                          cursor: 'pointer'
                        }}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
