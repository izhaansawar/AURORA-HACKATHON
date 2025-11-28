# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) - update MONGO_URI in .env
```

### Step 2: Setup Backend
```bash
cd urban-mobility-mvp/server
npm install
npm run seed    # Seed initial routes and stops
npm run dev     # Start server (runs on port 4000)
```

### Step 3: Start Simulator (in a new terminal)
```bash
cd urban-mobility-mvp/server
npm run simulate    # Generates real-time bus data
```

### Step 4: Setup Frontend (in another terminal)
```bash
cd urban-mobility-mvp/frontend
npm install
npm run dev     # Start frontend (usually port 5173)
```

### Step 5: Open Browser
Navigate to `http://localhost:5173` (or the port shown in terminal)

## ✅ Verify Everything Works

1. **Check Backend**: Open `http://localhost:4000/api/routes` - should see route data
2. **Check Simulator**: Should see "Simulator started with X buses" in terminal
3. **Check Frontend**: Map should show buses moving in real-time

## 🎯 Try These Features

1. **Search Routes**: Type "101" or "Hitech" in the search box
2. **View Map**: Click on a route to see it highlighted on the map
3. **Check ETAs**: Select a route and stop to see arrival times
4. **Plan Trip**: Enter coordinates to find connecting routes
5. **Find Nearby**: Allow location access to see nearby stops
6. **Report Issues**: Use the feedback form to report problems

## 🐛 Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check MONGO_URI in `.env` file
- Default: `mongodb://localhost:27017/urbanmobility`

### No Buses on Map
- Make sure simulator is running (`npm run simulate`)
- Check browser console for errors
- Verify backend is running on port 4000

### Frontend Not Loading
- Check if port 5173 (or shown port) is available
- Verify all dependencies installed (`npm install`)
- Check browser console for errors

### No Routes Showing
- Run `npm run seed` in server directory
- Check MongoDB has data: `db.routes.find()` in mongo shell

## 📝 Sample Coordinates for Testing

**Hyderabad Area (default):**
- Center: 17.385, 78.486
- Hitech City: 17.4486, 78.3908
- Charminar: 17.3616, 78.4747
- Secunderabad: 17.4399, 78.4983

**For Trip Planning:**
- From: 17.4486, 78.3908 (Hitech City)
- To: 17.4399, 78.4983 (Secunderabad)

## 🎨 Features Overview

- ✅ Real-time bus tracking
- ✅ Route search and visualization
- ✅ ETA predictions
- ✅ Trip planning
- ✅ Nearby stop finder
- ✅ User feedback system
- ✅ Occupancy tracking
- ✅ Last-mile connectivity

Enjoy exploring the Urban Mobility Solution! 🚌

