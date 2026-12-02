// Todas las fechas se manejan como texto "AAAA-MM-DD" para evitar problemas de zona horaria.

export function pad(n) {
  return String(n).padStart(2, '0');
}

export function aStr(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function hoy() {
  return aStr(new Date());
}

export function desdeStr(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function sumarDias(s, n) {
  const d = desdeStr(s);
  d.setDate(d.getDate() + n);
  return aStr(d);
}

// Devuelve [lunes, domingo] de la semana que contiene a la fecha s.
export function semana(s) {
  const d = desdeStr(s);
  const dow = (d.getDay() + 6) % 7; // lunes = 0
  const ini = sumarDias(s, -dow);
  return [ini, sumarDias(ini, 6)];
}

export function fmt(s) {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

export function fmtCorto(s) {
  return `${s.slice(8, 10)}/${s.slice(5, 7)}`;
}

// Estado de caducidad de un lote de reactivo.
export function estadoLote(caducidad) {
  const dias = Math.round(
    (desdeStr(caducidad) - desdeStr(hoy())) / (1000 * 60 * 60 * 24)
  );
  if (dias < 0) return { texto: 'Vencido', clase: 'rojo' };
  if (dias <= 30) return { texto: 'Por vencer', clase: 'amarillo' };
  return { texto: 'Vigente', clase: 'verde' };
}

// Convierte "1,5" o "1.5" en número. Devuelve null si no es un número válido.
export function num(texto) {
  if (texto === null || texto === undefined) return null;
  const t = String(texto).trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function fmtNum(v, dec = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return '';
  return Number(v).toLocaleString('es', {
    minimumFractionDigits: 0,
    maximumFractionDigits: dec,
  });
}
