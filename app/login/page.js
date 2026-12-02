'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

function traducir(msg) {
  if (!msg) return 'Ocurrió un error. Intenta de nuevo.';
  if (msg.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (msg.includes('already registered')) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
  if (msg.includes('at least 6')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (msg.includes('Email not confirmed')) return 'Debes confirmar tu correo antes de entrar. Revisa tu bandeja.';
  if (msg.toLowerCase().includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.';
  return msg;
}

export default function Login() {
  const [modo, setModo] = useState('entrar');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setOcupado(true);
    if (modo === 'entrar') {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: correo.trim(),
        password: clave,
      });
      if (err) setError(traducir(err.message));
    } else {
      const { data, error: err } = await supabase.auth.signUp({
        email: correo.trim(),
        password: clave,
      });
      if (err) setError(traducir(err.message));
      else if (!data.session)
        setMensaje('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.');
    }
    setOcupado(false);
  }

  return (
    <div className="login">
      <div className="login-caja">
        <h1>🧪 LabControl</h1>
        <p className="subtitulo">Control de calidad para laboratorio clínico</p>
        <form className="card" onSubmit={enviar}>
          <h3 style={{ marginTop: 0 }}>
            {modo === 'entrar' ? 'Iniciar sesión' : 'Crear cuenta'}
          </h3>
          <label className="campo" style={{ marginBottom: 12 }}>
            Correo electrónico
            <input
              type="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </label>
          <label className="campo" style={{ marginBottom: 14 }}>
            Contraseña
            <input
              type="password"
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={clave}
              onChange={(e) => setClave(e.target.value)}
            />
          </label>
          {error && <div className="msg-error">{error}</div>}
          {mensaje && <div className="msg-ok">{mensaje}</div>}
          <button className="btn btn-primario" style={{ width: '100%' }} disabled={ocupado}>
            {ocupado ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
          </button>
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <button
              type="button"
              className="enlace"
              onClick={() => {
                setModo(modo === 'entrar' ? 'crear' : 'entrar');
                setError('');
                setMensaje('');
              }}
            >
              {modo === 'entrar'
                ? '¿Primera vez? Crea tu cuenta'
                : '¿Ya tienes cuenta? Inicia sesión'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
