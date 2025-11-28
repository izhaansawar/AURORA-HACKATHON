import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function ETAView({ routeId, stopId }) {
  const [etas, setEtas] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (routeId && stopId) {
      fetchETAs();
      const interval = setInterval(fetchETAs, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [routeId, stopId]);

  const fetchETAs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/routes/${routeId}/stops/${stopId}/eta`);
      setEtas(res.data.etas || []);
    } catch (err) {
      console.error("Error fetching ETAs:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!routeId || !stopId) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-4">
        <h3 className="text-lg font-semibold mb-2">Arrival Times</h3>
        <p className="text-sm text-gray-500">Select a route and stop to see ETAs</p>
      </div>
    );
  }

  const getOccupancyColor = (occupancy) => {
    if (occupancy < 50) return "text-green-600";
    if (occupancy < 80) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold">Arrival Times</h3>
        {loading && <span className="text-sm text-gray-500">Updating...</span>}
      </div>
      {etas.length === 0 ? (
        <p className="text-sm text-gray-500">No buses arriving soon</p>
      ) : (
        <div className="space-y-3">
          {etas.map((eta, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold">Bus {eta.vehicleId}</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {eta.eta} min
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    {eta.passengerCount}/{eta.capacity} passengers
                  </div>
                  <div className={`text-sm font-semibold ${getOccupancyColor(eta.occupancy)}`}>
                    {eta.occupancy}% full
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

