import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet/dist/leaflet.css";
import "./map.css";
import axios from "axios";
import io from "socket.io-client";
import { FaHome, FaChartBar, FaMap, FaSearch, FaRoute, FaMapMarkerAlt } from "react-icons/fa";

// Components
import RouteSearch from "./components/RouteSearch";
import TripPlanner from "./components/TripPlanner";
import StopFinder from "./components/StopFinder";
import ETAView from "./components/ETAView";
import FeedbackForm from "./components/FeedbackForm";
import Dashboard from "./components/Dashboard";
import HomePage from "./components/HomePage";

const API_BASE = "http://localhost:4000/api";

// Fix for default marker icons
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom bus icon
const busIcon = new Icon({
  iconUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgNkgxNlYxOEg0VjZaIiBzdHJva2U9IiMxNjYzRkEiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0iIzM4QkRGOiIvPgo8Y2lyY2xlIGN4PSI3IiBjeT0iMTgiIHI9IjIiIGZpbGw9IiMxNjYzRkEiLz4KPGNpcmNsZSBjeD0iMTciIGN5PSIxOCIgcj0iMiIgZmlsbD0iIzE2NjNGQSIvPgo8L3N2Zz4K",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

function App() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [currentView, setCurrentView] = useState("home"); // home, map, dashboard
  const [activeTab, setActiveTab] = useState("search");

  // Fetch vehicles
  useEffect(() => {
    const fetchVehicles = () => {
      fetch(`${API_BASE}/vehicles`)
        .then((res) => res.json())
        .then((data) => setVehicles(data))
        .catch((err) => console.error("Fetch error:", err));
    };

    fetchVehicles();
    const interval = setInterval(fetchVehicles, 3000);
    return () => clearInterval(interval);
  }, []);

  // Fetch routes
  useEffect(() => {
    axios.get(`${API_BASE}/routes`)
      .then((res) => setRoutes(res.data))
      .catch((err) => console.error("Error fetching routes:", err));
  }, []);

  // Fetch feedback
  useEffect(() => {
    axios.get(`${API_BASE}/feedback/recent`)
      .then((res) => setFeedback(res.data))
      .catch((err) => console.error("Error fetching feedback:", err));
  }, []);

  // Socket.IO for real-time updates
  useEffect(() => {
    const socket = io("http://localhost:4000");
    socket.on("vehicle:update", (data) => {
      setVehicles((prev) => {
        const filtered = prev.filter((v) => v.vehicleId !== data.vehicleId);
        return [data, ...filtered].slice(0, 100);
      });
    });
    return () => socket.disconnect();
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (err) => console.error("Geolocation error:", err)
      );
    }
  }, []);

  const handleRouteSelect = async (route) => {
    setSelectedRoute(route);
    setSelectedStop(null);
    setCurrentView("map");
    try {
      const res = await axios.get(`${API_BASE}/routes/${route.routeId}`);
      setSelectedRoute(res.data);
    } catch (err) {
      console.error("Error fetching route details:", err);
    }
  };

  const handleStopSelect = (stop) => {
    setSelectedStop(stop);
  };

  const handleTripSelect = (trip) => {
    handleRouteSelect({ routeId: trip.routeId });
    setSelectedStop(trip.fromStop);
  };

  const handleNavigate = (view, data = null) => {
    setCurrentView(view);
    if (view === "search" || view === "plan" || view === "stops") {
      setActiveTab(view);
      setCurrentView("map");
    }
    if (data) {
      handleRouteSelect(data);
    }
  };

  const getRouteStops = () => {
    if (!selectedRoute) return [];
    return selectedRoute.stops || [];
  };

  const getRouteVehicles = () => {
    if (!selectedRoute) return vehicles;
    return vehicles.filter((v) => v.routeId === selectedRoute.routeId);
  };

  const getOccupancyColor = (occupancy) => {
    if (!occupancy) return "#1663FA";
    if (occupancy < 50) return "#10B981";
    if (occupancy < 80) return "#F59E0B";
    return "#EF4444";
  };

  // Render based on current view
  if (currentView === "home") {
    return (
      <div className="min-h-screen">
        <nav className="bg-white shadow-lg border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-blue-600">🚌 Urban Transit</h1>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentView("home")}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium"
                >
                  <FaHome className="inline mr-2" /> Home
                </button>
                <button
                  onClick={() => setCurrentView("map")}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium"
                >
                  <FaMap className="inline mr-2" /> Map
                </button>
                <button
                  onClick={() => setCurrentView("dashboard")}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium"
                >
                  <FaChartBar className="inline mr-2" /> Dashboard
                </button>
              </div>
            </div>
          </div>
        </nav>
        <HomePage onNavigate={handleNavigate} userLocation={userLocation} />
      </div>
    );
  }

  if (currentView === "dashboard") {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-lg border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-blue-600">🚌 Urban Transit</h1>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentView("home")}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium"
                >
                  <FaHome className="inline mr-2" /> Home
                </button>
                <button
                  onClick={() => setCurrentView("map")}
                  className="px-4 py-2 text-gray-700 hover:text-blue-600 font-medium"
                >
                  <FaMap className="inline mr-2" /> Map
                </button>
                <button
                  onClick={() => setCurrentView("dashboard")}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium"
                >
                  <FaChartBar className="inline mr-2" /> Dashboard
                </button>
              </div>
            </div>
          </div>
        </nav>
        <Dashboard vehicles={vehicles} routes={routes} feedback={feedback} />
      </div>
    );
  }

  // Map View (default)
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <div className="w-96 bg-gray-900 text-white p-4 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">🚌 Urban Transit</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentView("home")}
              className="p-2 hover:bg-gray-800 rounded-lg transition"
              title="Home"
            >
              <FaHome />
            </button>
            <button
              onClick={() => setCurrentView("dashboard")}
              className="p-2 hover:bg-gray-800 rounded-lg transition"
              title="Dashboard"
            >
              <FaChartBar />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-gray-700">
          <button
            onClick={() => setActiveTab("search")}
            className={`pb-2 px-2 flex items-center gap-2 ${activeTab === "search" ? "border-b-2 border-blue-500" : ""}`}
          >
            <FaSearch /> Search
          </button>
          <button
            onClick={() => setActiveTab("plan")}
            className={`pb-2 px-2 flex items-center gap-2 ${activeTab === "plan" ? "border-b-2 border-blue-500" : ""}`}
          >
            <FaRoute /> Plan
          </button>
          <button
            onClick={() => setActiveTab("stops")}
            className={`pb-2 px-2 flex items-center gap-2 ${activeTab === "stops" ? "border-b-2 border-blue-500" : ""}`}
          >
            <FaMapMarkerAlt /> Nearby
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "search" && (
            <RouteSearch
              onRouteSelect={handleRouteSelect}
              onStopSelect={handleStopSelect}
            />
          )}
          {activeTab === "plan" && (
            <TripPlanner onTripSelect={handleTripSelect} />
          )}
          {activeTab === "stops" && (
            <StopFinder
              userLocation={userLocation}
              onStopSelect={handleStopSelect}
            />
          )}

          {/* Selected Route Info */}
          {selectedRoute && (
            <div className="bg-gray-800 rounded-lg p-4 mt-4">
              <h3 className="font-semibold text-lg mb-2">
                {selectedRoute.routeNumber} - {selectedRoute.routeName}
              </h3>
              <p className="text-sm text-gray-400 mb-3">{selectedRoute.description}</p>
              <div className="text-sm">
                <div>Stops: {selectedRoute.stops?.length || 0}</div>
                <div>Frequency: Every {selectedRoute.schedule?.frequency || "N/A"} min</div>
              </div>
            </div>
          )}

          {/* ETA View */}
          {selectedRoute && selectedStop && (
            <div className="mt-4">
              <ETAView
                routeId={selectedRoute.routeId}
                stopId={selectedStop.stopId || selectedStop._id}
              />
            </div>
          )}

          {/* Feedback Form */}
          <div className="mt-4">
            <FeedbackForm
              routeId={selectedRoute?.routeId}
              stopId={selectedStop?.stopId || selectedStop?._id}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="border-t border-gray-700 pt-4 mt-4">
          <div className="text-sm text-gray-400">
            <div>Active Vehicles: {vehicles.length}</div>
            <div>Routes: {routes.length}</div>
            <div>Last Update: {new Date().toLocaleTimeString()}</div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={userLocation || [17.385, 78.486]}
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* User Location */}
          {userLocation && (
            <CircleMarker
              center={[userLocation.lat, userLocation.lng]}
              radius={10}
              fillColor="#10B981"
              color="#fff"
              weight={2}
            >
              <Popup>Your Location</Popup>
            </CircleMarker>
          )}

          {/* Route Polyline */}
          {selectedRoute && selectedRoute.stops && (
            <Polyline
              positions={selectedRoute.stops.map((s) => [s.lat, s.lng])}
              color="#1663FA"
              weight={4}
              opacity={0.7}
            />
          )}

          {/* Route Stops */}
          {getRouteStops().map((stop) => (
            <Marker
              key={stop.stopId}
              position={[stop.lat, stop.lng]}
              icon={
                new Icon({
                  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                })
              }
            >
              <Popup>
                <div>
                  <b>{stop.stopName}</b>
                  <br />
                  Sequence: {stop.sequence}
                  <br />
                  <button
                    onClick={() => {
                      setSelectedStop(stop);
                      setSelectedRoute(selectedRoute);
                    }}
                    className="mt-2 text-blue-600 hover:underline text-sm"
                  >
                    View ETAs
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Vehicles */}
          {getRouteVehicles().map((v) => {
            const occupancy = v.capacity ? Math.round((v.passengerCount / v.capacity) * 100) : 0;
            return (
              <Marker
                key={v._id || v.vehicleId}
                position={[v.lat, v.lng]}
                icon={busIcon}
              >
                <Popup>
                  <div>
                    <b>🚌 {v.vehicleId}</b>
                    <br />
                    Route: {v.routeId || "N/A"}
                    <br />
                    Speed: {v.speed || 0} km/h
                    <br />
                    Passengers: {v.passengerCount || 0}/{v.capacity || 50}
                    <br />
                    Occupancy: <span style={{ color: getOccupancyColor(occupancy) }}>
                      {occupancy}%
                    </span>
                    <br />
                    Status: {v.status || "on-time"}
                    <br />
                    Next Stop: {v.nextStop || "N/A"}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;
