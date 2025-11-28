import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function RouteSearch({ onRouteSelect, onStopSelect }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchRoutes();
    } else {
      setRoutes([]);
    }
  }, [searchQuery]);

  const searchRoutes = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/routes/search/${searchQuery}`);
      setRoutes(res.data);
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-3">Search Routes</h3>
      <input
        type="text"
        placeholder="Search by route name or number..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {loading && <p className="text-sm text-gray-500 mt-2">Searching...</p>}
      {routes.length > 0 && (
        <div className="mt-3 space-y-2">
          {routes.map((route) => (
            <div
              key={route._id}
              onClick={() => onRouteSelect(route)}
              className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer transition"
            >
              <div className="font-semibold">{route.routeNumber} - {route.routeName}</div>
              <div className="text-sm text-gray-600">{route.description}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

