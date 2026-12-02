'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const SeguridadMap = dynamic(() => import('@/components/SeguridadMap'), { ssr: false });

type AlcaldiaData = { total: number; categorias: Record<string, number> };
type SegData = { alcaldias: Record<string, AlcaldiaData>; heatmap_2019: [number, number, number][] };

export default function SeguridadPage() {
  const [data, setData] = useState<SegData | null>(null);
  useEffect(() => {
    fetch('/data/seguridad.json').then((r) => r.json()).then(setData).catch(() => setData(null));
  }, []);

  const sorted = data
    ? Object.entries(data.alcaldias).sort((a, b) => b[1].total - a[1].total)
    : [];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Seguridad por alcaldía</h1>
        <p className="text-gray-600 mb-6">Carpetas de investigación PGJ (2016-2019) · Mapa de calor 2019</p>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[70vh] bg-white rounded-xl shadow overflow-hidden">
            <SeguridadMap data={data} />
          </div>
          <div className="bg-white rounded-xl shadow p-4 overflow-auto h-[70vh]">
            <h2 className="font-semibold mb-3">Total por alcaldía</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1">Alcaldía</th>
                  <th className="py-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(([alc, d]) => (
                  <tr key={alc} className="border-b last:border-0">
                    <td className="py-1">{alc}</td>
                    <td className="py-1 text-right font-mono">{d.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data && (
              <p className="mt-4 text-xs text-gray-400">
                Top delito: {Object.entries(data.alcaldias).flatMap(([a, d]) => Object.entries(d.categorias).map(([c, n]) => [c, n] as [string, number])).sort((a, b) => b[1] - a[1])[0]?.[0]}
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
