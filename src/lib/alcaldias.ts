export function normAlc(s: string): string {
  let v = (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
  if (v.includes('MAGDALENA CONTRERAS')) v = 'LA MAGDALENA CONTRERAS';
  return v;
}
