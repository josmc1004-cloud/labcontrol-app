'use client';

import { useState } from 'react';
import { fmtCorto, fmt } from '@/lib/dates';

const COLOR = { ACEPTADO: '#16a34a', ADVERTENCIA: '#f59e0b', RECHAZADO: '#dc2626' };

const ESTILO_LINEA = {
  0: { color: '#16a34a', dash: '', ancho: 2 },
  1: { color: '#94a3b8', dash: '2 4', ancho: 1.2 },
  2: { color: '#f59e0b', dash: '6 4', ancho: 1.5 },
  3: { color: '#dc2626', dash: '6 4', ancho: 1.5 },
};

function redondear(v) {
  return Number(v.toPrecision(4));
}

// Gráfica de Levey-Jennings dibujada con SVG (sin librerías externas).
export default function LJChart({ filas, media, de, unidad, titulo }) {
  const [elegido, setElegido] = useState(null);

  const W = 900;
  const H = 420;
  const L = 64;
  const R = 74;
  const T = 24;
  const B = 46;
  const n = filas.length;
  if (n === 0) return null;

  const valores = filas.map((f) => Number(f.valor));
  const ymin = Math.min(media - 3.5 * de, Math.min(...valores) - 0.3 * de);
  const ymax = Math.max(media + 3.5 * de, Math.max(...valores) + 0.3 * de);
  const x = (i) => (n === 1 ? (L + (W - R)) / 2 : L + (i * (W - R - L)) / (n - 1));
  const y = (v) => T + ((ymax - v) * (H - T - B)) / (ymax - ymin);
  const paso = Math.max(1, Math.ceil(n / 12));

  const idx = elegido !== null && elegido < n ? elegido : null;
  const f = idx !== null ? filas[idx] : null;

  const puntos = filas.map((fila, i) => `${x(i)},${y(Number(fila.valor))}`).join(' ');

  return (
    <div className="grafica">
      <div className="grafica-titulo">{titulo}</div>
      <div className="grafica-scroll">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', minWidth: 640, display: 'block' }}
          role="img"
          aria-label={`Gráfica de Levey-Jennings: ${titulo}`}
        >
          {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
            const e = ESTILO_LINEA[Math.abs(k)];
            const yy = y(media + k * de);
            return (
              <g key={k}>
                <line
                  x1={L}
                  x2={W - R}
                  y1={yy}
                  y2={yy}
                  stroke={e.color}
                  strokeWidth={e.ancho}
                  strokeDasharray={e.dash}
                />
                <text x={W - R + 8} y={yy + 4} fontSize="13" fill={e.color}>
                  {k === 0 ? 'Media' : `${k > 0 ? '+' : ''}${k} DE`}
                </text>
                <text x={L - 8} y={yy + 4} fontSize="12" fill="currentColor" textAnchor="end" opacity="0.7">
                  {redondear(media + k * de)}
                </text>
              </g>
            );
          })}

          {n > 1 && (
            <polyline points={puntos} fill="none" stroke="#64748b" strokeWidth="1.5" />
          )}

          {filas.map((fila, i) => (
            <g key={fila.id}>
              <circle
                cx={x(i)}
                cy={y(Number(fila.valor))}
                r={idx === i ? 9 : 7}
                fill={COLOR[fila.estado]}
                stroke="#fff"
                strokeWidth="1.5"
              />
              <circle
                cx={x(i)}
                cy={y(Number(fila.valor))}
                r="16"
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onClick={() => setElegido(i)}
                onMouseEnter={() => setElegido(i)}
              />
              {i % paso === 0 && (
                <text x={x(i)} y={H - 18} fontSize="12" fill="currentColor" textAnchor="middle" opacity="0.8">
                  {fmtCorto(fila.fecha)}
                </text>
              )}
            </g>
          ))}

          <text x={(L + W - R) / 2} y={H - 2} fontSize="12" fill="currentColor" textAnchor="middle" opacity="0.6">
            Fecha (día/mes)
          </text>
          <text x="14" y={T + 4} fontSize="12" fill="currentColor" opacity="0.6">
            {unidad}
          </text>
        </svg>
      </div>

      <div className="grafica-detalle">
        {f ? (
          <>
            <b>{fmt(f.fecha)}</b> · Valor <b>{Number(f.valor)}</b> {unidad} · Z ={' '}
            <b>{f.z.toFixed(2)}</b> ·{' '}
            <span className={`etiqueta ${f.estado}`}>{f.estado}</span>
            {f.reglas ? <> · Reglas: {f.reglas}</> : null}
          </>
        ) : (
          <span className="gris">Toca un punto para ver su detalle.</span>
        )}
      </div>

      <div className="leyenda">
        <span><i style={{ background: COLOR.ACEPTADO }} /> Aceptado</span>
        <span><i style={{ background: COLOR.ADVERTENCIA }} /> Advertencia (1-2s)</span>
        <span><i style={{ background: COLOR.RECHAZADO }} /> Rechazado</span>
      </div>
    </div>
  );
}
