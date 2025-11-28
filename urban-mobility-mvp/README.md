# Urban Mobility & Public Transport Solution

A comprehensive solution to address urban commuting challenges including unpredictable public transport, delayed buses, unclear routes, lack of real-time tracking, and overcrowding.

## Features

### 🚌 Real-Time Bus Tracking
- Live vehicle positions on interactive map
- Real-time speed and location updates via WebSocket
- Vehicle status (on-time, delayed, arrived)

### 📍 Route & Stop Management
- Complete route information with stops
- Route schedules for weekdays and weekends
- Stop locations with amenities information
- Nearby stop finder based on user location

### ⏱️ ETA Predictions
- Real-time arrival time calculations
- Multiple bus ETAs for each stop
- Occupancy information (passenger count and capacity)
- Confidence-based predictions

### 🗺️ Trip Planning
- Plan trips between two locations
- Find connecting routes
- Last-mile connectivity suggestions (walking time)
- Multiple route options

### 📊 User Feedback System
- Report delays, overcrowding, and route issues
- Rating system (1-5 stars)
- Feedback tracking and analytics

### 🎯 Commuter-Focused UI
- Route search by name or number
- Nearby stops finder
- Interactive map with route visualization
- Real-time updates

## Tech Stack

### Backend
- Node.js + Express
- MongoDB with Mongoose
- Socket.IO for real-time updates
- RESTful API

### Frontend
- React 19
- Vite
- Leaflet for maps
- Tailwind CSS
- Socket.IO Client

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd urban-mobility-mvp/server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
MONGO_URI=mongodb://localhost:27017/urbanmobility
PORT=4000
```

4. Seed initial data (routes and stops):
```bash
npm run seed
```

5. Start the server:
```bash
npm run dev
```

6. In a separate terminal, start the simulator:
```bash
npm run simulate
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd urban-mobility-mvp/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173` (or the port shown in terminal)

## Usage

### For Commuters

1. **Search Routes**: Use the "Search" tab to find routes by name or number
2. **Plan Trip**: Use the "Plan Trip" tab to find routes between two locations
3. **Find Nearby Stops**: Use the "Nearby" tab to see stops near your location (requires location permission)
4. **View ETAs**: Select a route and stop to see real-time arrival predictions
5. **Report Issues**: Use the feedback form to report delays, overcrowding, or other issues

### For Administrators

- Monitor all vehicles in real-time on the map
- View route performance and feedback
- Track passenger occupancy and delays

## API Endpoints

### Routes
- `GET /api/routes` - Get all routes
- `GET /api/routes/:routeId` - Get route details
- `GET /api/routes/:routeId/stops` - Get stops for a route
- `GET /api/routes/:routeId/stops/:stopId/eta` - Get ETAs for a stop
- `GET /api/routes/search/:query` - Search routes
- `GET /api/routes/stops/nearby` - Find nearby stops
- `POST /api/routes/plan-trip` - Plan a trip

### Vehicles
- `GET /api/vehicles` - Get all vehicles
- `GET /api/vehicles/:vehicleId` - Get vehicle details
- `GET /api/vehicles/:vehicleId/history` - Get vehicle history

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/route/:routeId` - Get feedback for a route
- `GET /api/feedback/recent` - Get recent feedback

## Data Models

### Route
- Route ID, name, number
- List of stops with coordinates
- Schedule (weekdays/weekends)
- Frequency

### Stop
- Stop ID, name, coordinates
- Address and amenities
- Routes serving the stop

### Vehicle
- Vehicle ID, route ID
- Current position (lat/lng)
- Speed, heading
- Passenger count and capacity
- Current/next stop
- Status

### Feedback
- Type (delay, crowding, route, other)
- Route/vehicle/stop references
- Message and rating
- Timestamp and location

## Simulator

The simulator generates realistic bus movement data:
- Buses follow actual routes
- Realistic speed variations
- Passenger boarding/alighting at stops
- Random delays (5% chance)
- Real-time telemetry updates

## Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Push notifications for delays
- [ ] Historical analytics dashboard
- [ ] Integration with actual transit APIs
- [ ] Multi-language support
- [ ] Accessibility features
- [ ] Offline mode support

## Contributing

This is a hackathon project. Contributions and feedback are welcome!

## License

MIT

