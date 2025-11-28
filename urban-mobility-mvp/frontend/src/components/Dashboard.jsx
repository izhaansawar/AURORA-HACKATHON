import { useState, useEffect } from "react";
import axios from "axios";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { 
  FaBus, 
  FaRoute, 
  FaClock, 
  FaUsers, 
  FaExclamationTriangle, 
  FaCheckCircle,
  FaChartLine,
  FaMapMarkerAlt
} from "react-icons/fa";

const API_BASE = "http://localhost:4000/api";

const COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard({ vehicles, routes, feedback }) {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    activeRoutes: 0,
    onTimeBuses: 0,
    delayedBuses: 0,
    totalPassengers: 0,
    avgOccupancy: 0,
    totalFeedback: 0
  });

  const [routePerformance, setRoutePerformance] = useState([]);
  const [delayData, setDelayData] = useState([]);
  const [occupancyData, setOccupancyData] = useState([]);
  const [feedbackByType, setFeedbackByType] = useState([]);

  useEffect(() => {
    calculateStats();
    calculateRoutePerformance();
    calculateDelayData();
    calculateOccupancyData();
    calculateFeedbackData();
  }, [vehicles, routes, feedback]);

  const calculateStats = () => {
    const totalVehicles = vehicles.length;
    const activeRoutes = routes.length;
    const onTimeBuses = vehicles.filter(v => v.status === 'on-time').length;
    const delayedBuses = vehicles.filter(v => v.status === 'delayed').length;
    const totalPassengers = vehicles.reduce((sum, v) => sum + (v.passengerCount || 0), 0);
    const avgOccupancy = vehicles.length > 0 
      ? Math.round(vehicles.reduce((sum, v) => {
          const occupancy = v.capacity ? (v.passengerCount / v.capacity) * 100 : 0;
          return sum + occupancy;
        }, 0) / vehicles.length)
      : 0;
    const totalFeedback = feedback.length;

    setStats({
      totalVehicles,
      activeRoutes,
      onTimeBuses,
      delayedBuses,
      totalPassengers,
      avgOccupancy,
      totalFeedback
    });
  };

  const calculateRoutePerformance = () => {
    const routeMap = {};
    routes.forEach(route => {
      const routeVehicles = vehicles.filter(v => v.routeId === route.routeId);
      const onTime = routeVehicles.filter(v => v.status === 'on-time').length;
      const delayed = routeVehicles.filter(v => v.status === 'delayed').length;
      const totalPassengers = routeVehicles.reduce((sum, v) => sum + (v.passengerCount || 0), 0);
      
      routeMap[route.routeId] = {
        routeName: route.routeName,
        routeNumber: route.routeNumber,
        vehicles: routeVehicles.length,
        onTime,
        delayed,
        totalPassengers,
        onTimeRate: routeVehicles.length > 0 ? Math.round((onTime / routeVehicles.length) * 100) : 0
      };
    });

    setRoutePerformance(Object.values(routeMap));
  };

  const calculateDelayData = () => {
    const delayCounts = vehicles.reduce((acc, v) => {
      const status = v.status || 'on-time';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    setDelayData([
      { name: 'On Time', value: delayCounts['on-time'] || 0, color: '#10b981' },
      { name: 'Delayed', value: delayCounts['delayed'] || 0, color: '#ef4444' },
      { name: 'Arrived', value: delayCounts['arrived'] || 0, color: '#38bdf8' }
    ]);
  };

  const calculateOccupancyData = () => {
    const occupancyRanges = {
      'Low (<50%)': 0,
      'Medium (50-80%)': 0,
      'High (>80%)': 0
    };

    vehicles.forEach(v => {
      if (v.capacity) {
        const occupancy = (v.passengerCount / v.capacity) * 100;
        if (occupancy < 50) occupancyRanges['Low (<50%)']++;
        else if (occupancy <= 80) occupancyRanges['Medium (50-80%)']++;
        else occupancyRanges['High (>80%)']++;
      }
    });

    setOccupancyData(Object.entries(occupancyRanges).map(([name, value]) => ({ name, value })));
  };

  const calculateFeedbackData = () => {
    const feedbackCounts = feedback.reduce((acc, f) => {
      const type = f.type || 'other';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    setFeedbackByType(Object.entries(feedbackCounts).map(([name, value]) => ({ name, value })));
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "blue" }) => {
    const colorClasses = {
      blue: "bg-blue-100 text-blue-600",
      purple: "bg-purple-100 text-purple-600",
      green: "bg-green-100 text-green-600",
      yellow: "bg-yellow-100 text-yellow-600",
      indigo: "bg-indigo-100 text-indigo-600"
    };
    const iconClass = colorClasses[color] || colorClasses.blue;
    
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          </div>
          <div className={`p-4 rounded-full ${iconClass}`}>
            <Icon className="text-2xl" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Urban Transit Dashboard</h1>
        <p className="text-gray-600 mt-1">Real-time monitoring and analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={FaBus}
          title="Active Vehicles"
          value={stats.totalVehicles}
          subtitle="Currently on routes"
          color="blue"
        />
        <StatCard
          icon={FaRoute}
          title="Active Routes"
          value={stats.activeRoutes}
          subtitle="Routes in service"
          color="purple"
        />
        <StatCard
          icon={FaClock}
          title="On-Time Rate"
          value={`${stats.totalVehicles > 0 ? Math.round((stats.onTimeBuses / stats.totalVehicles) * 100) : 0}%`}
          subtitle={`${stats.delayedBuses} delayed`}
          color={stats.totalVehicles > 0 && stats.onTimeBuses / stats.totalVehicles > 0.8 ? "green" : "yellow"}
        />
        <StatCard
          icon={FaUsers}
          title="Total Passengers"
          value={stats.totalPassengers}
          subtitle={`Avg occupancy: ${stats.avgOccupancy}%`}
          color="indigo"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Route Performance */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Route Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={routePerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="routeNumber" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="onTime" fill="#10b981" name="On Time" />
              <Bar dataKey="delayed" fill="#ef4444" name="Delayed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Vehicle Status Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={delayData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {delayData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Occupancy Levels</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Feedback by Type */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Feedback</h3>
          {feedbackByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={feedbackByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {feedbackByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No feedback data available
            </div>
          )}
        </div>
      </div>

      {/* Route Performance Table */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Route Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Route</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Vehicles</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">On-Time</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Delayed</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Passengers</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">On-Time Rate</th>
              </tr>
            </thead>
            <tbody>
              {routePerformance.map((route, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">{route.routeNumber}</div>
                    <div className="text-sm text-gray-500">{route.routeName}</div>
                  </td>
                  <td className="py-3 px-4 text-gray-700">{route.vehicles}</td>
                  <td className="py-3 px-4">
                    <span className="text-green-600 font-medium">{route.onTime}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-red-600 font-medium">{route.delayed}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-700">{route.totalPassengers}</td>
                  <td className="py-3 px-4">
                    <span className={`font-medium ${route.onTimeRate >= 80 ? 'text-green-600' : route.onTimeRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {route.onTimeRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

