import mongoose from "mongoose";

const VehicleSchema = new mongoose.Schema({
  vehicleId: { type: String, required: true },
  routeId: String,
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  speed: { type: Number, default: 0 },
  heading: Number, // direction in degrees
  passengerCount: { type: Number, default: 0 },
  capacity: { type: Number, default: 50 },
  currentStop: String, // stopId
  nextStop: String, // stopId
  status: { type: String, enum: ["on-time", "delayed", "arrived"], default: "on-time" },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

VehicleSchema.index({ vehicleId: 1, timestamp: -1 });
VehicleSchema.index({ routeId: 1 });

export default mongoose.model("Vehicle", VehicleSchema);

