# Testing Guide

## Manual Testing Checklist

### Backend API Testing

#### 1. Routes API
```bash
# Get all routes
curl http://localhost:4000/api/routes

# Get specific route
curl http://localhost:4000/api/routes/route-1

# Search routes
curl http://localhost:4000/api/routes/search/101

# Get stops for a route
curl http://localhost:4000/api/routes/route-1/stops

# Get ETAs for a stop
curl http://localhost:4000/api/routes/route-1/stops/stop-1/eta
```

#### 2. Vehicles API
```bash
# Get all vehicles
curl http://localhost:4000/api/vehicles

# Get specific vehicle
curl http://localhost:4000/api/vehicles/bus-101-1
```

#### 3. Feedback API
```bash
# Submit feedback
curl -X POST http://localhost:4000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"type":"delay","routeId":"route-1","message":"Bus was 10 minutes late","rating":2}'

# Get feedback for route
curl http://localhost:4000/api/feedback/route/route-1
```

#### 4. Trip Planning
```bash
curl -X POST http://localhost:4000/api/routes/plan-trip \
  -H "Content-Type: application/json" \
  -d '{"fromLat":17.4486,"fromLng":78.3908,"toLat":17.4399,"toLng":78.4983}'
```

### Frontend Testing

1. **Route Search**
   - Open app in browser
   - Type "101" or "Hitech" in search box
   - Verify routes appear
   - Click on a route to select it

2. **Map Visualization**
   - Select a route
   - Verify route polyline appears on map
   - Verify stops are marked
   - Verify buses are moving (if simulator running)

3. **ETA Display**
   - Select a route
   - Select a stop
   - Verify ETAs appear and update

4. **Trip Planning**
   - Enter coordinates:
     - From: 17.4486, 78.3908
     - To: 17.4399, 78.4983
   - Click "Find Routes"
   - Verify routes are suggested

5. **Nearby Stops**
   - Allow location access
   - Verify nearby stops appear
   - Check walking times are shown

6. **Feedback Form**
   - Select a route/stop
   - Fill out feedback form
   - Submit and verify success message

### Real-time Testing

1. **Socket.IO Connection**
   - Open browser console
   - Verify no connection errors
   - Watch for "vehicle:update" events

2. **Live Updates**
   - Watch map for bus movement
   - Verify ETAs update automatically
   - Check vehicle count updates

## Expected Behavior

### Simulator
- Should create 6 buses (2 per route × 3 routes)
- Buses should follow route paths
- Passenger counts should change at stops
- Speed should vary realistically

### Frontend
- Map should center on user location (if allowed)
- Default center: Hyderabad (17.385, 78.486)
- Buses should appear as bus icons
- Stops should appear as blue markers
- Selected route should show polyline

### Data Flow
1. Simulator → Backend (telemetry)
2. Backend → Database (MongoDB)
3. Backend → Frontend (Socket.IO + REST API)
4. Frontend → Map (visualization)

## Common Issues

### No buses on map
- Check simulator is running
- Verify backend is receiving telemetry
- Check browser console for errors

### Routes not loading
- Run `npm run seed` in server directory
- Check MongoDB connection
- Verify routes exist in database

### ETAs not updating
- Check route and stop are selected
- Verify vehicles exist for the route
- Check browser console for API errors

### Map not loading
- Check internet connection (for tile layer)
- Verify Leaflet CSS is imported
- Check browser console for errors

