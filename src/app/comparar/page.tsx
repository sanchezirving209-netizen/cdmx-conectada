'use client';
import { useEffect, useState } from 'react';
import { normAlc } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type AlcaldiaData = { total: number; categorias: Record<string, number> };
type SegData = { alcaldias: Record<string, AlcaldiaData> };
type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };
type NegData = { by_alcaldia: Record<string, number> };
type PresupData = { by_alcaldia: Record<string, Record<string, number>> };

const ALCALDIAS = ['ÁLVARO OBREGÓN','AZCAPOTZALCO','BENITO JUÁREZ','COYOACÁN','CUAJIMALPA DE MORELOS','CUAUHTÉMOC','GUSTAVO A. MADERO','IZTACALCO','IZTAPALAPA','LA MAGDALENA CONTRERAS','MIGUEL HIDALGO','MILPA ALTA','TLÁHUAC','TLALPAN','VENUSTIANO CARRANZA','XOCHIMILCO'];

export default function CompararPage() {
  const [a, setA] = useState('CUAUHTÉMOC');
  const [b, setB] = useState('BENITO JUÁREZ');
  const [wifi, setWifi] = useState<WifiPoint[]>([]);
  const [seg, setSeg] = useState<SegData | null>(null);
  const [neg, setNeg] = useState<NegData | null>(null);
  const [pres, setPres] = useState<PresupData | null>(null);

  useEffect(() => {
    fetch('/data/wifi.json').then((r) => r.json()).then((d) => setWifi(d.map((p: WifiPoint) => ({ ...p, alcaldia: normAlc(p.alcaldia) }))) ).catch(() => {});
    fetch('/data/seguridad.json').then((r) => r.json()).then((d) => setSeg({ ...d, alcaldias: Object.fromEntries(Object.entries(d.alcaldias).map(([k, v]) => [normAlc(k), v])) })).catch(() => {});
    fetch('/data/negocios.json').then((r) => r.json()).then((d) => setNeg({ ...d, by_alcaldia: Object.fromEntries(Object.entries(d.by_alcaldia).map(([k, v]) => [normAlc(k), v])), by_alcaldia_categoria: Object.fromEntries(Object.entries(d.by_alcaldia_categoria || {}).map(([k, v]) => [normAlc(k), v])) })).catch(() => {});
    fetch('/data/presupuesto.json').then((r) => r.json()).then((d) => setPres({ ...d, by_alcaldia: Object.fromEntries(Object.entries(d.by_alcaldia).map(([k, v]) => [normAlc(k), v])) })).catch(() => {});
  }, []);

  const stats = (alc: string) => {
    const key = normAlc(alc);
    const w = wifi.filter((p) => p.alcaldia === key).length;
    const cr = seg?.alcaldias[key]?.total ?? 0;
    const n = neg?.by_alcaldia[key] ?? 0;
    const pr = pres?.by_alcaldia[key] ? Object.values(pres.by_alcaldia[key]).reduce((s, x) => s + x, 0) : 0;
    const score = Math.round((w / Math.max(cr, 1)) * 1000);
    return { wifi: w, crime: cr, negocios: n, presupuesto: pr, score };
  };

  const sa = stats(a);
  const sb = stats(b);

  const rows = [
    { label: 'Puntos WiFi', va: sa.wifi, vb: sb.wifi, fmt: (x: number) => x.toLocaleString() },
    { label: 'Carpetas PGJ', va: sa.crime, vb: sb.crime, fmt: (x: number) => x.toLocaleString() },
    { label: 'Negocios (comercio mayor)', va: sa.negocios, vb: sb.negocios, fmt: (x: number) => x.toLocaleString() },
    { label: 'Presupuesto aprobado', va: sa.presupuesto, vb: sb.presupuesto, fmt: (x: number) => '$' + Math.round(x).toLocaleString() },
    { label: 'Score conectividad/seguridad', va: sa.score, vb: sb.score, fmt: (x: number) => x.toString() },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Comparador de alcaldías" />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Comparador de alcaldías</h1>
        <p className="text-gray-600 mb-6">Compara dos alcaldías lado a lado.</p>

        <div className="flex gap-4 mb-6 flex-wrap">
          <select value={a} onChange={(e) => setA(e.target.value)} className="border rounded-lg px-3 py-2 flex-1">
            {ALCALDIAS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <span className="self-center font-bold text-gray-400">vs</span>
          <select value={b} onChange={(e) => setB(e.target.value)} className="border rounded-lg px-3 py-2 flex-1">
            {ALCALDIAS.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-4 py-3">Métrica</th>
                <th className="text-right px-4 py-3">{a}</th>
                <th className="text-right px-4 py-3">{b}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const better = r.va > r.vb;
                const betterB = r.vb > r.va;
                const isCrime = r.label.includes('Carpetas');
                return (
                  <tr key={r.label} className="border-t">
                    <td className="px-4 py-3 font-medium">{r.label}</td>
                    <td className={`px-4 py-3 text-right font-mono ${isCrime ? (better ? 'text-red-600' : 'text-green-600') : (better ? 'text-green-600' : '')}`}>{r.fmt(r.va)}</td>
                    <td className={`px-4 py-3 text-right font-mono ${isCrime ? (betterB ? 'text-red-600' : 'text-green-600') : (betterB ? 'text-green-600' : '')}`}>{r.fmt(r.vb)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-gray-400">Fuentes: datos.cdmx.gob.mx · Licencia CC-BY-4.0</p>
      </div>
    </main>
  );
}
