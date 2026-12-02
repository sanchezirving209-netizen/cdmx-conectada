'use client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'react-leaflet-cluster';
import { useEffect, useState, useMemo } from 'react';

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
    const factory = L as unknown as { markerClusterGroup: (opts: object) => L.Layer & { addLayers: (layers: L.Layer[]) => void; on: (ev: string, cb: () => void) => void } };
    const cluster = factory.markerClusterGroup({ chunkedLoading: true, chunkInterval: 200, chunkDelay: 50, maxClusterRadius: 30, disableClusteringAtZoom: 14, spiderfyOnMaxZoom: true });
    const markers = points.map((p) => {
      const m = L.marker([p.lat, p.lng], { icon });
      m.bindPopup(`<b>${p.programa}</b><br/>${p.alcaldia}<br/><small>${p.id}</small>`);
      return m;
    });
    cluster.on('clusteringend', onReady);
    cluster.addLayers(markers);
    map.addLayer(cluster);
    // Fallback in case event doesn't fire
    const timer = window.setTimeout(onReady, 4000);
    return () => { window.clearTimeout(timer); map.removeLayer(cluster); };
  }, [map, points, onReady]);
  return null;
}

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  const [programa, setPrograma] = useState('Todos');
  const [fetching, setFetching] = useState(true);
  const [clustering, setClustering] = useState(false);

  useEffect(() => {
    fetch('/data/wifi.json')
      .then((r) => r.json())
      .then((d) => { setPoints(d); setFetching(false); })
      .catch(() => { setPoints([]); setFetching(false); });
  }, []);

  const programas = useMemo(() => ['Todos', ...Array.from(new Set(points.map((p) => p.programa))).sort()], [points]);
  const filtered = useMemo(() => (programa === 'Todos' ? points : points.filter((p) => p.programa === programa)), [points, programa]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (filtered.length > 0) setClustering(true);
  }, [filtered]);

  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      <div style={{ position: 'absolute', zIndex: 1000, top: 12, left: 12, background: 'rgba(255,255,255,0.95)', padding: '8px 10px', borderRadius: 8, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
        <label htmlFor="prog" style={{ fontWeight: 600 }}>Programa:</label>
        <select id="prog" value={programa} onChange={(e) => setPrograma(e.target.value)} style={{ border: '1px solid #ccc', borderRadius: 4, padding: '2px 6px' }}>
          {programas.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{ color: '#555' }}>{filtered.length.toLocaleString()} puntos</span>
        <span style={{ color: '#888', fontSize: 11 }}>· Acerca el zoom o clic en un cluster para ver puntos</span>
      </div>
      {(fetching || clustering) && (
        <div style={{ position: 'absolute', zIndex: 1000, top: 12, right: 12, background: 'rgba(255,255,255,0.95)', padding: '6px 10px', borderRadius: 8, fontSize: 13, boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
          {fetching ? 'Cargando datos WiFi…' : 'Agrupando puntos…'}
        </div>
      )}
      <MapContainer center={[19.4326, -99.1332]} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {filtered.length > 0 && <WifiMarkers points={filtered} onReady={() => setClustering(false)} />}
      </MapContainer>
    </div>
  );
}
