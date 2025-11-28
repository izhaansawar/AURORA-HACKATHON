import express from "express";
import Route from "../models/Route.js";
import Stop from "../models/Stop.js";
import Vehicle from "../models/Vehicle.js";
import ETA from "../models/ETA.js";
import { calculateETAToStop, findNearestStop } from "../utils/etaCalculator.js";
import { findNearbyStops, calculateWalkingTime } from "../utils/routeUtils.js";

const router = express.Router();

// Get all routes
router.get("/", async (req, res) => {
  try {
    const routes = await Route.find({ active: true });
    res.json(routes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get route by ID
router.get("/:routeId", async (req, res) => {
  try {
    const route = await Route.findOne({ routeId: req.params.routeId });
    if (!route) return res.status(404).json({ error: "Route not found" });
    res.json(route);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stops for a route
router.get("/:routeId/stops", async (req, res) => {
  try {
    const route = await Route.findOne({ routeId: req.params.routeId });
    if (!route) return res.status(404).json({ error: "Route not found" });
    res.json(route.stops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vehicles on a route
router.get("/:routeId/vehicles", async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ routeId: req.params.routeId })
      .sort({ timestamp: -1 })
      .limit(10);
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get ETAs for a stop on a route
router.get("/:routeId/stops/:stopId/eta", async (req, res) => {
  try {
    const route = await Route.findOne({ routeId: req.params.routeId });
    if (!route) return res.status(404).json({ error: "Route not found" });

    const stop = route.stops.find(s => s.stopId === req.params.stopId);
    if (!stop) return res.status(404).json({ error: "Stop not found" });

    // Find vehicles on this route
    const vehicles = await Vehicle.find({ routeId: req.params.routeId })
      .sort({ timestamp: -1 })
      .limit(5);

    const etas = vehicles.map(vehicle => {
      const eta = calculateETAToStop(vehicle, stop, route.stops);
      return {
        vehicleId: vehicle.vehicleId,
        eta: eta,
        passengerCount: vehicle.passengerCount,
        capacity: vehicle.capacity,
        occupancy: Math.round((vehicle.passengerCount / vehicle.capacity) * 100)
      };
    }).filter(item => item.eta !== null && item.eta >= 0).sort((a, b) => a.eta - b.eta);

    res.json({ stopId: req.params.stopId, routeId: req.params.routeId, etas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search routes by name or number
router.get("/search/:query", async (req, res) => {
  try {
    const query = req.params.query;
    const routes = await Route.find({
      $or: [
        { routeName: { $regex: query, $options: "i" } },
        { routeNumber: { $regex: query, $options: "i" } }
      ],
      active: true
    });
    res.json(routes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Find nearby stops
router.get("/stops/nearby", async (req, res) => {
  try {
    const { lat, lng, radius = 1 } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ error: "lat and lng required" });
    }

    const stops = await Stop.find({});
    const nearby = findNearbyStops(parseFloat(lat), parseFloat(lng), stops, parseFloat(radius));
    
    // Add walking time
    const stopsWithWalking = nearby.map(stop => ({
      ...stop.toObject(),
      walkingTime: calculateWalkingTime(stop.distance)
    }));

    res.json(stopsWithWalking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Plan trip (find routes between two points)
router.post("/plan-trip", async (req, res) => {
  try {
    const { fromLat, fromLng, toLat, toLng } = req.body;
    if (!fromLat || !fromLng || !toLat || !toLng) {
      return res.status(400).json({ error: "from and to coordinates required" });
    }

    const allStops = await Stop.find({});
    const fromStops = findNearbyStops(parseFloat(fromLat), parseFloat(fromLng), allStops, 0.5);
    const toStops = findNearbyStops(parseFloat(toLat), parseFloat(toLng), allStops, 0.5);

    // Find routes that connect from and to stops
    const routes = await Route.find({ active: true });
    const matchingRoutes = routes.filter(route => {
      const fromStopIds = fromStops.map(s => s.stopId);
      const toStopIds = toStops.map(s => s.stopId);
      const routeStopIds = route.stops.map(s => s.stopId);
      
      const hasFrom = routeStopIds.some(id => fromStopIds.includes(id));
      const hasTo = routeStopIds.some(id => toStopIds.includes(id));
      
      if (hasFrom && hasTo) {
        const fromIndex = route.stops.findIndex(s => fromStopIds.includes(s.stopId));
        const toIndex = route.stops.findIndex(s => toStopIds.includes(s.stopId));
        return fromIndex < toIndex; // Ensure direction is correct
      }
      return false;
    });

    const trips = matchingRoutes.map(route => {
      const fromStop = route.stops.find(s => fromStops.some(fs => fs.stopId === s.stopId));
      const toStop = route.stops.find(s => toStops.some(ts => ts.stopId === s.stopId));
      const fromWalking = fromStops.find(s => s.stopId === fromStop.stopId);
      const toWalking = toStops.find(s => s.stopId === toStop.stopId);

      return {
        routeId: route.routeId,
        routeName: route.routeName,
        routeNumber: route.routeNumber,
        fromStop: {
          ...fromStop,
          walkingTime: fromWalking ? calculateWalkingTime(fromWalking.distance) : 0
        },
        toStop: {
          ...toStop,
          walkingTime: toWalking ? calculateWalkingTime(toWalking.distance) : 0
        },
        totalWalkingTime: (fromWalking ? calculateWalkingTime(fromWalking.distance) : 0) +
                         (toWalking ? calculateWalkingTime(toWalking.distance) : 0)
      };
    });

    res.json({ trips });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

