import express from "express";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import Vehicle from "./models/Vehicle.js";
import routesRouter from "./routes/routes.js";
import vehiclesRouter from "./routes/vehicles.js";
import feedbackRouter from "./routes/feedback.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Create HTTP server & Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins for development
    methods: ["GET", "POST"]
  }
});

// -------------------
// MongoDB connection
// -------------------
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/urbanmobility";

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.error("MongoDB connection error:", err));

// -------------------
// API ROUTES
// -------------------

// Mount route handlers
app.use("/api/routes", routesRouter);
app.use("/api/vehicles", vehiclesRouter);
app.use("/api/feedback", feedbackRouter);

// POST telemetry from simulator
app.post("/api/telemetry", async (req, res) => {
  try {
    const data = req.body;
    const vehicle = new Vehicle(data);
    await vehicle.save();

    // emit real-time update to frontend
    io.emit("vehicle:update", data);

    res.json({ status: "ok" });
  } catch (err) {
    console.error("Telemetry POST error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// GET all latest vehicles (backward compatibility)
app.get("/api/vehicles", async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ timestamp: -1 }).limit(50);
    res.json(vehicles);
  } catch (err) {
    console.error("GET /api/vehicles error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// -------------------
// Start server
// -------------------
const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// -------------------
// Socket.IO connection
// -------------------
io.on("connection", (socket) => {
  console.log("Frontend connected via Socket.IO:", socket.id);
  socket.on("disconnect", () => {
    console.log("Frontend disconnected:", socket.id);
  });
});
