import mongoose from "mongoose";

const StopSchema = new mongoose.Schema({
  stopId: { type: String, required: true, unique: true },
  stopName: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  address: String,
  amenities: [String], // ["shelter", "bench", "display"]
  routes: [String] // routeIds that serve this stop
}, { timestamps: true });

export default mongoose.model("Stop", StopSchema);

