const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const { routes, vehicles: initialVehicles, refuelLogs: initialRefuelLogs, theftLogs: initialTheftLogs } = require('./mockData');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Dynamic state management
let vehicles = [...initialVehicles];
let refuelLogs = [...initialRefuelLogs];
let theftLogs = [...initialTheftLogs];
let alertInbox = [];

// REST API Endpoints
app.get('/api/vehicles', (req, res) => {
  res.json(vehicles);
});

app.get('/api/refueling', (req, res) => {
  res.json(refuelLogs);
});

app.post('/api/refueling', (req, res) => {
  const { vehicleId, litersAdded, costPerLiter, station } = req.body;
  const vehicle = vehicles.find(v => v.id === vehicleId);
  
  if (!vehicle) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }

  const cost = parseFloat(litersAdded) * parseFloat(costPerLiter);
  const newLog = {
    id: `R-${Date.now()}`,
    vehicleId,
    vehicleName: vehicle.name,
    driver: vehicle.driver,
    date: new Date().toISOString(),
    litersAdded: parseFloat(litersAdded),
    costPerLiter: parseFloat(costPerLiter),
    totalCost: parseFloat(cost.toFixed(2)),
    station: station || 'Refuel Hub',
    status: 'Verified'
  };

  refuelLogs.unshift(newLog);

  // Update vehicle current fuel, cap it at capacity
  vehicle.currentFuel = Math.min(vehicle.fuelCapacity, vehicle.currentFuel + parseFloat(litersAdded));
  if (vehicle.status === 'Idle' && vehicle.currentFuel > vehicle.fuelCapacity * 0.2) {
    vehicle.status = 'Active'; // clear low fuel status
  }

  // Notify all WebSocket clients of the update
  broadcast({
    type: 'REFUEL_ADDED',
    vehicle,
    log: newLog
  });

  res.status(201).json(newLog);
});

app.get('/api/thefts', (req, res) => {
  res.json(theftLogs);
});

app.get('/api/stats', (req, res) => {
  const totalFuelConsumed = refuelLogs.reduce((acc, log) => acc + log.litersAdded, 0); // proxy
  const totalCost = refuelLogs.reduce((acc, log) => acc + log.totalCost, 0);
  const averagePrice = totalCost / (totalFuelConsumed || 1);

  res.json({
    totalFuelConsumed: Math.round(totalFuelConsumed * 0.85), // realistic usage
    totalCost: Math.round(totalCost),
    averagePrice: parseFloat(averagePrice.toFixed(2)),
    activeVehicles: vehicles.filter(v => v.status === 'Active').length,
    totalVehicles: vehicles.length,
    alertsCount: alertInbox.length
  });
});

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocket.Server({ server });

