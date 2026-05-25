import React from 'react';
import { Fuel, TrendingUp, AlertTriangle, ShieldCheck, DollarSign, Waves, RefreshCw } from 'lucide-react';
import FuelTankVisual from '../components/FuelTankVisual';

export default function Dashboard({
  vehicles,
  selectedVehicle,
  setSelectedVehicle,
  refuelLogs,
  theftLogs,
  alerts,
  stats,
  onTriggerTheftSimulation
}) {
  // Aggregate stats dynamically in frontend if loading
  const totalFuelLiters = vehicles.reduce((sum, v) => sum + v.currentFuel, 0);
  const totalCapacityLiters = vehicles.reduce((sum, v) => sum + v.fuelCapacity, 0);
  const avgFuelPercent = Math.round((totalFuelLiters / (totalCapacityLiters || 1)) * 100);

  const activeAlertsCount = alerts.length + vehicles.filter(v => v.status === 'Alert').length;

  return (
    <div className="dashboard-content" style={{ animation: 'slide-in 0.4s ease-out' }}>
      
      {/* 1. Quick Metrics Grid */}
      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-icon-box">
            <Fuel size={24} />
          </div>
          <div className="metric-data">
            <span className="metric-label">Total Fleet Level</span>
            <span className="metric-value">{totalFuelLiters.toFixed(1)} L</span>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--color-emerald))', marginTop: '0.15rem' }}>
              {avgFuelPercent}% fleet capacity
            </span>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-box emerald">
            <TrendingUp size={24} />
          </div>
          <div className="metric-data">
            <span className="metric-label">Fleet Efficiency</span>
            <span className="metric-value">28.8 L/100k</span>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))', marginTop: '0.15rem' }}>
              Target: 30.0 L/100k
            </span>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-box">
            <DollarSign size={24} />
          </div>
          <div className="metric-data">
            <span className="metric-label">Refueling Cost</span>
            <span className="metric-value">$1,254.40</span>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.15rem' }}>
              Past 7 Days
            </span>
          </div>
        </div>

        <div className="card metric-card">
          <div className={`metric-icon-box ${activeAlertsCount > 0 ? 'crimson' : 'emerald'}`}>
            {activeAlertsCount > 0 ? <AlertTriangle size={24} /> : <ShieldCheck size={24} />}
          </div>
          <div className="metric-data">
            <span className="metric-label">Fleet Alerts</span>
            <span className="metric-value" style={{ color: activeAlertsCount > 0 ? 'hsl(var(--color-crimson))' : 'inherit' }}>
              {activeAlertsCount} Active
            </span>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))', marginTop: '0.15rem' }}>
              {activeAlertsCount > 0 ? 'Urgent action required' : 'Systems secured'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Dashboard Split Layout */}
      <div className="dashboard-grid">
        
        {/* Left Column: Fleet List */}
        <div className="vehicles-panel">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
            Active Fleet Sensor Telemetry
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {vehicles.map((v) => {
              const fuelPct = Math.round((v.currentFuel / v.fuelCapacity) * 100);
              let barColor = 'hsl(var(--color-emerald))';
              if (fuelPct < 15) barColor = 'hsl(var(--color-crimson))';
              else if (fuelPct < 45) barColor = 'hsl(var(--color-amber))';

              return (
                <div
                  key={v.id}
                  className={`vehicle-row-card ${selectedVehicle?.id === v.id ? 'selected' : ''}`}
                  onClick={() => setSelectedVehicle(v)}
                >
                  <div className="vehicle-name-info">
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{v.id} - {v.name.split(' ')[0]}</span>
                    <span className="vehicle-plate">{v.plate}</span>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>Driver</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 500, marginTop: '0.15rem' }}>{v.driver.split(' ')[0]}</div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>Live Fuel Level</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginTop: '0.15rem' }}>
                      {v.currentFuel} L <span style={{ color: barColor, fontSize: '0.75rem' }}>({fuelPct}%)</span>
                    </div>
                    <div className="progress-bar-container">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${fuelPct}%`, backgroundColor: barColor }}
                      ></div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>Speed</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginTop: '0.15rem' }}>{v.speed} km/h</div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className={`status-badge ${v.status.toLowerCase()}`}>
                      {v.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Dials & Live Alert Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Active Fuel Dials Card */}
          {selectedVehicle && (
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
                <Waves size={18} color="hsl(var(--color-accent))" />
                Live Tank Level: {selectedVehicle.id}
              </h3>
              
              <FuelTankVisual
                currentFuel={selectedVehicle.currentFuel}
                fuelCapacity={selectedVehicle.fuelCapacity}
              />

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: 'var(--border-glass)',
                  fontSize: '0.85rem'
                }}
              >
                <div>
                  <span style={{ color: 'hsl(var(--text-muted))' }}>Temp Sensor:</span>
                  <div style={{ fontWeight: 600, marginTop: '0.15rem' }}>{selectedVehicle.fuelTemp} °C</div>
                </div>
                <div>
                  <span style={{ color: 'hsl(var(--text-muted))' }}>GPS Coordinate:</span>
                  <div style={{ fontWeight: 600, marginTop: '0.15rem', fontSize: '0.75rem' }}>
                    {selectedVehicle.coordinates.lat.toFixed(4)}, {selectedVehicle.coordinates.lng.toFixed(4)}
                  </div>
                </div>
              </div>

              {/* DEMO TRIGGER INTERACTIVITY PANEL */}
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem',
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.04)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'hsl(var(--color-crimson))', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <AlertTriangle size={14} /> Simulation Injector
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))' }}>Developer Rig</span>
                </div>
                
                <button
                  onClick={() => onTriggerTheftSimulation(selectedVehicle.id)}
                  style={{
                    width: '100%',
                    backgroundColor: 'hsla(var(--color-crimson), 0.15)',
                    border: '1px solid hsla(var(--color-crimson), 0.3)',
                    color: 'hsl(var(--color-crimson))',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'hsl(var(--color-crimson))';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'hsla(var(--color-crimson), 0.15)';
                    e.currentTarget.style.color = 'hsl(var(--color-crimson))';
                  }}
                >
                  <RefreshCw size={14} className="spin-hover" />
                  Simulate Fuel Theft (Drop 25L)
                </button>
              </div>
            </div>
          )}

          {/* Live Alerts panel */}
          <div className="card" style={{ flexGrow: 1 }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={18} color="hsl(var(--color-crimson))" />
              Live Anomalies & Alerts
            </h3>

            <div className="alert-list">
              {alerts.length === 0 && vehicles.filter(v => v.status === 'Alert').length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'hsl(var(--text-muted))' }}>
                  <ShieldCheck size={36} color="hsl(var(--color-emerald))" style={{ marginBottom: '0.5rem', opacity: 0.7 }} />
                  <p style={{ fontSize: '0.85rem' }}>All systems secured. No anomalies detected.</p>
                </div>
              ) : (
                <>
                  {/* Active telemetry alerts */}
                  {vehicles.filter(v => v.status === 'Alert').map(v => (
                    <div key={`live-alert-${v.id}`} className="alert-item theft">
                      <div className="alert-icon-box">
                        <AlertTriangle size={20} />
                      </div>
                      <div className="alert-content">
                        <span className="alert-msg">CRITICAL: Sudden fuel drop on {v.name}!</span>
                        <div className="alert-subtext">
                          <span>Vehicle {v.id} (Stationary)</span>
                          <span>Live Sensor Alert</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Low fuel sensors warnings */}
                  {vehicles.filter(v => v.status === 'Warning').map(v => (
                    <div key={`live-warn-${v.id}`} className="alert-item warning">
                      <div className="alert-icon-box">
                        <AlertTriangle size={20} />
                      </div>
                      <div className="alert-content">
                        <span className="alert-msg">WARNING: Fuel level below 15% threshold!</span>
                        <div className="alert-subtext">
                          <span>{v.name} ({v.currentFuel} L left)</span>
                          <span>Live Warning</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Historical active alarms */}
                  {alerts.map(a => (
                    <div key={a.id} className="alert-item theft">
                      <div className="alert-icon-box">
                        <AlertTriangle size={20} />
                      </div>
                      <div className="alert-content">
                        <span className="alert-msg">{a.message}</span>
                        <div className="alert-subtext">
                          <span>{a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : 'Recent'}</span>
                          <span>Anomaly Logged</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
