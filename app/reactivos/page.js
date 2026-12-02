'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useData } from '@/components/DataProvider';
import { hoy, sumarDias, fmt, estadoLote } from '@/lib/dates';

export default function Reactivos() {
  const { data, refresh } = useData();
  const [pruebaId, setPruebaId] = useState('');
  const [nombre, setNombre] = useState('');
  const [lote, setLote] = useState('');
  const [recepcion, setRecepcion] = useState(hoy());
  const [caducidad, setCaducidad] = useState(sumarDias(hoy(), 365));
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  if (data.pruebas.length === 0) {
    return (
      <>
        <h1>Inventario de reactivos</h1>
        <div className="aviso">Primero registra una prueba en el menú <b>Pruebas</b>.</div>
      </>
    );
  }

  const pid = pruebaId ? Number(pruebaId) : data.pruebas[0].id;
  const nombres = new Map(data.pruebas.map((p) => [p.id, p.nombre]));
  const lista = [...data.reactivos].sort((a, b) => (a.fecha_caducidad < b.fecha_caducidad ? -1 : 1));

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setOk('');
    if (!nombre.trim() || !lote.trim()) {
      setError('El nombre y el lote son obligatorios.');
      return;
    }
    if (!caducidad || !recepcion) {
      setError('Indica las fechas de recepción y caducidad.');
      return;
    }
    if (caducidad < recepcion) {
      setError('La fecha de caducidad no puede ser anterior a la recepción.');
      return;
    }
    const { error: err } = await supabase.from('reactivos').insert({
      prueba_id: pid,
      nombre: nombre.trim(),
      lote: lote.trim(),
      fecha_recepcion: recepcion,
      fecha_caducidad: caducidad,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setNombre('');
    setLote('');
    setOk('Reactivo guardado.');
    await refresh();
  }

  async function borrar(r) {
    if (!confirm(`¿Eliminar el reactivo «${r.nombre}» lote ${r.lote}?`)) return;
    const { error: err } = await supabase.from('reactivos').delete().eq('id', r.id);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
  }

  return (
    <>
      <h1>Inventario de reactivos</h1>
      <p className="subtitulo">Lotes de reactivos y su fecha de caducidad.</p>

      <form className="card" onSubmit={guardar}>
        <div className="fila">
          <label className="campo">
            Prueba en la que se usa
            <select value={pid} onChange={(e) => setPruebaId(e.target.value)}>
              {data.pruebas.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            Nombre del reactivo
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label className="campo">
            Número de lote
            <input value={lote} onChange={(e) => setLote(e.target.value)} />
          </label>
        </div>
        <div className="fila">
          <label className="campo">
            Fecha de recepción
            <input type="date" value={recepcion} onChange={(e) => setRecepcion(e.target.value)} />
          </label>
          <label className="campo">
            Fecha de caducidad
            <input type="date" value={caducidad} onChange={(e) => setCaducidad(e.target.value)} />
          </label>
        </div>
        <button className="btn btn-primario">Guardar reactivo</button>
        {error && <div className="msg-error">{error}</div>}
        {ok && <div className="msg-ok">{ok}</div>}
      </form>

      <h2>Reactivos registrados</h2>
      {lista.length === 0 ? (
        <p className="gris">Todavía no hay reactivos.</p>
      ) : (
        <div className="tabla-wrap">
          <table>
            <thead>
              <tr>
                <th>Prueba</th><th>Reactivo</th><th>Lote</th><th>Recepción</th><th>Caducidad</th><th>Estado</th><th></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((r) => {
                const est = estadoLote(r.fecha_caducidad);
                return (
                  <tr key={r.id}>
                    <td>{nombres.get(r.prueba_id)}</td>
                    <td>{r.nombre}</td>
                    <td>{r.lote}</td>
                    <td>{fmt(r.fecha_recepcion)}</td>
                    <td>{fmt(r.fecha_caducidad)}</td>
                    <td><span className={`etiqueta ${est.clase}`}>{est.texto}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-peligro btn-mini" onClick={() => borrar(r)}>Eliminar</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
