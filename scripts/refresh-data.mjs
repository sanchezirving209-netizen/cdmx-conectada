import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'public', 'data');

function normAlc(s) {
  let v = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  if (v.includes('MAGDALENA CONTRERAS')) v = 'LA MAGDALENA CONTRERAS';
  return v;
}

function writeAtomic(file, content) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

async function fetchBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('fetch ' + url + ' -> ' + res.status);
  return Buffer.from(await res.arrayBuffer());
}

async function refreshWifi() {
  const CKAN = 'https://datos.cdmx.gob.mx/api/3/action/package_show?id=puntos-de-acceso-wifi-en-la-cdmx';
  const meta = await fetch(CKAN).then((r) => r.json());
  const url = meta.result.resources[0].url;
  const buf = await fetchBuffer(url);
  const XLSX = await import('xlsx');
  const wb = XLSX.read(buf, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws);
  const data = rows
    .map((r) => ({ id: r.id, programa: r.programa, lat: Number(String(r.latitud).replace(/[^0-9.\-]/g, '')), lng: Number(String(r.longitud).replace(/[^0-9.\-]/g, '')), alcaldia: normAlc(r.alcaldia) }))
    .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng) && r.lat !== 0 && r.lng !== 0);
  writeAtomic(path.join(OUT, 'wifi.json'), JSON.stringify(data));
  console.log('wifi:', data.length);
}

async function refreshPresupuesto() {
  const url = 'https://datos.cdmx.gob.mx/dataset/3ab834ad-89ab-477b-8698-a71987ea4c39/resource/3516a236-cc06-4c2f-8752-2ef9343dd2e0/download/3516a236-cc06-4c2f-8752-2ef9343dd2e0.xlsx';
  const buf = await fetchBuffer(url);
  const XLSX = await import('xlsx');
  const wb = XLSX.read(buf, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws);
  const byAlc = {};
  const byFin = {};
  let total = 0;
  for (const r of rows) {
    const alc = normAlc(r.nombre_alcaldia);
    const fin = String(r.desc_finalidad || '').trim();
    const amt = Number(r.monto_aprobado) || 0;
    if (!alc) continue;
    byAlc[alc] = byAlc[alc] || {};
    byAlc[alc][fin] = (byAlc[alc][fin] || 0) + amt;
    byFin[fin] = (byFin[fin] || 0) + amt;
    total += amt;
  }
  const ciclos = [...new Set(rows.map((r) => r.ciclo))].sort();
  const out = { ciclos, periodos: [...new Set(rows.map((r) => r.periodo))], by_alcaldia: byAlc, by_finalidad: byFin, total_aprobado: total };
  writeAtomic(path.join(OUT, 'presupuesto.json'), JSON.stringify(out));
  console.log('presupuesto ok');
}

async function main() {
  try { fs.mkdirSync(OUT, { recursive: true }); } catch {}
  await refreshWifi();
  await refreshPresupuesto();
  console.log('DONE');
}

main().catch((e) => { console.error(e); process.exit(1); });

