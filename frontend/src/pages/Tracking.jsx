import React from 'react';
import VehicleMap from '../components/VehicleMap';
import { Compass, User, Tag, Navigation, ShieldCheck, ShieldAlert, Zap } from 'lucide-react';

export default function Tracking({ vehicles, selectedVehicle, setSelectedVehicle, theftLogs }) {
  return (
    <div style={{ animation: 'slide-in 0.4s ease-out' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Interactive Map */}
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.25rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Compass size={20} className="spin-hover" color="hsl(var(--color-accent))" />
            Live Fleet GPS Map
          </h2>

          <VehicleMap
            vehicles={vehicles}
            selectedVehicle={selectedVehicle}
            onSelectVehicle={setSelectedVehicle}
            thefts={theftLogs}
          />
        </div>

        {/* Right Column: Dynamic Info Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
              <Navigation size={18} color="hsl(var(--color-accent))" />
              Focus Telemetry Panel
            </h3>

            {selectedVehicle ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedVehicle.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.15rem' }}>
                      <Tag size={12} /> {selectedVehicle.plate}
                    </span>
                  </div>
                  <span className={`status-badge ${selectedVehicle.status.toLowerCase()}`}>
                    {selectedVehicle.status}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    padding: '1rem',
                    backgroundColor: 'rgba(255,255,255,0.02)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.04)'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <User size={12} /> Assigned Driver
                    </span>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '0.25rem' }}>
                      {selectedVehicle.driver}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Zap size={12} /> Speed Sensor
                    </span>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '0.25rem' }}>
                      {selectedVehicle.speed} km/h
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'hsl(var(--text-secondary))' }}>Current Fuel Storage:</span>
                    <span style={{ fontWeight: 600 }}>{selectedVehicle.currentFuel} L / {selectedVehicle.fuelCapacity} L</span>
                  </div>
                  
                  {/* Miniature progress bar */}
                  <div className="progress-bar-container" style={{ height: '8px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.round((selectedVehicle.currentFuel / selectedVehicle.fuelCapacity) * 100)}%`,
                        backgroundColor: selectedVehicle.status === 'Alert' ? 'hsl(var(--color-crimson))' :
                                         selectedVehicle.status === 'Warning' ? 'hsl(var(--color-amber))' : 'hsl(var(--color-emerald))'
                      }}
                    ></div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    borderTop: 'var(--border-glass)',
                    paddingTop: '1rem',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'hsl(var(--text-secondary))' }}>Fuel Temp Sensor:</span>
                    <span style={{ fontWeight: 600 }}>{selectedVehicle.fuelTemp} °C</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'hsl(var(--text-secondary))' }}>Design Efficiency:</span>
                    <span style={{ fontWeight: 600 }}>{selectedVehicle.efficiency} L/100km</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'hsl(var(--text-secondary))' }}>GPS Coordinates:</span>
                    <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                      {selectedVehicle.coordinates.lat.toFixed(6)}, {selectedVehicle.coordinates.lng.toFixed(6)}
                    </span>
                  </div>
                </div>

                {selectedVehicle.status === 'Alert' && (
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      backgroundColor: 'hsla(var(--color-crimson), 0.1)',
                      border: '1px solid hsla(var(--color-crimson), 0.3)',
                      color: 'hsl(var(--color-crimson))',
                      padding: '1rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      alignItems: 'flex-start',
                      lineHeight: 1.4
                    }}
                  >
                    <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '2px' }}>Theft Alert Flagged</strong>
                      Sensor reports sudden fuel discharge while stationary. Check vehicle immediately.
                    </div>
                  </div>
                )}

                {selectedVehicle.status === 'Active' && (
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      backgroundColor: 'hsla(var(--color-emerald), 0.08)',
                      border: '1px solid hsla(var(--color-emerald), 0.2)',
                      color: 'hsl(var(--color-emerald))',
                      padding: '1rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      alignItems: 'flex-start'
                    }}
                  >
                    <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: '2px' }}>Telemetry Secure</strong>
                      Vector, speed, and fuel discharge curves are completely safe.
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'hsl(var(--text-muted))' }}>
                <Navigation size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                <p style={{ fontSize: '0.85rem' }}>Select any vehicle on the list or map to focus coordinate telemetry.</p>
              </div>
            )}
          </div>

          {/* Quick List Focus */}
          <div className="card" style={{ flexGrow: 1 }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
              Active Fleet Coordinates
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {vehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => setSelectedVehicle(v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    backgroundColor: selectedVehicle?.id === v.id ? 'hsla(var(--color-accent), 0.08)' : 'rgba(255,255,255,0.01)',
                    border: selectedVehicle?.id === v.id ? '1px solid hsla(var(--color-accent), 0.2)' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{v.id} - {v.name.split(' ')[0]}</div>
                    <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))' }}>
                      {v.coordinates.lat.toFixed(4)}, {v.coordinates.lng.toFixed(4)}
                    </span>
                  </div>
                  <span className={`status-badge ${v.status.toLowerCase()}`}>
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
