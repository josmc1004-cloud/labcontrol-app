'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useData } from '@/components/DataProvider';

export default function Pruebas() {
  const { data, refresh } = useData();
  const [nombre, setNombre] = useState('');
  const [unidad, setUnidad] = useState('');
  const [equipo, setEquipo] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setOk('');
    if (!nombre.trim() || !unidad.trim()) {
      setError('El nombre y la unidad son obligatorios.');
      return;
    }
    const { error: err } = await supabase.from('pruebas').insert({
      nombre: nombre.trim(),
      unidad: unidad.trim(),
      equipo: equipo.trim() || null,
    });
    if (err) {
      setError(err.code === '23505' ? 'Ya existe una prueba con ese nombre.' : err.message);
      return;
    }
    setNombre('');
    setUnidad('');
    setEquipo('');
    setOk('Prueba guardada.');
    await refresh();
  }

  async function borrar(p) {
    if (!confirm(`¿Eliminar «${p.nombre}»? También se eliminarán sus reactivos, materiales de control y resultados.`)) return;
    const { error: err } = await supabase.from('pruebas').delete().eq('id', p.id);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
  }

  return (
    <>
      <h1>Pruebas</h1>
      <p className="subtitulo">Los análisis que realiza tu laboratorio.</p>

      <form className="card" onSubmit={guardar}>
        <div className="fila">
          <label className="campo">
            Nombre de la prueba (ej. Glucosa)
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label className="campo">
            Unidad (ej. mg/dL)
            <input value={unidad} onChange={(e) => setUnidad(e.target.value)} />
          </label>
          <label className="campo">
            Equipo o método (opcional)
            <input value={equipo} onChange={(e) => setEquipo(e.target.value)} />
          </label>
        </div>
        <button className="btn btn-primario">Guardar prueba</button>
        {error && <div className="msg-error">{error}</div>}
        {ok && <div className="msg-ok">{ok}</div>}
      </form>

      <h2>Pruebas registradas</h2>
      {data.pruebas.length === 0 ? (
        <p className="gris">Todavía no hay pruebas.</p>
      ) : (
        <div className="tabla-wrap">
          <table>
            <thead>
              <tr><th>Prueba</th><th>Unidad</th><th>Equipo / método</th><th></th></tr>
            </thead>
            <tbody>
              {data.pruebas.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.unidad}</td>
                  <td>{p.equipo || ''}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-peligro btn-mini" onClick={() => borrar(p)}>Eliminar</button>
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
