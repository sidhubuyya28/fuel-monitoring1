const API_URL = 'http://localhost:5000/api';
const WS_URL = 'ws://localhost:5000';

export async function getVehicles() {
  const res = await fetch(`${API_URL}/vehicles`);
  return res.json();
}

export async function getRefuelLogs() {
  const res = await fetch(`${API_URL}/refueling`);
  return res.json();
}

export async function getTheftLogs() {
  const res = await fetch(`${API_URL}/thefts`);
  return res.json();
}

export async function getStats() {
  const res = await fetch(`${API_URL}/stats`);
  return res.json();
}

export async function addRefuelEntry(vehicleId, litersAdded, costPerLiter, station) {
  const res = await fetch(`${API_URL}/refueling`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ vehicleId, litersAdded, costPerLiter, station })
  });
  if (!res.ok) {
    throw new Error('Failed to add refueling entry');
  }
  return res.json();
}

export function connectWebSocket(onMessage) {
  const ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    console.log('Connected to WebSocket Telemetry Server.');
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (e) {
      console.error('Error parsing WS telemetry packet', e);
    }
  };

  ws.onerror = (err) => {
    console.error('WebSocket Error:', err);
  };

  ws.onclose = () => {
    console.log('WebSocket Connection Closed. Reconnecting in 3s...');
    setTimeout(() => connectWebSocket(onMessage), 3000);
  };

  return ws;
}
