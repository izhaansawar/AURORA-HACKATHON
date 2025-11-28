import express from "express";
import Vehicle from "../models/Vehicle.js";

const router = express.Router();

// Get all vehicles
router.get("/", async (req, res) => {
  try {
    const vehicles = await Vehicle.find()
      .sort({ timestamp: -1 })
      .limit(100);
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vehicle by ID
router.get("/:vehicleId", async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vehicleId: req.params.vehicleId })
      .sort({ timestamp: -1 });
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vehicle history
router.get("/:vehicleId/history", async (req, res) => {
  try {
    const history = await Vehicle.find({ vehicleId: req.params.vehicleId })
      .sort({ timestamp: -1 })
      .limit(100);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

