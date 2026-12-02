export function normAlc(s: string): string {
  let v = (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
  if (v.includes('MAGDALENA CONTRERAS')) v = 'LA MAGDALENA CONTRERAS';
  return v;
}

export function fixText(s: string): string {
  let v = s || '';
  try { v = decodeURIComponent(escape(v)); } catch {}
  return v;
}

export function normLine(s: string): string {
  let v = s || '';
  // Fix mojibake: UTF-8 bytes decoded as Latin-1
  try { v = decodeURIComponent(escape(v)); } catch {}
  v = v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
  v = v.replace(/^LINEA\s*/i, 'LINEA ').replace(/\s+/g, ' ').trim();
  v = v.replace('LINEA  ', 'LINEA ');
  return v;
}
