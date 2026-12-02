'use client';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    fetch('/data/wifi.json')
      .then((r) => r.json())
      .then((d) => { setPoints(d); setLoaded(true); })
      .catch(() => { setPoints([]); setLoaded(true); });
  }, []);
  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      {!loaded && (
        <div style={{ position: 'absolute', zIndex: 1000, top: 12, left: 12, background: 'rgba(255,255,255,0.9)', padding: '6px 10px', borderRadius: 8, fontSize: 13 }}>
          Cargando puntos WiFi…
        </div>
      )}
      <MapContainer preferCanvas center={[19.4326, -99.1332]} zoom={11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {points.slice(0, 2000).map((p) => (
          <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={3} pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.7 }} >
            <Popup>
              <b>{p.programa}</b>
              <br />
              {p.alcaldia}
              <br />
              <small>{p.id}</small>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
