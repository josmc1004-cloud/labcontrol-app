'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useData } from '@/components/DataProvider';
import { num, fmtNum } from '@/lib/dates';

const NIVELES = ['Normal', 'Patológico'];

export default function Controles() {
  const { data, refresh } = useData();
  const [pruebaId, setPruebaId] = useState('');
  const [nivel, setNivel] = useState(NIVELES[0]);
  const [lote, setLote] = useState('');
  const [media, setMedia] = useState('');
  const [de, setDe] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  if (data.pruebas.length === 0) {
    return (
      <>
        <h1>Materiales de control</h1>
        <div className="aviso">Primero registra una prueba en el menú <b>Pruebas</b>.</div>
      </>
    );
  }

  const pid = pruebaId ? Number(pruebaId) : data.pruebas[0].id;
  const pruebas = new Map(data.pruebas.map((p) => [p.id, p]));
  const lista = [...data.controles].sort((a, b) => {
    const na = pruebas.get(a.prueba_id)?.nombre || '';
    const nb = pruebas.get(b.prueba_id)?.nombre || '';
    return na.localeCompare(nb) || a.nivel.localeCompare(b.nivel);
  });

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setOk('');
    const m = num(media);
    const d = num(de);
    if (!lote.trim()) return setError('Escribe el lote del material de control.');
    if (m === null || d === null) return setError('Escribe la media y la DE como números.');
    if (d <= 0) return setError('La DE debe ser mayor que cero.');
    const { error: err } = await supabase.from('controles').insert({
      prueba_id: pid,
      nivel,
      lote_control: lote.trim(),
      media: m,
      de: d,
    });
    if (err) return setError(err.message);
    setLote('');
    setMedia('');
    setDe('');
    setOk('Material de control guardado.');
    await refresh();
  }

  async function borrar(c) {
    if (!confirm('¿Eliminar este material de control? También se eliminarán sus resultados.')) return;
    const { error: err } = await supabase.from('controles').delete().eq('id', c.id);
    if (err) return setError(err.message);
    await refresh();
  }

  return (
    <>
      <h1>Materiales de control</h1>
      <p className="subtitulo">
        Guarda la <b>media</b> y la <b>desviación estándar (DE)</b> de cada nivel de control: los valores
        del inserto del fabricante o los que calculó tu laboratorio. La DE siempre es positiva.
      </p>

      <form className="card" onSubmit={guardar}>
        <div className="fila">
          <label className="campo">
            Prueba
            <select value={pid} onChange={(e) => setPruebaId(e.target.value)}>
              {data.pruebas.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} ({p.unidad})</option>
              ))}
            </select>
          </label>
          <label className="campo">
            Nivel de control
            <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
              {NIVELES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            Lote del material de control
            <input value={lote} onChange={(e) => setLote(e.target.value)} />
          </label>
        </div>
        <div className="fila">
          <label className="campo">
            Media
            <input inputMode="decimal" placeholder="Ej. 95" value={media} onChange={(e) => setMedia(e.target.value)} />
          </label>
          <label className="campo">
            Desviación estándar (DE)
            <input inputMode="decimal" placeholder="Ej. 3" value={de} onChange={(e) => setDe(e.target.value)} />
          </label>
        </div>
        <button className="btn btn-primario">Guardar material de control</button>
        {error && <div className="msg-error">{error}</div>}
        {ok && <div className="msg-ok">{ok}</div>}
      </form>

      <h2>Materiales registrados</h2>
      {lista.length === 0 ? (
        <p className="gris">Todavía no hay materiales de control.</p>
      ) : (
        <div className="tabla-wrap">
          <table>
            <thead>
              <tr>
                <th>Prueba</th><th>Unidad</th><th>Nivel</th><th>Lote</th><th>Media</th><th>DE</th><th>CV %</th><th></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => {
                const p = pruebas.get(c.prueba_id);
                return (
                  <tr key={c.id}>
                    <td>{p ? p.nombre : ''}</td>
                    <td>{p ? p.unidad : ''}</td>
                    <td>{c.nivel}</td>
                    <td>{c.lote_control}</td>
                    <td>{fmtNum(c.media, 3)}</td>
                    <td>{fmtNum(c.de, 3)}</td>
                    <td>{fmtNum((Number(c.de) / Number(c.media)) * 100, 2)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-peligro btn-mini" onClick={() => borrar(c)}>Eliminar</button>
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
