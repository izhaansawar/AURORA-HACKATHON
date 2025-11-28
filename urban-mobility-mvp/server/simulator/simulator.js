import axios from "axios";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Route from "../models/Route.js";

dotenv.config();

const TELEMETRY_URL = "http://localhost:4000/api/telemetry";
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/urbanmobility";

// Number of buses per route
const BUSES_PER_ROUTE = 2;

let routes = [];
let buses = [];

// Initialize connection and load routes
async function initialize() {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Simulator connected to MongoDB");

    routes = await Route.find({ active: true });
    console.log(`Loaded ${routes.length} routes`);

    // Initialize buses for each route
    routes.forEach((route, routeIndex) => {
      for (let i = 0; i < BUSES_PER_ROUTE; i++) {
        const firstStop = route.stops[0];
        const busIndex = routeIndex * BUSES_PER_ROUTE + i;
        
        buses.push({
          vehicleId: `bus-${route.routeNumber}-${i + 1}`,
          routeId: route.routeId,
          lat: firstStop.lat + (Math.random() - 0.5) * 0.001,
          lng: firstStop.lng + (Math.random() - 0.5) * 0.001,
          speed: 25 + Math.random() * 15,
          heading: 0,
          passengerCount: Math.floor(Math.random() * 30) + 10,
          capacity: 50,
          currentStopIndex: 0,
          nextStopIndex: 1,
          currentStop: route.stops[0].stopId,
          nextStop: route.stops[1]?.stopId || route.stops[0].stopId,
          status: "on-time",
          progress: 0, // 0-1 progress to next stop
          route: route
        });
      }
    });

    console.log(`Simulator started with ${buses.length} buses`);
  } catch (err) {
    console.error("Initialization error:", err);
    process.exit(1);
  }
}

// Calculate distance between two points
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate heading (bearing) between two points
function calculateHeading(lat1, lng1, lat2, lng2) {
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const lat1Rad = lat1 * Math.PI / 180;
  const lat2Rad = lat2 * Math.PI / 180;
  const y = Math.sin(dLng) * Math.cos(lat2Rad);
  const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - 
            Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);
  const bearing = Math.atan2(y, x);
  return (bearing * 180 / Math.PI + 360) % 360;
}

// Move bus along route
function moveBus(bus) {
  if (!bus.route || !bus.route.stops || bus.route.stops.length < 2) return;

  const currentStop = bus.route.stops[bus.currentStopIndex];
  const nextStop = bus.route.stops[bus.nextStopIndex] || bus.route.stops[0];

  // Calculate distance to next stop
  const distanceToNext = calculateDistance(bus.lat, bus.lng, nextStop.lat, nextStop.lng);
  
  // If very close to next stop, move to it
  if (distanceToNext < 0.01) { // ~1km threshold
    bus.currentStopIndex = bus.nextStopIndex;
    bus.nextStopIndex = (bus.nextStopIndex + 1) % bus.route.stops.length;
    bus.currentStop = bus.route.stops[bus.currentStopIndex].stopId;
    bus.nextStop = bus.route.stops[bus.nextStopIndex].stopId;
    bus.progress = 0;
    
    // Simulate passengers getting on/off
    const passengersOff = Math.floor(Math.random() * 5) + 1;
    const passengersOn = Math.floor(Math.random() * 8) + 2;
    bus.passengerCount = Math.max(0, Math.min(bus.capacity, 
      bus.passengerCount - passengersOff + passengersOn));
    
    // Random delay (5% chance)
    if (Math.random() < 0.05) {
      bus.status = "delayed";
      bus.speed = Math.max(0, bus.speed - 10);
    } else {
      bus.status = "on-time";
    }
  } else {
    // Move towards next stop
    const speedKmh = bus.speed;
    const speedKmPerSec = speedKmh / 3600;
    const distanceMoved = speedKmPerSec; // per second
    
    // Calculate direction
    const heading = calculateHeading(bus.lat, bus.lng, nextStop.lat, nextStop.lng);
    bus.heading = heading;
    
    // Move in direction
    const latMove = (distanceMoved / 111) * Math.cos(heading * Math.PI / 180);
    const lngMove = (distanceMoved / 111) * Math.sin(heading * Math.PI / 180) / Math.cos(bus.lat * Math.PI / 180);
    
    bus.lat += latMove;
    bus.lng += lngMove;
    
    // Update progress
    const totalDistance = calculateDistance(currentStop.lat, currentStop.lng, nextStop.lat, nextStop.lng);
    bus.progress = 1 - (distanceToNext / totalDistance);
    
    // Vary speed slightly
    bus.speed = Math.max(5, Math.min(60, bus.speed + (Math.random() - 0.5) * 2));
  }

  bus.timestamp = new Date().toISOString();
}

// Send telemetry
async function sendTelemetry(bus) {
  try {
    const telemetry = {
      vehicleId: bus.vehicleId,
      routeId: bus.routeId,
      lat: bus.lat,
      lng: bus.lng,
      speed: Math.round(bus.speed),
      heading: Math.round(bus.heading),
      passengerCount: bus.passengerCount,
      capacity: bus.capacity,
      currentStop: bus.currentStop,
      nextStop: bus.nextStop,
      status: bus.status,
      timestamp: bus.timestamp
    };
    
    await axios.post(TELEMETRY_URL, telemetry);
  } catch (err) {
    console.error(`Error sending telemetry for ${bus.vehicleId}:`, err.message);
  }
}

// Main simulation loop
async function runSimulation() {
  await initialize();
  
  setInterval(() => {
    buses.forEach(bus => {
      moveBus(bus);
      sendTelemetry(bus);
    });
  }, 1000);
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down simulator...");
  await mongoose.disconnect();
  process.exit(0);
});

runSimulation();
