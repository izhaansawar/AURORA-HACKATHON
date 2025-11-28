import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema({
  type: { type: String, enum: ["delay", "crowding", "route", "other"], required: true },
  routeId: String,
  vehicleId: String,
  stopId: String,
  message: String,
  rating: { type: Number, min: 1, max: 5 },
  timestamp: { type: Date, default: Date.now },
  location: {
    lat: Number,
    lng: Number
  }
}, { timestamps: true });

export default mongoose.model("Feedback", FeedbackSchema);

