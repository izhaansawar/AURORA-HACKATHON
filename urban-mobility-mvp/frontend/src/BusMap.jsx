import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { icon } from "leaflet";
import io from "socket.io-client";

// Custom bus icon
const busIcon = icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61205.png",
  iconSize: [40, 40],
});

const socket = io("http://localhost:4000");

export default function BusMap() {
  const [vehicles, setVehicles] = useState({});

  useEffect(() => {
    socket.on("vehicle:update", (data) => {
      setVehicles((prev) => ({
        ...prev,
        [data.vehicleId]: data,
      }));
    });

    return () => {
      socket.off("vehicle:update");
    };
  }, []);

  return (
    <MapContainer
      center={[17.385, 78.486]}
      zoom={14}
      scrollWheelZoom={true}
      style={{ height: "100vh", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {Object.values(vehicles).map((v) => (
        <Marker
          key={v.vehicleId}
          position={[v.lat, v.lng]}
          icon={busIcon}
        >
          <Popup>
            <b>{v.vehicleId}</b>
            <br />
            Speed: {v.speed} km/h
            <br />
            {new Date(v.timestamp).toLocaleTimeString()}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
