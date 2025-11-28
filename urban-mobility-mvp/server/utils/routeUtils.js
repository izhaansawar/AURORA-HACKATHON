// Calculate distance between two coordinates
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate walking distance and time
export function calculateWalkingTime(distanceKm) {
  const walkingSpeed = 5; // km/h
  return Math.round((distanceKm / walkingSpeed) * 60); // minutes
}

// Find nearby stops within radius
export function findNearbyStops(userLat, userLng, stops, radiusKm = 1) {
  return stops.filter(stop => {
    const distance = calculateDistance(userLat, userLng, stop.lat, stop.lng);
    return distance <= radiusKm;
  }).map(stop => ({
    ...stop,
    distance: calculateDistance(userLat, userLng, stop.lat, stop.lng)
  })).sort((a, b) => a.distance - b.distance);
}

