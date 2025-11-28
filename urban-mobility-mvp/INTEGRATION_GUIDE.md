# Integration Guide - New Interface & Dashboard

## ✅ Current Status

The new components are **already integrated** in `App.jsx`! Here's what's been done:

- ✅ `Dashboard.jsx` - Created and imported
- ✅ `HomePage.jsx` - Created and imported  
- ✅ `App.jsx` - Updated with navigation between views
- ✅ `package.json` - Updated with `react-icons` dependency

## 🚀 Step-by-Step Integration

### Step 1: Install Dependencies

First, make sure all dependencies are installed:

```bash
cd urban-mobility-mvp/frontend
npm install
```

This will install:
- `react-icons` (for icons)
- `recharts` (for charts - already in package.json)
- All other dependencies

### Step 2: Configure Tailwind CSS

Update `src/index.css` to include Tailwind directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
```

### Step 3: Verify File Structure

Ensure you have these files in place:

```
frontend/src/
├── App.jsx                    ✅ (already updated)
├── main.jsx                   ✅ (should import App.jsx)
├── index.css                  ⚠️ (needs Tailwind directives)
├── components/
│   ├── Dashboard.jsx         ✅ (created)
│   ├── HomePage.jsx           ✅ (created)
│   ├── RouteSearch.jsx        ✅ (exists)
│   ├── TripPlanner.jsx        ✅ (exists)
│   ├── StopFinder.jsx         ✅ (exists)
│   ├── ETAView.jsx            ✅ (exists)
│   └── FeedbackForm.jsx      ✅ (exists)
```

### Step 4: Start the Application

1. **Start Backend** (Terminal 1):
```bash
cd urban-mobility-mvp/server
npm run dev
```

2. **Start Simulator** (Terminal 2):
```bash
cd urban-mobility-mvp/server
npm run simulate
```

3. **Start Frontend** (Terminal 3):
```bash
cd urban-mobility-mvp/frontend
npm run dev
```

4. **Open Browser**: Navigate to `http://localhost:5173` (or the port shown)

## 🎯 How It Works

### Navigation Flow

The app now has **three main views** controlled by `currentView` state in `App.jsx`:

1. **"home"** → Shows `HomePage` component
2. **"map"** → Shows map with sidebar (original view)
3. **"dashboard"** → Shows `Dashboard` component

### Navigation Buttons

- **Home Button**: Sets `currentView = "home"`
- **Map Button**: Sets `currentView = "map"`
- **Dashboard Button**: Sets `currentView = "dashboard"`

### Component Integration

All components are already imported in `App.jsx`:

```javascript
import Dashboard from "./components/Dashboard";
import HomePage from "./components/HomePage";
```

They're conditionally rendered based on `currentView`:

```javascript
if (currentView === "home") {
  return <HomePage ... />
}

if (currentView === "dashboard") {
  return <Dashboard ... />
}

// Default: Map view
return <MapContainer ... />
```

## 🔧 Troubleshooting

### Issue: Tailwind classes not working

**Solution**: Update `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Issue: Icons not showing

**Solution**: Verify `react-icons` is installed:
```bash
npm list react-icons
```

If not installed:
```bash
npm install react-icons
```

### Issue: Charts not rendering

**Solution**: Verify `recharts` is installed:
```bash
npm list recharts
```

### Issue: Components not found

**Solution**: Check file paths match exactly:
- `./components/Dashboard` (not `./components/Dashboard.jsx`)
- `./components/HomePage` (not `./components/HomePage.jsx`)

### Issue: Navigation not working

**Solution**: Check that `handleNavigate` function is properly passed to `HomePage`:
```javascript
<HomePage onNavigate={handleNavigate} userLocation={userLocation} />
```

## 📋 Quick Verification Checklist

- [ ] All dependencies installed (`npm install`)
- [ ] Tailwind directives in `index.css`
- [ ] Backend running on port 4000
- [ ] Simulator running
- [ ] Frontend running
- [ ] Can navigate between Home, Map, and Dashboard
- [ ] Charts render in Dashboard
- [ ] Icons display correctly
- [ ] Map shows buses and routes

## 🎨 Customization

### Change Default View

In `App.jsx`, change the initial state:
```javascript
const [currentView, setCurrentView] = useState("home"); // or "map" or "dashboard"
```

### Add New Routes/Views

1. Create new component in `components/`
2. Import in `App.jsx`
3. Add condition in render logic:
```javascript
if (currentView === "newview") {
  return <NewComponent ... />
}
```

### Modify Dashboard Metrics

Edit `Dashboard.jsx`:
- Modify `calculateStats()` for different metrics
- Update chart data in `calculateRoutePerformance()`
- Add new visualizations using Recharts

## 📊 Data Flow

```
Backend API → App.jsx → Components
     ↓
  Socket.IO → Real-time updates
     ↓
  Dashboard/HomePage → Display data
```

## 🚀 Next Steps

1. **Test Navigation**: Click between Home, Map, and Dashboard
2. **Verify Data**: Check that stats and charts show real data
3. **Test Features**: Try search, trip planning, feedback
4. **Customize**: Adjust colors, layouts, or add features

## 💡 Tips

- **Development**: Use browser DevTools to check for errors
- **Styling**: Tailwind classes are used throughout
- **Data**: Dashboard shows real-time data from backend
- **Performance**: Charts update when data changes

---

**Everything is already integrated! Just install dependencies and start the servers.** 🎉

