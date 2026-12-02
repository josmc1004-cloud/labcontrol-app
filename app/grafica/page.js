'use client';

import { useState } from 'react';
import { useData } from '@/components/DataProvider';
import { SelectorControl, useSeleccion } from '@/components/Seleccion';
import LJChart from '@/components/LJChart';
import { hoy, semana, fmt, fmtNum } from '@/lib/dates';

export default function Grafica() {
  const { ev } = useData();
  const sel = useSeleccion();
  const [dia, setDia] = useState(hoy());
  const [todo, setTodo] = useState(false);

  const { prueba, control } = sel;
  const [ini, fin] = semana(dia || hoy());

  let filas = [];
  if (control) {
    filas = ev
      .filter((r) => r.control_id === control.id)
      .filter((r) => todo || (r.fecha >= ini && r.fecha <= fin))
      .sort((a, b) => (a.fecha === b.fecha ? a.id - b.id : a.fecha < b.fecha ? -1 : 1));
  }

  const cuenta = (estado) => filas.filter((f) => f.estado === estado).length;

  return (
    <>
      <h1>Gráfica de Levey-Jennings</h1>
      <p className="subtitulo">
        Las reglas se evalúan con todo el historial del material, aunque se muestre solo una semana.
      </p>

      <div className="card">
        <SelectorControl sel={sel} />
        <div className="fila" style={{ marginBottom: 0 }}>
          <label className="campo">
            Semana a revisar (elige cualquier día de esa semana)
            <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} disabled={todo} />
          </label>
          <label className="check" style={{ alignSelf: 'end', minHeight: 44 }}>
            <input type="checkbox" checked={todo} onChange={(e) => setTodo(e.target.checked)} />
            Ver todo el historial
          </label>
        </div>
        {!todo && (
          <p className="gris" style={{ margin: '10px 0 0' }}>
            Semana del {fmt(ini)} (lunes) al {fmt(fin)} (domingo)
          </p>
        )}
      </div>

      {control && filas.length === 0 && (
        <div className="aviso">No hay resultados en ese periodo para este material de control.</div>
      )}

      {control && filas.length > 0 && (
        <>
          <div className="metricas">
            <div className="metrica"><div className="valor">{filas.length}</div><div className="rotulo">Resultados</div></div>
            <div className="metrica"><div className="valor">{cuenta('ACEPTADO')}</div><div className="rotulo">Aceptados</div></div>
            <div className="metrica"><div className="valor">{cuenta('ADVERTENCIA')}</div><div className="rotulo">Advertencias</div></div>
            <div className="metrica"><div className="valor">{cuenta('RECHAZADO')}</div><div className="rotulo">Rechazados</div></div>
          </div>

          <LJChart
            filas={filas}
            media={Number(control.media)}
            de={Number(control.de)}
            unidad={prueba.unidad}
            titulo={`${prueba.nombre} · ${control.nivel} · lote ${control.lote_control}`}
          />

          <div className="tabla-wrap">
            <table>
              <thead>
                <tr><th>Fecha</th><th>Valor</th><th>Z</th><th>Reglas</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.id}>
                    <td>{fmt(f.fecha)}</td>
                    <td>{fmtNum(f.valor, 3)}</td>
                    <td>{f.z.toFixed(2)}</td>
                    <td>{f.reglas}</td>
                    <td><span className={`etiqueta ${f.estado}`}>{f.estado}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
