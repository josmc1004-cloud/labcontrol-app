'use client';

import { useState } from 'react';
import { useData } from '@/components/DataProvider';
import LJChart from '@/components/LJChart';
import { hoy, semana, fmt, fmtNum } from '@/lib/dates';

function resumir(filas) {
  const n = filas.length;
  const valores = filas.map((f) => Number(f.valor));
  const media = valores.reduce((a, b) => a + b, 0) / n;
  let de = null;
  if (n > 1) {
    const ss = valores.reduce((a, b) => a + (b - media) ** 2, 0);
    de = Math.sqrt(ss / (n - 1));
  }
  const cv = de !== null && media !== 0 ? (de / media) * 100 : null;
  const reglas = new Set();
  for (const f of filas) {
    if (f.reglas) f.reglas.split(',').forEach((x) => reglas.add(x.trim()));
  }
  return { n, media, de, cv, reglas: [...reglas].sort().join(', ') || 'ninguna' };
}

function csvDe(filas) {
  const enc = [
    'Prueba', 'Nivel', 'Lote control', 'N', 'Media esperada', 'DE esperada',
    'Media obtenida', 'DE obtenida', 'CV obtenido %', 'Aceptados', 'Advertencias',
    'Rechazados', 'Reglas violadas',
  ];
  const lineas = [enc.join(',')];
  for (const f of filas) {
    lineas.push(
      [
        f.prueba, f.nivel, f.lote_control, f.n, f.mediaEsp, f.deEsp,
        f.mediaObt.toFixed(3), f.deObt === null ? '' : f.deObt.toFixed(3),
        f.cv === null ? '' : f.cv.toFixed(2), f.ok, f.adv, f.rech, f.reglas,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
  }
  return '﻿' + lineas.join('\n');
}

export default function Reporte() {
  const { data, ev } = useData();
  const [dia, setDia] = useState(hoy());
  const [ini, fin] = semana(dia || hoy());

  const controles = new Map(data.controles.map((c) => [c.id, c]));
  const pruebas = new Map(data.pruebas.map((p) => [p.id, p]));

  const sem = ev.filter((r) => r.fecha >= ini && r.fecha <= fin);

  const grupos = new Map();
  for (const r of sem) {
    if (!grupos.has(r.control_id)) grupos.set(r.control_id, []);
    grupos.get(r.control_id).push(r);
  }

  const resumen = [];
  const graficas = [];
  for (const [cid, filas] of grupos) {
    const orden = [...filas].sort((a, b) => (a.fecha === b.fecha ? a.id - b.id : a.fecha < b.fecha ? -1 : 1));
    const c = controles.get(cid);
    if (!c) continue;
    const p = pruebas.get(c.prueba_id);
    const s = resumir(orden);
    resumen.push({
      cid,
      prueba: p ? p.nombre : '',
      nivel: c.nivel,
      lote_control: c.lote_control,
      n: s.n,
      mediaEsp: Number(c.media),
      deEsp: Number(c.de),
      mediaObt: s.media,
      deObt: s.de,
      cv: s.cv,
      ok: orden.filter((f) => f.estado === 'ACEPTADO').length,
      adv: orden.filter((f) => f.estado === 'ADVERTENCIA').length,
      rech: orden.filter((f) => f.estado === 'RECHAZADO').length,
      reglas: s.reglas,
    });
    graficas.push({ cid, orden, c, p });
  }
  resumen.sort((a, b) => a.prueba.localeCompare(b.prueba) || a.nivel.localeCompare(b.nivel));
  graficas.sort((a, b) => (a.p?.nombre || '').localeCompare(b.p?.nombre || '') || a.c.nivel.localeCompare(b.c.nivel));

  const adv = sem.filter((r) => r.estado === 'ADVERTENCIA').length;
  const rech = sem.filter((r) => r.estado === 'RECHAZADO').length;

  function descargar() {
    const blob = new Blob([csvDe(resumen)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_semana_${ini}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <h1>Reporte semanal</h1>
      <p className="subtitulo">Semana del {fmt(ini)} al {fmt(fin)}</p>

      <div className="card no-imprimir">
        <label className="campo">
          Semana a reportar (elige cualquier día de esa semana)
          <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
        </label>
      </div>

      {sem.length === 0 ? (
        <div className="aviso">No hay resultados en esa semana.</div>
      ) : (
        <>
          <div className="metricas">
            <div className="metrica"><div className="valor">{sem.length}</div><div className="rotulo">Controles corridos</div></div>
            <div className="metrica"><div className="valor">{adv}</div><div className="rotulo">Advertencias</div></div>
            <div className="metrica"><div className="valor">{rech}</div><div className="rotulo">Rechazados</div></div>
          </div>

          <h2>Resumen por prueba y nivel</h2>
          <div className="tabla-wrap">
            <table>
              <thead>
                <tr>
                  <th>Prueba</th><th>Nivel</th><th>Lote</th><th>N</th><th>Media esp.</th><th>DE esp.</th>
                  <th>Media obt.</th><th>DE obt.</th><th>CV obt. %</th><th>Acept.</th><th>Adv.</th><th>Rech.</th><th>Reglas violadas</th>
                </tr>
              </thead>
              <tbody>
                {resumen.map((r) => (
                  <tr key={r.cid}>
                    <td>{r.prueba}</td>
                    <td>{r.nivel}</td>
                    <td>{r.lote_control}</td>
                    <td>{r.n}</td>
                    <td>{fmtNum(r.mediaEsp, 3)}</td>
                    <td>{fmtNum(r.deEsp, 3)}</td>
                    <td>{fmtNum(r.mediaObt, 3)}</td>
                    <td>{r.deObt === null ? '—' : fmtNum(r.deObt, 3)}</td>
                    <td>{r.cv === null ? '—' : fmtNum(r.cv, 2)}</td>
                    <td>{r.ok}</td>
                    <td>{r.adv}</td>
                    <td>{r.rech}</td>
                    <td>{r.reglas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="no-imprimir" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '14px 0' }}>
            <button className="btn btn-primario" onClick={descargar}>⬇️ Descargar resumen (CSV para Excel)</button>
            <button className="btn btn-sec" style={{ width: 'auto' }} onClick={() => window.print()}>🖨️ Imprimir o guardar PDF</button>
          </div>

          <h2>Gráficas de la semana</h2>
          {graficas.map(({ cid, orden, c, p }) => (
            <LJChart
              key={cid}
              filas={orden}
              media={Number(c.media)}
              de={Number(c.de)}
              unidad={p ? p.unidad : ''}
              titulo={`${p ? p.nombre : ''} · ${c.nivel} · lote ${c.lote_control}`}
            />
          ))}
        </>
      )}
    </>
  );
}
