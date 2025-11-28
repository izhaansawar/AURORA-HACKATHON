import mongoose from "mongoose";
import dotenv from "dotenv";
import Route from "../models/Route.js";
import Stop from "../models/Stop.js";
import Vehicle from "../models/Vehicle.js";

dotenv.config();

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/urbanmobility";

// Sample routes and stops for Hyderabad
const sampleRoutes = [
  {
    routeId: "route-1",
    routeName: "Hitech City to Secunderabad",
    routeNumber: "101",
    description: "Connects IT hub to major railway station",
    stops: [
      { stopId: "stop-1", stopName: "Hitech City Metro", lat: 17.4486, lng: 78.3908, sequence: 1 },
      { stopId: "stop-2", stopName: "Gachibowli", lat: 17.4356, lng: 78.3497, sequence: 2 },
      { stopId: "stop-3", stopName: "Kondapur", lat: 17.4845, lng: 78.3894, sequence: 3 },
      { stopId: "stop-4", stopName: "Ameerpet", lat: 17.4333, lng: 78.4500, sequence: 4 },
      { stopId: "stop-5", stopName: "Secunderabad Station", lat: 17.4399, lng: 78.4983, sequence: 5 }
    ],
    schedule: {
      weekdays: ["06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
      weekends: ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"],
      frequency: 30
    },
    active: true
  },
  {
    routeId: "route-2",
    routeName: "Charminar to Gachibowli",
    routeNumber: "202",
    description: "Historic center to IT district",
    stops: [
      { stopId: "stop-6", stopName: "Charminar", lat: 17.3616, lng: 78.4747, sequence: 1 },
      { stopId: "stop-7", stopName: "Abids", lat: 17.3850, lng: 78.4867, sequence: 2 },
      { stopId: "stop-8", stopName: "Panjagutta", lat: 17.4250, lng: 78.4500, sequence: 3 },
      { stopId: "stop-9", stopName: "Madhapur", lat: 17.4483, lng: 78.3914, sequence: 4 },
      { stopId: "stop-10", stopName: "Gachibowli", lat: 17.4356, lng: 78.3497, sequence: 5 }
    ],
    schedule: {
      weekdays: ["06:00", "06:20", "06:40", "07:00", "07:20", "07:40", "08:00", "08:20", "08:40", "09:00", "09:20", "09:40", "10:00", "10:20", "10:40", "11:00", "11:20", "11:40", "12:00", "12:20", "12:40", "13:00", "13:20", "13:40", "14:00", "14:20", "14:40", "15:00", "15:20", "15:40", "16:00", "16:20", "16:40", "17:00", "17:20", "17:40", "18:00", "18:20", "18:40", "19:00", "19:20", "19:40", "20:00", "20:20", "20:40", "21:00", "21:20", "21:40", "22:00"],
      weekends: ["07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
      frequency: 20
    },
    active: true
  },
  {
    routeId: "route-3",
    routeName: "Airport to City Center",
    routeNumber: "303",
    description: "Airport shuttle service",
    stops: [
      { stopId: "stop-11", stopName: "RGIA Airport", lat: 17.2403, lng: 78.4294, sequence: 1 },
      { stopId: "stop-12", stopName: "Shamshabad", lat: 17.2500, lng: 78.4400, sequence: 2 },
      { stopId: "stop-13", stopName: "Mehdipatnam", lat: 17.3750, lng: 78.4500, sequence: 3 },
      { stopId: "stop-14", stopName: "Lakdikapul", lat: 17.4000, lng: 78.4700, sequence: 4 },
      { stopId: "stop-15", stopName: "Nampally", lat: 17.3850, lng: 78.4750, sequence: 5 }
    ],
    schedule: {
      weekdays: ["05:00", "05:30", "06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"],
      weekends: ["06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00"],
      frequency: 30
    },
    active: true
  }
];

const sampleStops = [
  { stopId: "stop-1", stopName: "Hitech City Metro", lat: 17.4486, lng: 78.3908, address: "Hitech City, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-1"] },
  { stopId: "stop-2", stopName: "Gachibowli", lat: 17.4356, lng: 78.3497, address: "Gachibowli, Hyderabad", amenities: ["shelter", "bench"], routes: ["route-1", "route-2"] },
  { stopId: "stop-3", stopName: "Kondapur", lat: 17.4845, lng: 78.3894, address: "Kondapur, Hyderabad", amenities: ["shelter"], routes: ["route-1"] },
  { stopId: "stop-4", stopName: "Ameerpet", lat: 17.4333, lng: 78.4500, address: "Ameerpet, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-1"] },
  { stopId: "stop-5", stopName: "Secunderabad Station", lat: 17.4399, lng: 78.4983, address: "Secunderabad, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-1"] },
  { stopId: "stop-6", stopName: "Charminar", lat: 17.3616, lng: 78.4747, address: "Charminar, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-2"] },
  { stopId: "stop-7", stopName: "Abids", lat: 17.3850, lng: 78.4867, address: "Abids, Hyderabad", amenities: ["shelter", "bench"], routes: ["route-2"] },
  { stopId: "stop-8", stopName: "Panjagutta", lat: 17.4250, lng: 78.4500, address: "Panjagutta, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-2"] },
  { stopId: "stop-9", stopName: "Madhapur", lat: 17.4483, lng: 78.3914, address: "Madhapur, Hyderabad", amenities: ["shelter", "bench"], routes: ["route-2"] },
  { stopId: "stop-10", stopName: "Gachibowli", lat: 17.4356, lng: 78.3497, address: "Gachibowli, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-2"] },
  { stopId: "stop-11", stopName: "RGIA Airport", lat: 17.2403, lng: 78.4294, address: "RGIA, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-3"] },
  { stopId: "stop-12", stopName: "Shamshabad", lat: 17.2500, lng: 78.4400, address: "Shamshabad, Hyderabad", amenities: ["shelter"], routes: ["route-3"] },
  { stopId: "stop-13", stopName: "Mehdipatnam", lat: 17.3750, lng: 78.4500, address: "Mehdipatnam, Hyderabad", amenities: ["shelter", "bench"], routes: ["route-3"] },
  { stopId: "stop-14", stopName: "Lakdikapul", lat: 17.4000, lng: 78.4700, address: "Lakdikapul, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-3"] },
  { stopId: "stop-15", stopName: "Nampally", lat: 17.3850, lng: 78.4750, address: "Nampally, Hyderabad", amenities: ["shelter", "bench", "display"], routes: ["route-3"] }
];

export async function seedData() {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("Seeding data...");

    // Clear existing data
    await Route.deleteMany({});
    await Stop.deleteMany({});
    await Vehicle.deleteMany({});

    // Insert routes
    for (const routeData of sampleRoutes) {
      const route = new Route(routeData);
      await route.save();
      console.log(`Created route: ${route.routeName}`);
    }

    // Insert stops
    for (const stopData of sampleStops) {
      const stop = new Stop(stopData);
      await stop.save();
      console.log(`Created stop: ${stop.stopName}`);
    }

    console.log("Data seeding completed!");
    await mongoose.disconnect();
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedData();
}

