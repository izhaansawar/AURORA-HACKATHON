import mongoose from "mongoose";

const ETASchema = new mongoose.Schema({
  stopId: { type: String, required: true },
  routeId: { type: String, required: true },
  vehicleId: String,
  estimatedArrival: { type: Number, required: true }, // minutes
  confidence: { type: Number, min: 0, max: 100 }, // percentage
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

ETASchema.index({ stopId: 1, routeId: 1, timestamp: -1 });

export default mongoose.model("ETA", ETASchema);

