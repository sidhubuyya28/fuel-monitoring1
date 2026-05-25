import React, { useState } from 'react';
import { PlusCircle, History, Landmark, Sparkles, DollarSign } from 'lucide-react';

export default function Refueling({ vehicles, refuelLogs, onAddRefuelEntry }) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[0]?.id || '');
  const [litersAdded, setLitersAdded] = useState('');
  const [costPerLiter, setCostPerLiter] = useState('1.42');
  const [station, setStation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCalculateTotal = () => {
    const l = parseFloat(litersAdded) || 0;
    const c = parseFloat(costPerLiter) || 0;
    return (l * c).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    if (!selectedVehicleId || !litersAdded || !costPerLiter) {
      setErrorMsg('Please populate all mandatory fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      await onAddRefuelEntry(
        selectedVehicleId,
        parseFloat(litersAdded),
        parseFloat(costPerLiter),
        station || 'BP Depot Station'
      );
      setSuccessMsg('Refueling event successfully validated and written to fleet sensor logs!');
      setLitersAdded('');
      setStation('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Failed to broadcast refueling entry. Ensure server is online.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ animation: 'slide-in 0.4s ease-out' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '2rem' }}>
        
        {/* Left Card: Add Entry */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
            <PlusCircle size={20} color="hsl(var(--color-accent))" />
            Log Fleet Refueling Event
          </h3>

          {successMsg && (
            <div
              style={{
                backgroundColor: 'hsla(var(--color-emerald), 0.1)',
                border: '1px solid hsla(var(--color-emerald), 0.3)',
                color: 'hsl(var(--color-emerald))',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1.25rem'
              }}
            >
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                backgroundColor: 'hsla(var(--color-crimson), 0.1)',
                border: '1px solid hsla(var(--color-crimson), 0.3)',
                color: 'hsl(var(--color-crimson))',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1.25rem'
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Target Vehicle</label>
              <select
                className="form-input"
                style={{ backgroundColor: 'hsl(var(--bg-primary))', cursor: 'pointer' }}
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                required
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id} - {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fuel Volume Added (Liters)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                className="form-input"
                placeholder="e.g. 150.5"
                value={litersAdded}
                onChange={(e) => setLitersAdded(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Price per Liter (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                className="form-input"
                placeholder="e.g. 1.45"
                value={costPerLiter}
                onChange={(e) => setCostPerLiter(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Fueling Depot Station Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Texaco Terminal #40"
                value={station}
                onChange={(e) => setStation(e.target.value)}
              />
            </div>

            {/* Live Calculation Panel */}
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Calculated Total Expense</span>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'hsl(var(--color-accent))', marginTop: '0.15rem', display: 'flex', alignItems: 'center' }}>
                  <DollarSign size={20} />
                  {handleCalculateTotal()}
                </div>
              </div>
              <Sparkles size={24} style={{ color: 'hsl(var(--color-accent))', opacity: 0.5 }} />
            </div>

            <button
              type="submit"
              className="btn-submit"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Authorizing sensor broadcast...' : 'Broadcast Refuel Entry'}
            </button>
          </form>
        </div>

        {/* Right Table: Refuel History */}
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
            <History size={20} color="hsl(var(--color-accent))" />
            Refueling Telemetry Log
          </h3>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Vehicle ID</th>
                  <th>Driver</th>
                  <th>Liters</th>
                  <th>Total Cost</th>
                  <th>Depot / Station</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {refuelLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '3rem' }}>
                      No refueling entries found in this sequence.
                    </td>
                  </tr>
                ) : (
                  refuelLogs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 700 }}>{log.vehicleId}</td>
                      <td>
                        <div>{log.driver.split(' ')[0]}</div>
                        <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>{log.vehicleName.split(' ')[0]}</span>
                      </td>
                      <td style={{ color: 'hsl(var(--color-emerald))', fontWeight: 600 }}>+{log.litersAdded} L</td>
                      <td style={{ fontWeight: 600 }}>${log.totalCost.toFixed(2)}</td>
                      <td style={{ fontSize: '0.85rem' }}>{log.station}</td>
                      <td style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>
                        {new Date(log.date).toLocaleDateString()}
                        <div style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))' }}>
                          {new Date(log.date).toLocaleTimeString()}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
