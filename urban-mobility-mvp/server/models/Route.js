import mongoose from "mongoose";

const RouteSchema = new mongoose.Schema({
  routeId: { type: String, required: true, unique: true },
  routeName: { type: String, required: true },
  routeNumber: { type: String, required: true },
  description: String,
  stops: [{
    stopId: String,
    stopName: String,
    lat: Number,
    lng: Number,
    sequence: Number
  }],
  schedule: {
    weekdays: [String], // ["08:00", "08:30", ...]
    weekends: [String],
    frequency: Number // minutes between buses
  },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Route", RouteSchema);

