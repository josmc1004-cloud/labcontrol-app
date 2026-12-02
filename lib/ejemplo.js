import { supabase } from '@/lib/supabase';
import { hoy, sumarDias } from '@/lib/dates';

// Cada material trae: nivel, lote, media, DE y una lista de puntajes Z para generar los valores.
const EJEMPLO = [
  {
    prueba: 'Glucosa',
    unidad: 'mg/dL',
    equipo: 'Equipo de ejemplo',
    reactivo: 'Glucosa GOD-PAP',
    lote: 'RG-1001',
    controles: [
      ['Normal', 'CN-G1', 95.0, 3.0, [0.2, -0.5, 0.8, 0.1, -0.3, 1.1, 0.4, -0.8, 0.6, 2.3, 0.5, -0.2, 0.3, -1.0]],
      ['Patológico', 'CP-G1', 240.0, 8.0, [-0.4, 0.3, 0.9, -0.6, 0.2, -0.1, 0.7, -0.9, 0.4, 0.1, -0.3, 2.4, 2.2, 0.6]],
    ],
  },
  {
    prueba: 'Creatinina',
    unidad: 'mg/dL',
    equipo: 'Equipo de ejemplo',
    reactivo: 'Creatinina Jaffe',
    lote: 'RC-2002',
    controles: [
      ['Normal', 'CN-C1', 1.0, 0.05, [0.1, 0.4, -0.2, 0.6, 1.2, 1.3, 1.5, 1.1, 0.3, -0.4, 0.5, -0.7, 3.4, 0.2]],
      ['Patológico', 'CP-C1', 4.0, 0.2, [-0.3, 0.5, -0.8, 0.2, 0.0, 0.6, -0.4, 0.3, -0.1, 0.7, -0.5, 0.2, 0.4, -0.2]],
    ],
  },
];

function revisar(res) {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export async function cargarEjemplo() {
  const h = hoy();
  for (const e of EJEMPLO) {
    const prueba = revisar(
      await supabase
        .from('pruebas')
        .insert({ nombre: e.prueba, unidad: e.unidad, equipo: e.equipo })
        .select()
        .single()
    );
    const reactivo = revisar(
      await supabase
        .from('reactivos')
        .insert({
          prueba_id: prueba.id,
          nombre: e.reactivo,
          lote: e.lote,
          fecha_recepcion: h,
          fecha_caducidad: sumarDias(h, 365),
        })
        .select()
        .single()
    );
    for (const [nivel, lote, media, de, zs] of e.controles) {
      const control = revisar(
        await supabase
          .from('controles')
          .insert({ prueba_id: prueba.id, nivel, lote_control: lote, media, de })
          .select()
          .single()
      );
      const filas = zs.map((z, i) => ({
        control_id: control.id,
        reactivo_id: reactivo.id,
        fecha: sumarDias(h, -(zs.length - 1 - i)),
        valor: Number((media + z * de).toFixed(2)),
        observacion: 'ejemplo',
      }));
      revisar(await supabase.from('resultados').insert(filas).select());
    }
  }
}

export async function borrarTodo() {
  const res = await supabase.from('pruebas').delete().gte('id', 0);
  if (res.error) throw new Error(res.error.message);
}
