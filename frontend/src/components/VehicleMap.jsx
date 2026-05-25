import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Leaflet configuration fixes for missing marker icons in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Component to auto-center map when active vehicle changes
function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

// Function to generate custom styled HTML markers for Leaflet based on vehicle status
function createVehicleIcon(status, label) {
  let color = '#6366f1'; // Indigo
  let animation = '';

  if (status === 'Active') {
    color = '#10b981'; // Emerald
  } else if (status === 'Warning') {
    color = '#f59e0b'; // Amber
  } else if (status === 'Alert') {
    color = '#ef4444'; // Crimson
    animation = 'pulse-critical 1s infinite alternate';
  }

  const svgIcon = `
    <div style="
      position: relative;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background-color: ${color};
        border: 3px solid white;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: ${animation};
      ">
        <span style="color: white; font-family: sans-serif; font-size: 10px; font-weight: bold;">
          ${label.split('-')[1]}
        </span>
      </div>
      <div style="
        position: absolute;
        bottom: -6px;
        width: 0;
        height: 0;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        border-top: 6px solid ${color};
      "></div>
    </div>
  `;

  // Dynamic CSS injection for custom animation
  if (status === 'Alert' && !document.getElementById('leaflet-animation-style')) {
    const style = document.createElement('style');
    style.id = 'leaflet-animation-style';
    style.innerHTML = `
      @keyframes pulse-critical {
        0% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
        70% { transform: scale(1.1); box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
      }
    `;
    document.head.appendChild(style);
  }

  return L.divIcon({
    html: svgIcon,
    className: 'custom-vehicle-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
}

// Theft incident markers
const theftIcon = L.divIcon({
  html: `
    <div style="
      background-color: #ef4444;
      border: 2px solid white;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 10px rgba(239, 68, 68, 0.6);
    ">
      <span style="font-size: 11px;">⚠️</span>
    </div>
  `,
  className: 'custom-theft-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12]
});

export default function VehicleMap({ vehicles, selectedVehicle, onSelectVehicle, thefts = [] }) {
  // Center coordinates fallback (defaults to Manhattan or first vehicle coordinates)
  const defaultCenter = [40.7128, -74.006];
  const center = selectedVehicle ? [selectedVehicle.coordinates.lat, selectedVehicle.coordinates.lng] : defaultCenter;

  return (
    <div className="leaflet-map-wrapper">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Curated Premium Dark Mode Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />

        {/* Dynamic Route Polyline for selected vehicle */}
        {selectedVehicle && (
          <Polyline
            positions={[
              [selectedVehicle.coordinates.lat, selectedVehicle.coordinates.lng]
            ]}
            color="hsl(var(--color-accent))"
            weight={3}
            opacity={0.7}
            dashArray="10, 10"
          />
        )}

        {/* Vehicles Markers */}
        {vehicles.map((v) => (
          <Marker
            key={v.id}
            position={[v.coordinates.lat, v.coordinates.lng]}
            icon={createVehicleIcon(v.status, v.id)}
            eventHandlers={{
              click: () => onSelectVehicle(v),
            }}
          >
            <Popup>
              <div style={{ color: '#090d16', padding: '2px', fontFamily: 'sans-serif' }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 'bold' }}>{v.name}</h4>
                <div style={{ fontSize: '12px', margin: '2px 0' }}>Driver: <strong>{v.driver}</strong></div>
                <div style={{ fontSize: '12px', margin: '2px 0' }}>Plate: <strong>{v.plate}</strong></div>
                <div style={{ fontSize: '12px', margin: '2px 0' }}>Speed: <strong>{v.speed} km/h</strong></div>
                <div style={{ fontSize: '12px', margin: '2px 0' }}>Fuel Level: <strong>{v.currentFuel} L</strong></div>
                <div style={{ fontSize: '12px', marginTop: '6px' }}>
                  <span className={`status-badge ${v.status.toLowerCase()}`}>{v.status}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Theft Incident Markers */}
        {thefts.map((t) => (
          <Marker
            key={t.id}
            position={[t.coordinates.lat, t.coordinates.lng]}
            icon={theftIcon}
          >
            <Popup>
              <div style={{ color: '#090d16', fontFamily: 'sans-serif' }}>
                <h4 style={{ margin: '0 0 4px 0', color: '#ef4444', fontSize: '13px', fontWeight: 'bold' }}>🚨 Fuel Theft Incident</h4>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Stolen: <strong style={{ color: '#ef4444' }}>{t.litersStolen}L</strong></div>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Location: <strong>{t.locationName}</strong></div>
                <div style={{ fontSize: '11px', margin: '2px 0' }}>Date: <strong>{new Date(t.date).toLocaleString()}</strong></div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Autocenters map viewpoint changes */}
        <MapController center={center} />
      </MapContainer>

      {/* Floating Info Overlay Panel */}
      <div className="map-overlay-panel">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>Fleet Telemetry Feed</h3>
        <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', marginBottom: '1rem' }}>
          Real-time GPS routing with active sensors. Click any vehicle indicator to focus.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {vehicles.map((v) => (
            <div
              key={v.id}
              onClick={() => onSelectVehicle(v)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem',
                borderRadius: '6px',
                backgroundColor: selectedVehicle?.id === v.id ? 'hsla(var(--color-accent), 0.1)' : 'rgba(255,255,255,0.02)',
                border: selectedVehicle?.id === v.id ? '1px solid hsla(var(--color-accent), 0.3)' : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{v.id} - {v.name.split(' ')[0]}</span>
              <span className={`status-badge ${v.status.toLowerCase()}`}>{v.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
