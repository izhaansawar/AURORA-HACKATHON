import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function TripPlanner({ onTripSelect }) {
  const [from, setFrom] = useState({ lat: "", lng: "" });
  const [to, setTo] = useState({ lat: "", lng: "" });
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);

  const planTrip = async () => {
    if (!from.lat || !from.lng || !to.lat || !to.lng) {
      alert("Please enter both origin and destination coordinates");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/routes/plan-trip`, {
        fromLat: parseFloat(from.lat),
        fromLng: parseFloat(from.lng),
        toLat: parseFloat(to.lat),
        toLng: parseFloat(to.lng)
      });
      setTrips(res.data.trips);
    } catch (err) {
      console.error("Trip planning error:", err);
      alert("Error planning trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-3">Plan Your Trip</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">From (Lat, Lng)</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.0001"
              placeholder="Latitude"
              value={from.lat}
              onChange={(e) => setFrom({ ...from, lat: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              step="0.0001"
              placeholder="Longitude"
              value={from.lng}
              onChange={(e) => setFrom({ ...from, lng: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">To (Lat, Lng)</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.0001"
              placeholder="Latitude"
              value={to.lat}
              onChange={(e) => setTo({ ...to, lat: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              step="0.0001"
              placeholder="Longitude"
              value={to.lng}
              onChange={(e) => setTo({ ...to, lng: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <button
          onClick={planTrip}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          {loading ? "Planning..." : "Find Routes"}
        </button>
      </div>
      {trips.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="font-semibold">Available Routes:</h4>
          {trips.map((trip, idx) => (
            <div
              key={idx}
              onClick={() => onTripSelect(trip)}
              className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer transition"
            >
              <div className="font-semibold">{trip.routeNumber} - {trip.routeName}</div>
              <div className="text-sm text-gray-600">
                From: {trip.fromStop.stopName} ({trip.fromStop.walkingTime} min walk)
              </div>
              <div className="text-sm text-gray-600">
                To: {trip.toStop.stopName} ({trip.toStop.walkingTime} min walk)
              </div>
              <div className="text-sm font-medium text-blue-600">
                Total walking: {trip.totalWalkingTime} minutes
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

