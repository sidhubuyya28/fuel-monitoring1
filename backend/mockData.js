// Coordinates along realistic routes (approx. near a metropolitan area)
const routes = {
  routeA: [
    { lat: 40.7128, lng: -74.006 },
    { lat: 40.7158, lng: -74.009 },
    { lat: 40.7188, lng: -74.012 },
    { lat: 40.7228, lng: -74.015 },
    { lat: 40.7258, lng: -74.018 },
    { lat: 40.7288, lng: -74.020 },
    { lat: 40.7308, lng: -74.025 },
    { lat: 40.7328, lng: -74.030 },
    { lat: 40.7308, lng: -74.035 },
    { lat: 40.7258, lng: -74.038 },
    { lat: 40.7208, lng: -74.040 }
  ],
  routeB: [
    { lat: 34.0522, lng: -118.2437 },
    { lat: 34.0552, lng: -118.2487 },
    { lat: 34.0582, lng: -118.2537 },
    { lat: 34.0622, lng: -118.2587 },
    { lat: 34.0652, lng: -118.2637 },
    { lat: 34.0682, lng: -118.2687 },
    { lat: 34.0722, lng: -118.2737 },
    { lat: 34.0752, lng: -118.2787 },
    { lat: 34.0782, lng: -118.2837 },
    { lat: 34.0812, lng: -118.2887 }
  ],
  routeC: [
    { lat: 51.5074, lng: -0.1278 },
    { lat: 51.5114, lng: -0.1328 },
    { lat: 51.5154, lng: -0.1378 },
    { lat: 51.5194, lng: -0.1428 },
    { lat: 51.5234, lng: -0.1478 },
    { lat: 51.5274, lng: -0.1528 },
    { lat: 51.5314, lng: -0.1578 },
    { lat: 51.5354, lng: -0.1628 }
  ]
};

const vehicles = [
  {
    id: "V-101",
    name: "Volvo FH16 Heavy Duty",
    driver: "Alex Mercer",
    plate: "TX-901-LL",
    fuelCapacity: 500, // Liters
    currentFuel: 382.4, // Liters
    fuelTemp: 24.2, // Celsius
    efficiency: 32.5, // L/100km
    speed: 72, // km/h
    status: "Active", // Active, Idle, Warning, Alert
    routeId: "routeA",
    routeIndex: 0,
    direction: 1,
    coordinates: routes.routeA[0],
    alerts: []
  },
  {
    id: "V-102",
    name: "Scania R500 Long Haul",
    driver: "Elena Rostova",
    plate: "CA-442-XM",
    fuelCapacity: 600,
    currentFuel: 489.1,
    fuelTemp: 22.8,
    efficiency: 29.8,
    speed: 68,
    status: "Active",
    routeId: "routeB",
    routeIndex: 2,
    direction: 1,
    coordinates: routes.routeB[2],
    alerts: []
  },
  {
    id: "V-103",
    name: "Mercedes Actros Delivery",
    driver: "Marcus Vance",
    plate: "NY-883-PP",
    fuelCapacity: 350,
    currentFuel: 82.5, // Low fuel alert
    fuelTemp: 26.5,
    efficiency: 24.2,
    speed: 0, // Parked
    status: "Idle",
    routeId: "routeC",
    routeIndex: 4,
    direction: 1,
    coordinates: routes.routeC[4],
    alerts: []
  }
];

const refuelLogs = [
  {
    id: "R-1001",
    vehicleId: "V-101",
    vehicleName: "Volvo FH16 Heavy Duty",
    driver: "Alex Mercer",
    date: "2026-05-24T14:32:00Z",
    litersAdded: 240,
    costPerLiter: 1.42,
    totalCost: 340.80,
    station: "Shell Station #402",
    status: "Verified"
  },
  {
    id: "R-1002",
    vehicleId: "V-102",
    vehicleName: "Scania R500 Long Haul",
    driver: "Elena Rostova",
    date: "2026-05-23T09:15:00Z",
    litersAdded: 310,
    costPerLiter: 1.45,
    totalCost: 449.50,
    station: "Texaco Interstate 80",
    status: "Verified"
  },
  {
    id: "R-1003",
    vehicleId: "V-103",
    vehicleName: "Mercedes Actros Delivery",
    driver: "Marcus Vance",
    date: "2026-05-22T17:40:00Z",
    litersAdded: 150,
    costPerLiter: 1.39,
    totalCost: 208.50,
    station: "BP Depot Downtown",
    status: "Verified"
  },
  {
    id: "R-1004",
    vehicleId: "V-101",
    vehicleName: "Volvo FH16 Heavy Duty",
    driver: "Alex Mercer",
    date: "2026-05-20T11:05:00Z",
    litersAdded: 180,
    costPerLiter: 1.42,
    totalCost: 255.60,
    station: "Shell Station #402",
    status: "Verified"
  }
];

const theftLogs = [
  {
    id: "T-201",
    vehicleId: "V-103",
    vehicleName: "Mercedes Actros Delivery",
    driver: "Marcus Vance",
    date: "2026-05-21T02:14:00Z",
    litersStolen: 42.5,
    locationName: "Industrial Park Lot B",
    coordinates: { lat: 51.5234, lng: -0.1478 },
    status: "Investigated"
  },
  {
    id: "T-202",
    vehicleId: "V-101",
    vehicleName: "Volvo FH16 Heavy Duty",
    driver: "Alex Mercer",
    date: "2026-05-18T23:45:00Z",
    litersStolen: 68.0,
    locationName: "Rest Area 14 (I-95)",
    coordinates: { lat: 40.7228, lng: -74.015 },
    status: "Resolved"
  }
];

module.exports = {
  routes,
  vehicles,
  refuelLogs,
  theftLogs
};
