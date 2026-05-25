import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Tracking from './pages/Tracking';
import Refueling from './pages/Refueling';
import Consumption from './pages/Consumption';
import Login from './pages/Login';

import { getVehicles, getRefuelLogs, getTheftLogs, addRefuelEntry, connectWebSocket } from './services/api';
import { AlertCircle, ShieldAlert } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('fuelvantage_auth') === 'true';
  });
  
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [refuelLogs, setRefuelLogs] = useState([]);
  const [theftLogs, setTheftLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [wsInstance, setWsInstance] = useState(null);
  const [globalBanner, setGlobalBanner] = useState(null);

  // 1. Initial Load APIs
  useEffect(() => {
    if (!isLoggedIn) return;

    async function loadData() {
      try {
        const v = await getVehicles();
        setVehicles(v);
        if (v.length > 0) setSelectedVehicle(v[0]);

        const r = await getRefuelLogs();
        setRefuelLogs(r);

        const t = await getTheftLogs();
        setTheftLogs(t);
      } catch (err) {
        console.error('Failed to load initial REST telemetry', err);
      }
    }

    loadData();

    // 2. Establish Real-time WebSocket connection
    const ws = connectWebSocket((packet) => {
      switch (packet.type) {
        case 'INITIAL_STATE':
          setVehicles(packet.vehicles);
          setRefuelLogs(packet.refuelLogs);
          setTheftLogs(packet.theftLogs);
          // Auto select first vehicle if none selected
          if (packet.vehicles.length > 0) {
            setSelectedVehicle(prev => {
              if (prev) return packet.vehicles.find(v => v.id === prev.id) || packet.vehicles[0];
              return packet.vehicles[0];
            });
          }
          break;

        case 'TELEMETRY_UPDATE':
          setVehicles(packet.vehicles);
          // Update selected vehicle live references
          setSelectedVehicle(prev => {
            if (!prev) return null;
            return packet.vehicles.find(v => v.id === prev.id) || prev;
          });
          break;

        case 'REFUEL_ADDED':
          setRefuelLogs(prev => [packet.log, ...prev]);
          setVehicles(prevVehicles => {
            const updated = prevVehicles.map(v => v.id === packet.vehicle.id ? packet.vehicle : v);
            setSelectedVehicle(prev => {
              if (prev?.id === packet.vehicle.id) return packet.vehicle;
              return prev;
            });
            return updated;
          });
          break;

        case 'THEFT_ALERT':
          // Append critical alarm banner
          setGlobalBanner({
            id: `banner-${Date.now()}`,
            message: `CRITICAL DETECTED: Fuel theft of ${packet.alert.litersStolen}L on ${packet.vehicle.name}! Location: ${packet.alert.locationName}`,
            vehicleId: packet.vehicle.id
          });

          // Prepend to theft logs list
          setTheftLogs(prev => [packet.alert, ...prev]);

          // Update local vehicles state
          setVehicles(prevVehicles => {
            const updated = prevVehicles.map(v => v.id === packet.vehicle.id ? packet.vehicle : v);
            setSelectedVehicle(prev => {
              if (prev?.id === packet.vehicle.id) return packet.vehicle;
              return prev;
            });
            return updated;
          });

          // Play subtle system alert synth sound if supported
          try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            const osc = context.createOscillator();
            const gain = context.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, context.currentTime); // A4
            osc.frequency.setValueAtTime(330, context.currentTime + 0.15); // E4
            gain.gain.setValueAtTime(0.08, context.currentTime);
            osc.connect(gain);
            gain.connect(context.destination);
            osc.start();
            osc.stop(context.currentTime + 0.3);
          } catch (e) {
            // Audio context blocked/unsupported
          }

          break;

        default:
          break;
      }
    });

    setWsInstance(ws);

    return () => {
      ws.close();
    };
  }, [isLoggedIn]);

  const handleLogin = (status) => {
    if (status) {
      localStorage.setItem('fuelvantage_auth', 'true');
      setIsLoggedIn(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('fuelvantage_auth');
    setIsLoggedIn(false);
  };

  const handleAddRefuelEntry = async (vehicleId, liters, price, station) => {
    const newLog = await addRefuelEntry(vehicleId, liters, price, station);
    return newLog;
  };

  const handleTriggerTheftSimulation = (vehicleId) => {
    if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
      wsInstance.send(JSON.stringify({
        type: 'TRIGGER_THEFT_DEMO',
        vehicleId,
        amount: 25
      }));
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  // Page Routing Switch
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            vehicles={vehicles}
            selectedVehicle={selectedVehicle}
            setSelectedVehicle={setSelectedVehicle}
            refuelLogs={refuelLogs}
            theftLogs={theftLogs}
            alerts={alerts}
            onTriggerTheftSimulation={handleTriggerTheftSimulation}
          />
        );
      case 'tracking':
        return (
          <Tracking
            vehicles={vehicles}
            selectedVehicle={selectedVehicle}
            setSelectedVehicle={setSelectedVehicle}
            theftLogs={theftLogs}
          />
        );
      case 'refueling':
        return (
          <Refueling
            vehicles={vehicles}
            refuelLogs={refuelLogs}
            onAddRefuelEntry={handleAddRefuelEntry}
          />
        );
      case 'analytics':
        return (
          <Consumption
            vehicles={vehicles}
            theftLogs={theftLogs}
            refuelLogs={refuelLogs}
          />
        );
      default:
        return <Dashboard vehicles={vehicles} selectedVehicle={selectedVehicle} setSelectedVehicle={setSelectedVehicle} refuelLogs={refuelLogs} theftLogs={theftLogs} alerts={alerts} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        
        {/* Global Danger Banner for Active Theft Events */}
        {globalBanner && (
          <div
            style={{
              backgroundColor: 'hsla(var(--color-crimson), 0.15)',
              border: '1px solid hsla(var(--color-crimson), 0.4)',
              borderRadius: '12px',
              padding: '1rem 1.5rem',
              marginBottom: '2rem',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 0 25px hsla(var(--color-crimson), 0.25)',
              animation: 'flash-red 2s infinite, slide-in 0.3s ease-out'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <ShieldAlert size={24} style={{ color: 'hsl(var(--color-crimson))' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{globalBanner.message}</span>
            </div>
            <button
              onClick={() => setGlobalBanner(null)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                color: 'white',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            >
              Acknowledge
            </button>
          </div>
        )}

        <div className="header">
          <div className="header-title">
            <h1 style={{ textTransform: 'capitalize' }}>
              {currentPage === 'analytics' ? 'Fuel Analytics & Audits' : currentPage === 'refueling' ? 'Refueling Database' : currentPage === 'tracking' ? 'GPS Telemetry Vector Map' : 'Fleet Dashboard'}
            </h1>
            <p>
              {currentPage === 'analytics' ? 'Visual analytics of fuel flow thresholds and theft metrics.' : currentPage === 'refueling' ? 'View and write refuel calibrations.' : currentPage === 'tracking' ? 'Real-time GPS vectors and sensor routing.' : 'Real-time sensor telemetry and fuel metrics feed.'}
            </p>
          </div>

          <div className="header-actions">
            <div
              style={{
                fontSize: '0.8rem',
                color: 'hsl(var(--text-secondary))',
                backgroundColor: 'hsla(var(--bg-secondary), 0.5)',
                border: 'var(--border-glass)',
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'hsl(var(--color-emerald))', display: 'inline-block' }}></span>
              Telemetry Live Connected
            </div>
          </div>
        </div>

        {renderPage()}
      </div>
    </div>
  );
}
