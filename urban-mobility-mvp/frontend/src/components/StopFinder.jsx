import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function StopFinder({ userLocation, onStopSelect }) {
  const [nearbyStops, setNearbyStops] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userLocation) {
      findNearbyStops();
    }
  }, [userLocation]);

  const findNearbyStops = async () => {
    if (!userLocation) return;
    
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/routes/stops/nearby`, {
        params: {
          lat: userLocation.lat,
          lng: userLocation.lng,
          radius: 1
        }
      });
      setNearbyStops(res.data);
    } catch (err) {
      console.error("Error finding stops:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!userLocation) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
        <h3 className="text-lg font-semibold mb-2">Nearby Stops</h3>
        <p className="text-sm text-gray-500">Enable location to find nearby stops</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold">Nearby Stops</h3>
        <button
          onClick={findNearbyStops}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Refresh
        </button>
      </div>
      {loading && <p className="text-sm text-gray-500">Loading...</p>}
      {nearbyStops.length === 0 && !loading && (
        <p className="text-sm text-gray-500">No stops found nearby</p>
      )}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {nearbyStops.map((stop) => (
          <div
            key={stop._id || stop.stopId}
            onClick={() => onStopSelect(stop)}
            className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer transition"
          >
            <div className="font-semibold">{stop.stopName}</div>
            <div className="text-sm text-gray-600">
              {stop.distance?.toFixed(2)} km away • {stop.walkingTime} min walk
            </div>
            {stop.routes && stop.routes.length > 0 && (
              <div className="text-xs text-gray-500 mt-1">
                Routes: {stop.routes.join(", ")}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

