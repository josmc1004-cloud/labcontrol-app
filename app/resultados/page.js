'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useData } from '@/components/DataProvider';
import { SelectorControl, useSeleccion } from '@/components/Seleccion';
import { evaluar } from '@/lib/westgard';
import { hoy, num, fmt, fmtNum } from '@/lib/dates';

export default function Resultados() {
  const { data, ev, refresh } = useData();
  const sel = useSeleccion();
  const [fecha, setFecha] = useState(hoy());
  const [valor, setValor] = useState('');
  const [reactivoId, setReactivoId] = useState('');
  const [obs, setObs] = useState('');
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState(null);

  const { prueba, control } = sel;
  const reactivos = prueba ? data.reactivos.filter((r) => r.prueba_id === prueba.id) : [];

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setResultado(null);
    const v = num(valor);
    if (!control) return setError('Primero registra un material de control para esta prueba.');
    if (v === null) return setError('Escribe el valor obtenido como número.');
    if (!fecha) return setError('Indica la fecha.');

    const { data: nuevo, error: err } = await supabase
      .from('resultados')
      .insert({
        control_id: control.id,
        reactivo_id: reactivoId ? Number(reactivoId) : null,
        fecha,
        valor: v,
        observacion: obs.trim() || null,
      })
      .select()
      .single();
    if (err) return setError(err.message);

    // Evaluar de inmediato el resultado nuevo junto con el historial del material
    const historial = data.resultados
      .filter((r) => r.control_id === control.id)
      .concat(nuevo)
      .map((r) => ({ ...r, media: Number(control.media), de: Number(control.de) }));
    const fila = evaluar(historial).find((r) => r.id === nuevo.id);
    setResultado(fila);

    setValor('');
    setObs('');
    await refresh();
  }

  async function borrar(r) {
    if (!confirm(`¿Eliminar el resultado del ${fmt(r.fecha)} (valor ${r.valor})?`)) return;
    const { error: err } = await supabase.from('resultados').delete().eq('id', r.id);
    if (err) return setError(err.message);
    setResultado(null);
    await refresh();
  }

  const recientes = control
    ? ev
        .filter((r) => r.control_id === control.id)
        .sort((a, b) => (a.fecha === b.fecha ? b.id - a.id : a.fecha < b.fecha ? 1 : -1))
        .slice(0, 30)
    : [];

  return (
    <>
      <h1>Registrar resultados del control</h1>
      <p className="subtitulo">Captura el valor obtenido y la app evalúa las reglas de Westgard al instante.</p>

      <div className="card">
        <SelectorControl sel={sel} />
      </div>

      {control && (
        <form className="card" onSubmit={guardar}>
          <div className="fila">
            <label className="campo">
              Fecha
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
            </label>
            <label className="campo">
              Valor obtenido ({prueba.unidad})
              <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
            </label>
            <label className="campo">
              Lote de reactivo usado
              <select value={reactivoId} onChange={(e) => setReactivoId(e.target.value)}>
                <option value="">(sin especificar)</option>
                {reactivos.map((r) => (
                  <option key={r.id} value={r.id}>{r.nombre} · lote {r.lote}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="campo" style={{ marginBottom: 12 }}>
            Observación (opcional)
            <input value={obs} onChange={(e) => setObs(e.target.value)} />
          </label>
          <button className="btn btn-primario">Guardar resultado</button>
          {error && <div className="msg-error">{error}</div>}
          {resultado && (
            <div
              className={
                resultado.estado === 'ACEPTADO'
                  ? 'msg-ok'
                  : resultado.estado === 'ADVERTENCIA'
                  ? 'msg-warn'
                  : 'msg-error'
              }
            >
              {resultado.estado === 'ACEPTADO' && '✅ ACEPTADO. '}
              {resultado.estado === 'ADVERTENCIA' && '⚠️ ADVERTENCIA. '}
              {resultado.estado === 'RECHAZADO' && '⛔ RECHAZADO. '}
              Z = {resultado.z.toFixed(2)}
              {resultado.reglas ? ` · Reglas: ${resultado.reglas}` : ''}
              {resultado.estado === 'ADVERTENCIA' && '. Revisa los puntos anteriores.'}
              {resultado.estado === 'RECHAZADO' && '. No liberes resultados de pacientes hasta corregir.'}
            </div>
          )}
        </form>
      )}

      <h2>Últimos resultados de este material</h2>
      {recientes.length === 0 ? (
        <p className="gris">Este material aún no tiene resultados.</p>
      ) : (
        <div className="tabla-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th><th>Valor</th><th>Z</th><th>Reglas</th><th>Estado</th><th>Lote reactivo</th><th>Observación</th><th></th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((r) => (
                <tr key={r.id}>
                  <td>{fmt(r.fecha)}</td>
                  <td>{fmtNum(r.valor, 3)}</td>
                  <td>{r.z.toFixed(2)}</td>
                  <td>{r.reglas}</td>
                  <td><span className={`etiqueta ${r.estado}`}>{r.estado}</span></td>
                  <td>{r.lote_reactivo}</td>
                  <td>{r.observacion || ''}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-peligro btn-mini" onClick={() => borrar(r)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
