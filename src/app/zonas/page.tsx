'use client';
import { useEffect, useState } from 'react';
import { normAlc } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };
type AlcaldiaData = { total: number; categorias: Record<string, number> };
type SegData = { alcaldias: Record<string, AlcaldiaData> };

export default function ZonasPage() {
  const [wifi, setWifi] = useState<WifiPoint[]>([]);
  const [seg, setSeg] = useState<SegData | null>(null);

  useEffect(() => {
    fetch('/data/wifi.json').then((r) => r.json()).then((d) => setWifi(d.map((p: WifiPoint) => ({ ...p, alcaldia: normAlc(p.alcaldia) })))).catch(() => setWifi([]));
    fetch('/data/seguridad.json').then((r) => r.json()).then((d) => setSeg({ ...d, alcaldias: Object.fromEntries(Object.entries(d.alcaldias).map(([k, v]) => [normAlc(k), v])) })).catch(() => setSeg(null));
  }, []);

  const wifiByAlc: Record<string, number> = {};
  wifi.forEach((p) => { const k = normAlc(p.alcaldia); wifiByAlc[k] = (wifiByAlc[k] || 0) + 1; });

  const rows = seg
    ? Object.entries(seg.alcaldias).map(([alc, d]) => {
        const w = wifiByAlc[alc] || 0;
        const crime = d.total || 1;
        const score = Math.round((w / crime) * 1000);
        return { alc, wifi: w, crime, score };
      }).sort((a, b) => b.score - a.score)
    : [];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Zonas de oportunidad" />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Zonas de oportunidad</h1>
        <p className="text-gray-600 mb-6">Ranking de alcaldías por ratio conectividad/seguridad (WiFi por cada 1000 carpetas de investigación). Mayor = mejor.</p>
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr className="text-left text-gray-600">
                <th className="px-4 py-2">#</th>
                <th className="px-4 py-2">Alcaldía</th>
                <th className="px-4 py-2 text-right">WiFi</th>
                <th className="px-4 py-2 text-right">Carpetas</th>
                <th className="px-4 py-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const color = i < 3 ? 'text-green-600' : i >= rows.length - 3 ? 'text-red-600' : 'text-gray-900';
                return (
                  <tr key={r.alc} className="border-t">
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2 font-medium">{r.alc}</td>
                    <td className="px-4 py-2 text-right">{r.wifi.toLocaleString()}</td>
                    <td className="px-4 py-2 text-right">{r.crime.toLocaleString()}</td>
                    <td className={`px-4 py-2 text-right font-mono font-semibold ${color}`}>{r.score}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-gray-400">Fuentes: datos.cdmx.gob.mx (WiFi 2025, PGJ 2016-2019). Análisis propio.</p>
      </div>
    </main>
  );
}
