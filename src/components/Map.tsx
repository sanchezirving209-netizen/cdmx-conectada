'use client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'react-leaflet-cluster';
import { useEffect, useState } from 'react';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function WifiMarkers({ points, onReady }: { points: WifiPoint[]; onReady: () => void }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const factory = L as unknown as { markerClusterGroup: (opts: object) => L.Layer & { addLayers: (layers: L.Layer[]) => void } };
    const cluster = factory.markerClusterGroup({ chunkedLoading: true, chunkInterval: 200, chunkDelay: 50, maxClusterRadius: 50 });
    const markers = points.map((p) => {
      const m = L.marker([p.lat, p.lng], { icon });
      m.bindPopup(`<b>${p.programa}</b><br/>${p.alcaldia}<br/><small>${p.id}</small>`);
      return m;
    });
    cluster.addLayers(markers);
    map.addLayer(cluster);
    onReady();
    return () => { map.removeLayer(cluster); };
  }, [map, points, onReady]);
  return null;
}

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    fetch('/data/wifi.json')
      .then((r) => r.json())
      .then((d) => setPoints(d))
      .catch(() => setPoints([]));
  }, []);
  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      {!loaded && points.length === 0 && (
        <div style={{ position: 'absolute', zIndex: 1000, top: 12, left: 12, background: 'rgba(255,255,255,0.9)', padding: '6px 10px', borderRadius: 8, fontSize: 13 }}>
          Cargando puntos WiFi…
        </div>
      )}
      <MapContainer center={[19.4326, -99.1332]} zoom={11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {points.length > 0 && <WifiMarkers points={points} onReady={() => setLoaded(true)} />}
      </MapContainer>
    </div>
  );
}
