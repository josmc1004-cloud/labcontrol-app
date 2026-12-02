// Reglas de Westgard. Es la misma lógica de la versión en Python, ya probada.

export const RECHAZO = ['1-3s', '2-2s', 'R-4s', '4-1s', '10x'];

// Recibe los resultados de UN solo material de control (un nivel de una prueba).
// Cada fila debe tener: id, fecha, valor, media, de.
// Devuelve las filas ordenadas, con z, reglas (lista de texto) y estado.
export function evaluar(filas) {
  const orden = [...filas].sort((a, b) => {
    if (a.fecha < b.fecha) return -1;
    if (a.fecha > b.fecha) return 1;
    return a.id - b.id;
  });
  const z = orden.map((f) => (Number(f.valor) - Number(f.media)) / Number(f.de));

  return orden.map((f, i) => {
    const r = [];

    // 1-3s (rechazo) y 1-2s (solo advertencia)
    if (Math.abs(z[i]) > 3) r.push('1-3s');
    else if (Math.abs(z[i]) > 2) r.push('1-2s');

    // Reglas que comparan con el punto anterior
    if (i >= 1) {
      const a = z[i - 1];
      const b = z[i];
      if ((a > 2 && b > 2) || (a < -2 && b < -2)) r.push('2-2s');
      if ((a > 2 && b < -2) || (a < -2 && b > 2)) r.push('R-4s');
    }

    // 4-1s: cuatro seguidos del mismo lado, todos pasando 1 DE
    if (i >= 3) {
      const u = z.slice(i - 3, i + 1);
      if (u.every((x) => x > 1) || u.every((x) => x < -1)) r.push('4-1s');
    }

    // 10x: diez seguidos del mismo lado de la media
    if (i >= 9) {
      const u = z.slice(i - 9, i + 1);
      if (u.every((x) => x > 0) || u.every((x) => x < 0)) r.push('10x');
    }

    let estado = 'ACEPTADO';
    if (r.some((x) => RECHAZO.includes(x))) estado = 'RECHAZADO';
    else if (r.includes('1-2s')) estado = 'ADVERTENCIA';

    return { ...f, z: z[i], reglas: r.join(', '), estado };
  });
}

// Evalúa todos los resultados agrupando por material de control.
// controles: lista de materiales (con media y de). resultados: filas crudas de la BD.
export function evaluarTodo(resultados, controles) {
  const porControl = new Map();
  for (const c of controles) porControl.set(c.id, c);

  const grupos = new Map();
  for (const r of resultados) {
    const c = porControl.get(r.control_id);
    if (!c) continue;
    if (!grupos.has(c.id)) grupos.set(c.id, []);
    grupos.get(c.id).push({ ...r, media: Number(c.media), de: Number(c.de) });
  }

  const salida = [];
  for (const filas of grupos.values()) salida.push(...evaluar(filas));
  return salida;
}
