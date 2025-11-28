// Calculate distance between two coordinates (Haversine formula)
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

// Calculate ETA in minutes based on distance and speed
export function calculateETA(distanceKm, speedKmh) {
  if (speedKmh <= 0) return null;
  const timeHours = distanceKm / speedKmh;
  return Math.round(timeHours * 60); // Convert to minutes
}

// Find nearest stop on route
export function findNearestStop(vehicleLat, vehicleLng, routeStops) {
  let nearest = null;
  let minDistance = Infinity;

  routeStops.forEach(stop => {
    const distance = calculateDistance(vehicleLat, vehicleLng, stop.lat, stop.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = stop;
    }
  });

  return { stop: nearest, distance: minDistance };
}

// Calculate ETA to a specific stop
export function calculateETAToStop(vehicle, stop, routeStops) {
  const distance = calculateDistance(vehicle.lat, vehicle.lng, stop.lat, stop.lng);
  const avgSpeed = vehicle.speed > 0 ? vehicle.speed : 25; // Default 25 km/h if stopped
  const eta = calculateETA(distance, avgSpeed);
  
  // Add buffer for traffic (20% more time)
  return Math.round(eta * 1.2);
}

