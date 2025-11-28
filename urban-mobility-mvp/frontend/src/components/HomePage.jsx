import { useState, useEffect } from "react";
import { FaSearch, FaRoute, FaMapMarkerAlt, FaClock, FaExclamationCircle, FaCheckCircle } from "react-icons/fa";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export default function HomePage({ onNavigate, userLocation }) {
  const [quickStats, setQuickStats] = useState({
    activeBuses: 0,
    activeRoutes: 0,
    onTimeRate: 0,
    nearbyStops: 0
  });
  const [recentDelays, setRecentDelays] = useState([]);
  const [popularRoutes, setPopularRoutes] = useState([]);

  useEffect(() => {
    fetchQuickStats();
    fetchRecentDelays();
    fetchPopularRoutes();
  }, [userLocation]);

  const fetchQuickStats = async () => {
    try {
      const [vehiclesRes, routesRes] = await Promise.all([
        axios.get(`${API_BASE}/vehicles`),
        axios.get(`${API_BASE}/routes`)
      ]);

      const vehicles = vehiclesRes.data;
      const routes = routesRes.data;
      const onTime = vehicles.filter(v => v.status === 'on-time').length;
      const onTimeRate = vehicles.length > 0 ? Math.round((onTime / vehicles.length) * 100) : 0;

      let nearbyStops = 0;
      if (userLocation) {
        try {
          const stopsRes = await axios.get(`${API_BASE}/routes/stops/nearby`, {
            params: { lat: userLocation.lat, lng: userLocation.lng, radius: 1 }
          });
          nearbyStops = stopsRes.data.length;
        } catch (err) {
          console.error("Error fetching nearby stops:", err);
        }
      }

      setQuickStats({
        activeBuses: vehicles.length,
        activeRoutes: routes.length,
        onTimeRate,
        nearbyStops
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchRecentDelays = async () => {
    try {
      const res = await axios.get(`${API_BASE}/feedback/recent`);
      const delays = res.data.filter(f => f.type === 'delay').slice(0, 5);
      setRecentDelays(delays);
    } catch (err) {
      console.error("Error fetching delays:", err);
    }
  };

  const fetchPopularRoutes = async () => {
    try {
      const res = await axios.get(`${API_BASE}/routes`);
      setPopularRoutes(res.data.slice(0, 3));
    } catch (err) {
      console.error("Error fetching routes:", err);
    }
  };

  const QuickActionCard = ({ icon: Icon, title, description, onClick, color = "blue" }) => {
    const colorClasses = {
      blue: "from-blue-500 to-blue-600",
      purple: "from-purple-500 to-purple-600",
      indigo: "from-indigo-500 to-indigo-600"
    };
    const gradientClass = colorClasses[color] || colorClasses.blue;
    
    return (
      <div
        onClick={onClick}
        className={`bg-gradient-to-br ${gradientClass} rounded-xl p-6 text-white cursor-pointer transform transition hover:scale-105 shadow-lg hover:shadow-xl`}
      >
        <Icon className="text-4xl mb-4" />
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-sm opacity-90">{description}</p>
      </div>
    );
  };

  const StatBadge = ({ label, value, icon: Icon, color = "blue" }) => {
    const colorClasses = {
      blue: "text-blue-600 text-blue-400",
      purple: "text-purple-600 text-purple-400",
      green: "text-green-600 text-green-400",
      yellow: "text-yellow-600 text-yellow-400",
      indigo: "text-indigo-600 text-indigo-400"
    };
    const [textColor, iconColor] = (colorClasses[color] || colorClasses.blue).split(" ");
    
    return (
      <div className="bg-white rounded-lg p-4 shadow-md border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{label}</p>
            <p className={`text-2xl font-bold ${textColor} mt-1`}>{value}</p>
          </div>
          <Icon className={`text-3xl ${iconColor}`} />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold mb-4">Urban Transit Made Simple</h1>
          <p className="text-xl opacity-90 mb-8">
            Never wait for a bus again. Real-time tracking, accurate ETAs, and smart trip planning.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => onNavigate('search')}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Find Your Route
            </button>
            <button
              onClick={() => onNavigate('plan')}
              className="bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-800 transition"
            >
              Plan a Trip
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="max-w-7xl mx-auto px-6 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatBadge
            label="Active Buses"
            value={quickStats.activeBuses}
            icon={FaRoute}
            color="blue"
          />
          <StatBadge
            label="Active Routes"
            value={quickStats.activeRoutes}
            icon={FaRoute}
            color="purple"
          />
          <StatBadge
            label="On-Time Rate"
            value={`${quickStats.onTimeRate}%`}
            icon={FaClock}
            color={quickStats.onTimeRate >= 80 ? "green" : "yellow"}
          />
          <StatBadge
            label="Nearby Stops"
            value={quickStats.nearbyStops}
            icon={FaMapMarkerAlt}
            color="indigo"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <QuickActionCard
              icon={FaSearch}
              title="Search Routes"
              description="Find buses by route number or name"
              onClick={() => onNavigate('search')}
              color="blue"
            />
            <QuickActionCard
              icon={FaRoute}
              title="Plan Trip"
              description="Get route suggestions between locations"
              onClick={() => onNavigate('plan')}
              color="purple"
            />
            <QuickActionCard
              icon={FaMapMarkerAlt}
              title="Nearby Stops"
              description="Find stops near your location"
              onClick={() => onNavigate('stops')}
              color="indigo"
            />
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Popular Routes */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Popular Routes</h3>
            <div className="space-y-3">
              {popularRoutes.map((route) => (
                <div
                  key={route._id}
                  onClick={() => onNavigate('search', route)}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-gray-900">
                        Route {route.routeNumber}
                      </div>
                      <div className="text-sm text-gray-600">{route.routeName}</div>
                    </div>
                    <FaRoute className="text-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Delays & Alerts */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Alerts</h3>
            {recentDelays.length > 0 ? (
              <div className="space-y-3">
                {recentDelays.map((delay, idx) => (
                  <div key={idx} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <FaExclamationCircle className="text-red-500 mt-1" />
                      <div className="flex-1">
                        <div className="font-semibold text-red-900">Delay Reported</div>
                        <div className="text-sm text-red-700 mt-1">
                          {delay.message || `Route ${delay.routeId} - ${delay.type}`}
                        </div>
                        <div className="text-xs text-red-600 mt-2">
                          {new Date(delay.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <div>
                    <div className="font-semibold text-green-900">All Systems Operational</div>
                    <div className="text-sm text-green-700 mt-1">No recent delays reported</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Problem Statement Section */}
        <div className="mt-12 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl shadow-xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Solving Urban Commuting Challenges</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="text-xl font-semibold mb-3">The Problem</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• Unpredictable bus arrivals</li>
                <li>• No real-time tracking</li>
                <li>• Unclear routes and schedules</li>
                <li>• Overcrowding issues</li>
                <li>• Poor last-mile connectivity</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-3">Our Solution</h3>
              <ul className="space-y-2 text-gray-300">
                <li>✓ Real-time bus tracking</li>
                <li>✓ Accurate ETA predictions</li>
                <li>✓ Clear route visualization</li>
                <li>✓ Occupancy information</li>
                <li>✓ Smart trip planning</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

