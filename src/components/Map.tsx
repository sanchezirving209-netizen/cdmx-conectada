'use client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState, useMemo } from 'react';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };

const renderer = L.canvas({ padding: 0.5 });

function WifiMarkers({ points, onReady }: { points: WifiPoint[]; onReady: () => void }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const group = L.layerGroup();
    map.addLayer(group);
    let i = 0;
    const chunk = 2000;
    const addChunk = () => {
      const end = Math.min(i + chunk, points.length);
      for (; i < end; i++) {
        const p = points[i];
        const m = L.circleMarker([p.lat, p.lng], { renderer, radius: 3, color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.55, weight: 0 });
        m.bindPopup(`<b>${p.programa}</b><br/>${p.alcaldia}<br/><small>${p.id}</small>`);
        group.addLayer(m);
      }
      if (i < points.length) {
        window.setTimeout(addChunk, 0);
      } else {
        onReady();
      }
    };
    addChunk();
    return () => { map.removeLayer(group); };
  }, [map, points, onReady]);
  return null;
}

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  const [programa, setPrograma] = useState('Todos');
  const [fetching, setFetching] = useState(true);
  const [drawing, setDrawing] = useState(false);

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
    if (filtered.length > 0) setDrawing(true);
  }, [filtered]);

  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      <div style={{ position: 'absolute', zIndex: 1000, top: 12, left: 12, background: 'rgba(255,255,255,0.95)', padding: '8px 10px', borderRadius: 8, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
        <label htmlFor="prog" style={{ fontWeight: 600 }}>Programa:</label>
        <select id="prog" value={programa} onChange={(e) => setPrograma(e.target.value)} style={{ border: '1px solid #ccc', borderRadius: 4, padding: '2px 6px', background: '#fff', color: '#111' }}>
          {programas.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{ color: '#555' }}>{filtered.length.toLocaleString()} puntos</span>
      </div>
      {(fetching || drawing) && (
        <div style={{ position: 'absolute', zIndex: 1000, top: 12, right: 12, background: 'rgba(255,255,255,0.95)', padding: '6px 10px', borderRadius: 8, fontSize: 13, boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
          {fetching ? 'Cargando datos WiFi…' : 'Dibujando puntos…'}
        </div>
      )}
      <MapContainer center={[19.4326, -99.1332]} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {filtered.length > 0 && <WifiMarkers points={filtered} onReady={() => setDrawing(false)} />}
      </MapContainer>
    </div>
  );
}
