import express from "express";
import Feedback from "../models/Feedback.js";

const router = express.Router();

// Submit feedback
router.post("/", async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.json({ status: "success", feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get feedback for a route
router.get("/route/:routeId", async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ routeId: req.params.routeId })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get recent feedback
router.get("/recent", async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .sort({ timestamp: -1 })
      .limit(20);
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

