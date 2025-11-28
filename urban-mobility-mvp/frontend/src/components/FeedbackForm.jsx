import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function FeedbackForm({ routeId, vehicleId, stopId }) {
  const [type, setType] = useState("delay");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.post(`${API_BASE}/feedback`, {
        type,
        routeId,
        vehicleId,
        stopId,
        message,
        rating
      });
      setSubmitted(true);
      setMessage("");
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      console.error("Error submitting feedback:", err);
      alert("Error submitting feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <h3 className="text-lg font-semibold mb-3">Report Issue</h3>
      {submitted && (
        <div className="mb-3 p-2 bg-green-100 text-green-800 rounded text-sm">
          Thank you for your feedback!
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Issue Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="delay">Delay</option>
            <option value="crowding">Overcrowding</option>
            <option value="route">Route Issue</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Rating (1-5)</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                className={`w-10 h-10 rounded-full ${
                  rating >= r ? "bg-yellow-400" : "bg-gray-200"
                } hover:bg-yellow-500 transition`}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Message (optional)</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe the issue..."
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition"
        >
          {submitting ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </div>
  );
}

