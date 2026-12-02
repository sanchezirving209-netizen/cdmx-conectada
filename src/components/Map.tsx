'use client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  useEffect(() => {
    fetch('/data/wifi.json')
      .then((r) => r.json())
      .then(setPoints)
      .catch(() => setPoints([]));
  }, []);
  return (
    <MapContainer center={[19.4326, -99.1332]} zoom={11} style={{ height: '100vh', width: '100%' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      />
      <MarkerClusterGroup chunkedLoading>
        {points.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={icon}>
            <Popup>
              <b>{p.programa}</b>
              <br />
              {p.alcaldia}
              <br />
              <small>{p.id}</small>
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