function broadcast(data) {
  const payload = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// Simulated real-time tick interval (updates positions & fuel levels)
let tickCount = 0;
setInterval(() => {
  tickCount++;

  vehicles = vehicles.map(vehicle => {
    let { currentFuel, fuelCapacity, speed, routeId, routeIndex, direction, status, coordinates } = vehicle;
    const route = routes[routeId];

    if (!route) return vehicle;

    // 1. GPS Tracking Simulation
    if (speed > 0) {
      // Move vehicle along route path
      routeIndex += direction;
      if (routeIndex >= route.length - 1) {
        direction = -1;
        routeIndex = route.length - 1;
      } else if (routeIndex <= 0) {
        direction = 1;
        routeIndex = 0;
      }
      coordinates = route[routeIndex];
    }

    // 2. Fuel Level Simulation
    if (speed > 0 && status === 'Active') {
      // Natural consumption: decrease fuel based on efficiency and distance traveled
      // Formula: (efficiency L/100km) * (speed km/h) * (time in hours)
      // Standard tick = 3 seconds (3/3600 hours = 1/1200 hours)
      const speedKmh = speed;
      const efficiencyL100km = vehicle.efficiency;
      const consumption = (efficiencyL100km / 100) * speedKmh * (3 / 3600) * 120; // accelerated by 120x for demo
      currentFuel = Math.max(0, currentFuel - consumption);
      
      // Handle low fuel threshold
      if (currentFuel < fuelCapacity * 0.15) {
        status = 'Warning';
      }
    }

    // 3. Dynamic Theft Alert Simulation (Occurs at tickCount = 15 on stationary vehicle V-103)
    if (tickCount === 12 && vehicle.id === 'V-103') {
      const stolenAmount = 35.5;
      currentFuel = Math.max(0, currentFuel - stolenAmount);
      status = 'Alert';
      
      const newTheft = {
        id: `T-${Date.now()}`,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driver: vehicle.driver,
        date: new Date().toISOString(),
        litersStolen: stolenAmount,
        locationName: 'East Docks Yard Terminal 3',
        coordinates: coordinates,
        status: 'Active'
      };

      theftLogs.unshift(newTheft);
      alertInbox.unshift({
        id: `A-${Date.now()}`,
        type: 'THEFT',
        message: `CRITICAL: Sudden fuel drop of ${stolenAmount}L detected on ${vehicle.name}!`,
        timestamp: new Date().toISOString()
      });

      broadcast({
        type: 'THEFT_ALERT',
        vehicle: { ...vehicle, currentFuel, status },
        alert: newTheft
      });
      
      console.log(`[THEFT ALERT] Vehicle ${vehicle.id} has experienced sudden drop of ${stolenAmount}L.`);
    }

    // 4. Low Fuel Alert Simulation
    if (currentFuel < fuelCapacity * 0.15 && !vehicle.alerts.includes('LOW_FUEL')) {
      vehicle.alerts.push('LOW_FUEL');
      broadcast({
        type: 'LOW_FUEL_ALERT',
        vehicleId: vehicle.id,
        message: `Warning: Low fuel level detected on ${vehicle.name} (${Math.round(currentFuel / fuelCapacity * 100)}%)`
      });
    }

    return {
      ...vehicle,
      currentFuel: parseFloat(currentFuel.toFixed(1)),
      routeIndex,
      direction,
      status,
      coordinates
    };
  });

  // Broadcast live telemetry update
  broadcast({
    type: 'TELEMETRY_UPDATE',
    vehicles
  });

}, 3000);

// WebSocket Connections
wss.on('connection', (ws) => {
  console.log('Client connected to WebSocket telemetry stream.');
  
  // Send initial load
  ws.send(JSON.stringify({
    type: 'INITIAL_STATE',
    vehicles,
    refuelLogs,
    theftLogs,
    alertInbox
  }));

  ws.on('message', (message) => {
    try {
      const parsed = JSON.parse(message);
      
      // Allow manual triggering of a fuel theft event for testing
      if (parsed.type === 'TRIGGER_THEFT_DEMO') {
        const vehicle = vehicles.find(v => v.id === parsed.vehicleId);
        if (vehicle) {
          const stolenAmount = parseFloat(parsed.amount || 25);
          vehicle.currentFuel = Math.max(0, vehicle.currentFuel - stolenAmount);
          vehicle.status = 'Alert';

          const newTheft = {
            id: `T-${Date.now()}`,
            vehicleId: vehicle.id,
            vehicleName: vehicle.name,
            driver: vehicle.driver,
            date: new Date().toISOString(),
            litersStolen: stolenAmount,
            locationName: 'Manual Simulation Point',
            coordinates: vehicle.coordinates,
            status: 'Active'
          };

          theftLogs.unshift(newTheft);
          
          broadcast({
            type: 'THEFT_ALERT',
            vehicle,
            alert: newTheft
          });
        }
      }
    } catch (e) {
      console.error('Error handling ws message', e);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected.');
  });
});

server.listen(PORT, () => {
  console.log(`Backend API and WebSocket server listening on port ${PORT}`);
});
