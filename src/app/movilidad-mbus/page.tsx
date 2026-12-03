'use client';
import { useEffect, useState } from 'react';
import { normLine } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type MovData = {
  total_by_linea: Record<string, number>;
  trend_mensual: { mes: string; afluencia: number }[];
};

export default function MovilidadMbusPage() {
  const [data, setData] = useState<MovData | null>(null);
  useEffect(() => {
    fetch('/data/movilidad_mbus.json').then((r) => r.json()).then((d) => {
      const merged: Record<string, number> = {};
      for (const [k, v] of Object.entries(d.total_by_linea || {})) {
        const key = normLine(k);
        merged[key] = (merged[key] || 0) + (v as number);
      }
      setData({ ...d, total_by_linea: merged });
    }).catch(() => setData(null));
  }, []);

  if (!data) return <main className="p-6">Cargando...</main>;

  const lineas = Object.entries(data.total_by_linea).sort((a, b) => b[1] - a[1]);
  const maxLinea = lineas[0]?.[1] || 1;
  const maxTrend = Math.max(...data.trend_mensual.map((t) => t.afluencia)) || 1;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Movilidad Metrobús CDMX" />
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Movilidad · Metrobús CDMX</h1>
          <p className="text-gray-600">Afluencia diaria por línea · tendencia mensual</p>
        </div>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Afluencia total por línea</h2>
          <div className="space-y-2">
            {lineas.map(([linea, val]) => (
              <div key={linea} className="flex items-center gap-3">
                <span className="w-40 text-sm truncate">{linea}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-orange-500 h-5" style={{ width: `${(val / maxLinea) * 100}%` }} />
                </div>
                <span className="w-24 text-right text-xs font-mono">{val.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Tendencia mensual (últimos 12 meses)</h2>
          <div className="flex items-end gap-1 h-40">
            {data.trend_mensual.map((t) => (
              <div key={t.mes} className="flex-1 flex flex-col items-center justify-end">
                <div className="w-full bg-orange-400 rounded-t" style={{ height: `${(t.afluencia / maxTrend) * 100}%` }} />
                <span className="text-[9px] mt-1 rotate-[-45deg] origin-top-left whitespace-nowrap">{t.mes}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
