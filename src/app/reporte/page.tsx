'use client';
import { useEffect, useState, useMemo } from 'react';
import { normAlc, normLine } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };
type AlcaldiaData = { total: number; categorias: Record<string, number> };
type SegData = { alcaldias: Record<string, AlcaldiaData>; top_colonias?: { colonia: string; alcaldia: string; total: number; top_delito: string }[] };
type MovData = { total_by_linea: Record<string, number> };
type NegData = { by_alcaldia: Record<string, number>; by_categoria: Record<string, number>; by_alcaldia_categoria?: Record<string, Record<string, number>> };
type PresupData = { by_alcaldia: Record<string, Record<string, number>> };

const ALCALDIAS = ['ÁLVARO OBREGÓN','AZCAPOTZALCO','BENITO JUÁREZ','COYOACÁN','CUAJIMALPA DE MORELOS','CUAUHTÉMOC','GUSTAVO A. MADERO','IZTACALCO','IZTAPALAPA','LA MAGDALENA CONTRERAS','MIGUEL HIDALGO','MILPA ALTA','TLÁHUAC','TLALPAN','VENUSTIANO CARRANZA','XOCHIMILCO'];

export default function ReportePage() {
  const [alc, setAlc] = useState('CUAUHTÉMOC');
  const [fecha, setFecha] = useState('');
  const [wifi, setWifi] = useState<WifiPoint[]>([]);
  const [seg, setSeg] = useState<SegData | null>(null);
  const [mov, setMov] = useState<MovData | null>(null);
  const [neg, setNeg] = useState<NegData | null>(null);
  const [pres, setPres] = useState<PresupData | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFecha(new Date().toLocaleDateString('es-MX'));
    fetch('/data/wifi.json').then((r) => r.json()).then((d) => setWifi(d.map((p: WifiPoint) => ({ ...p, alcaldia: normAlc(p.alcaldia) })))).catch(() => {});
    fetch('/data/seguridad.json').then((r) => r.json()).then((d) => setSeg({ ...d, alcaldias: Object.fromEntries(Object.entries(d.alcaldias).map(([k, v]) => [normAlc(k), v])), top_colonias: (d.top_colonias || []).map((c: { colonia: string; alcaldia: string; total: number; top_delito: string }) => ({ ...c, alcaldia: normAlc(c.alcaldia) })) })).catch(() => {});
    fetch('/data/movilidad.json').then((r) => r.json()).then((d) => {
      const merged: Record<string, number> = {};
      for (const [k, v] of Object.entries(d.total_by_linea || {})) {
        const key = normLine(k);
        merged[key] = (merged[key] || 0) + (v as number);
      }
      setMov({ ...d, total_by_linea: merged });
    }).catch(() => {});
    fetch('/data/negocios.json').then((r) => r.json()).then((d) => setNeg({ ...d, by_alcaldia: Object.fromEntries(Object.entries(d.by_alcaldia).map(([k, v]) => [normAlc(k), v])), by_alcaldia_categoria: Object.fromEntries(Object.entries(d.by_alcaldia_categoria || {}).map(([k, v]) => [normAlc(k), v])) })).catch(() => {});
    fetch('/data/presupuesto.json').then((r) => r.json()).then((d) => setPres({ ...d, by_alcaldia: Object.fromEntries(Object.entries(d.by_alcaldia).map(([k, v]) => [normAlc(k), v])) })).catch(() => {});
  }, []);

  const key = normAlc(alc);
  const wifiCount = useMemo(() => wifi.filter((p) => p.alcaldia === key).length, [wifi, key]);
  const segData = seg?.alcaldias[key];
  const crimeTotal = segData?.total ?? 0;
  const topDelitos = segData ? Object.entries(segData.categorias).sort((a, b) => b[1] - a[1]).slice(0, 5) : [];
  const topColonias = seg?.top_colonias?.filter((c) => c.alcaldia === key).slice(0, 8) ?? [];
  const negCount = neg?.by_alcaldia[key] ?? 0;
  const negCats = neg ? Object.entries(neg.by_alcaldia_categoria?.[key] ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 5) : [];
  const presTotal = pres?.by_alcaldia[key] ? Object.values(pres.by_alcaldia[key]).reduce((s, x) => s + x, 0) : 0;
  const presItems = pres?.by_alcaldia[key] ? Object.entries(pres.by_alcaldia[key]).sort((a, b) => b[1] - a[1]).slice(0, 6) : [];
  const movLineas = mov ? Object.entries(mov.total_by_linea).sort((a, b) => b[1] - a[1]).slice(0, 5) : [];

  const score = Math.round((wifiCount / Math.max(crimeTotal, 1)) * 1000);

  const print = () => window.print();

  return (
    <main className="min-h-screen bg-gray-50 p-6 print:bg-white print:p-0">
      <PageTitle title="Reporte por alcaldía" />
      <div className="max-w-4xl mx-auto space-y-6 print:space-y-4">
        <div className="flex items-center justify-between print:hidden">
          <div>
            <h1 className="text-3xl font-bold mb-1">Reporte por alcaldía</h1>
            <p className="text-gray-600 text-sm">Análisis integral · datos abiertos CDMX</p>
          </div>
          <div className="flex gap-2">
            <select value={alc} onChange={(e) => setAlc(e.target.value)} className="border rounded-lg px-3 py-2">
              {ALCALDIAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <button onClick={print} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700">
              Descargar PDF
            </button>
          </div>
        </div>

        <div className="print:block hidden">
          <h1 className="text-2xl font-bold">Reporte: {alc}</h1>
          <p className="text-sm text-gray-500">CDMX Conectada · {fecha}</p>
        </div>

        <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
          <h2 className="text-xl font-bold mb-4 border-b pb-2">Resumen ejecutivo</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{wifiCount.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Puntos WiFi</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{crimeTotal.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Carpetas PGJ</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{negCount.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Negocios (comercio mayor)</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-teal-600">${Math.round(presTotal / 1e6).toLocaleString()}M</div>
              <div className="text-xs text-gray-500">Presupuesto aprobado</div>
            </div>
          </div>
          <div className="mt-4 text-center">
            <span className="text-sm text-gray-600">Score conectividad/seguridad: </span>
            <span className="text-lg font-bold">{score}</span>
          </div>
        </section>

        {topDelitos.length > 0 && (
          <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
            <h2 className="text-lg font-bold mb-3">Top delitos (PGJ 2016-2019)</h2>
            <div className="space-y-2">
              {topDelitos.map(([d, n]) => (
                <div key={d} className="flex items-center justify-between border-b py-1">
                  <span className="text-sm">{d}</span>
                  <span className="text-xs font-mono">{n.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {topColonias.length > 0 && (
          <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
            <h2 className="text-lg font-bold mb-3">Colonias con más carpetas de investigación</h2>
            <table className="w-full text-sm">
              <thead><tr className="text-gray-500 border-b"><th className="text-left py-1">Colonia</th><th className="text-right py-1">Carpetas</th><th className="text-left py-1 pl-4">Delito principal</th></tr></thead>
              <tbody>
                {topColonias.map((c) => (
                  <tr key={c.colonia} className="border-b last:border-0">
                    <td className="py-1">{c.colonia}</td>
                    <td className="py-1 text-right font-mono">{c.total.toLocaleString()}</td>
                    <td className="py-1 pl-4 text-xs text-gray-500">{c.top_delito}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {negCats.length > 0 && (
          <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
            <h2 className="text-lg font-bold mb-3">Negocios por categoría (comercio mayor)</h2>
            <div className="space-y-2">
              {negCats.map(([c, n]) => (
                <div key={c} className="flex items-center justify-between border-b py-1">
                  <span className="text-sm">{c}</span>
                  <span className="text-xs font-mono">{n.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {presItems.length > 0 && (
          <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
            <h2 className="text-lg font-bold mb-3">Presupuesto por finalidad</h2>
            <div className="space-y-2">
              {presItems.map(([f, v]) => (
                <div key={f} className="flex items-center justify-between border-b py-1">
                  <span className="text-sm">{f}</span>
                  <span className="text-xs font-mono">${Math.round(v).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {movLineas.length > 0 && (
          <section className="bg-white rounded-xl shadow p-6 print:shadow-none print:border">
            <h2 className="text-lg font-bold mb-3">Top líneas del Metro (afluencia total)</h2>
            <div className="space-y-2">
              {movLineas.map(([l, v]) => (
                <div key={l} className="flex items-center justify-between border-b py-1">
                  <span className="text-sm">{l}</span>
                  <span className="text-xs font-mono">{v.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="text-xs text-gray-400 text-center print:mt-4">
          Fuentes: datos.cdmx.gob.mx (WiFi, PGJ, DENUE, Presupuesto, Metro) · Licencia CC-BY-4.0 · Generado por CDMX Conectada
        </p>
      </div>
    </main>
  );
}


