'use client';

import { useState } from 'react';
import { useData } from '@/components/DataProvider';

// Hook: guarda qué prueba y qué material de control están elegidos.
export function useSeleccion() {
  const { data } = useData();
  const [pid, setPid] = useState(null);
  const [cid, setCid] = useState(null);

  const prueba = data.pruebas.find((p) => p.id === pid) || data.pruebas[0] || null;
  const controles = prueba
    ? data.controles.filter((c) => c.prueba_id === prueba.id)
    : [];
  const control = controles.find((c) => c.id === cid) || controles[0] || null;

  return { prueba, controles, control, setPid, setCid };
}

// Dos listas desplegables: prueba y material de control.
export function SelectorControl({ sel }) {
  const { data } = useData();

  if (data.pruebas.length === 0) {
    return <div className="aviso">Primero registra una prueba en el menú <b>Pruebas</b>.</div>;
  }

  return (
    <div className="fila">
      <label className="campo">
        Prueba
        <select
          value={sel.prueba ? sel.prueba.id : ''}
          onChange={(e) => {
            sel.setPid(Number(e.target.value));
            sel.setCid(null);
          }}
        >
          {data.pruebas.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
      </label>
      <label className="campo">
        Material de control
        <select
          value={sel.control ? sel.control.id : ''}
          onChange={(e) => sel.setCid(Number(e.target.value))}
        >
          {sel.controles.length === 0 && <option value="">(sin materiales)</option>}
          {sel.controles.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nivel} · lote {c.lote_control} · media {Number(c.media)} ± DE {Number(c.de)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
