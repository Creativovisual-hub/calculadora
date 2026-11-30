export function formatRut(raw: string) {
  const c = raw.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9);
  if (c.length < 2) return c;
  const body = c.slice(0, -1).replace(/K/g, '');
  return body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + c.slice(-1);
}
export const rutCompleto = (rut: string) => rut.replace(/[^0-9kK]/g, '').length >= 8;
export function rutValido(rut: string) {
  const c = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (c.length < 8) return false;
  const body = c.slice(0, -1), dv = c.slice(-1);
  let sum = 0, m = 2;
  for (let i = body.length - 1; i >= 0; i--) { sum += +body[i] * m; m = m === 7 ? 2 : m + 1; }
  const r = 11 - (sum % 11);
  return (r === 11 ? '0' : r === 10 ? 'K' : String(r)) === dv;
}
