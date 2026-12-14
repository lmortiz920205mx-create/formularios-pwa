import { useState } from 'react';
import { CEDULAS } from '../data/cedulasData.ts';
import { mismoTecnico, setTecnico, TECNICOS } from '../lib/tecnico.ts';
import { EN_LINEA, SHEETS_URL } from '../config.ts';
import { iniciarSesion } from '../api/sheetsApi.ts';
import { sessionRepo } from '../storage/sessionRepo.ts';
import { syncPending } from '../sync/syncEngine.ts';
import { errorMessage } from '../lib/format.ts';
import { Button } from './ui.tsx';
import { setRolSesion } from '../lib/admin.ts';
import { ADMINISTRADOR } from '../lib/sesion.ts';

/**
 * Pantalla "¿Quién usa este teléfono?": se muestra al abrir la app hasta que se elige el perfil.
 * Con el servidor en Google Sheets configurado, cada técnico entra con su contraseña (se necesita
 * internet la primera vez; después la sesión dura 30 días y funciona sin conexión).
 */
export function TecnicoSelect({ actual, onCancel, onDone }: { actual?: string | null; onCancel?: () => void; onDone?: () => void }) {
  const [otro, setOtro] = useState('');
  const [elegido, setElegido] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorridos = (t: string) => CEDULAS.filter((c) => mismoTecnico(t, c.tecnico)).length;

  const elegir = (nombre: string) => {
    if (EN_LINEA) {
      setElegido(nombre);
      setPassword('');
      setError(null);
      return;
    }
    setTecnico(nombre);
    onDone?.();
  };

  const entrar = async () => {
    if (!elegido || !password) return;
    setBusy(true);
    setError(null);
    try {
      const sesion = await iniciarSesion(SHEETS_URL, elegido, password);
      await sessionRepo.set(sesion);
      setRolSesion(sesion.rol);
      setTecnico(sesion.nombre);
      onDone?.();
      void syncPending({ manual: true }).catch(() => undefined); // sube lo que estaba esperando la sesión
    } catch (e) {
      setError(navigator.onLine ? errorMessage(e) : 'Sin internet: la primera vez necesitas conexión para entrar con tu contraseña.');
    } finally {
      setBusy(false);
    }
  };

  if (elegido)
    return (
      <form
        className="mx-auto max-w-md space-y-4 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          void entrar();
        }}
      >
        <div>
          <h2 className="text-xl font-semibold">{elegido}</h2>
          <p className="text-sm text-slate-500">Escribe tu contraseña. Si no la tienes, pídela al administrador.</p>
        </div>
        <div className="card space-y-2">
          <label htmlFor="tecnico-password" className="block font-medium">
            Contraseña
          </label>
          <input
            id="tecnico-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" variant="primary" disabled={busy || !password}>
              {busy ? 'Entrando…' : 'Entrar'}
            </Button>
            <Button variant="ghost" onClick={() => setElegido(null)} disabled={busy}>
              Volver
            </Button>
          </div>
        </div>
        <p className="text-xs text-slate-500">La sesión queda abierta 30 días en este teléfono y funciona sin internet. Para salir usa “Cerrar sesión” arriba.</p>
      </form>
    );

  return (
    <div className="mx-auto max-w-md space-y-4 py-4">
      <div>
        <h2 className="text-xl font-semibold">¿Quién usa este teléfono?</h2>
        <p className="text-sm text-slate-500">
          Verás solo tus cédulas de recorrido y tus respuestas.{EN_LINEA ? ' Entra con tu contraseña.' : ' Puedes cambiarlo después tocando tu nombre arriba.'}
        </p>
      </div>

      <div className="space-y-2">
        {TECNICOS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => elegir(t)}
            className={`card flex w-full items-center justify-between text-left ${actual && mismoTecnico(actual, t) ? 'ring-2 ring-blue-600' : ''}`}
          >
            <span className="font-semibold">{t}</span>
            <span className="text-sm text-slate-500">{recorridos(t) ? `${recorridos(t)} recorridos` : 'cédula en blanco'}</span>
          </button>
        ))}
      </div>

      {EN_LINEA && (
        <button type="button" onClick={() => elegir(ADMINISTRADOR)} className="card flex w-full items-center justify-between border-amber-300 bg-amber-50 text-left">
          <span className="font-semibold">🔑 {ADMINISTRADOR}</span>
          <span className="text-sm text-slate-500">ve todo</span>
        </button>
      )}

      {/* Sin servidor se puede escribir cualquier nombre; con servidor solo entran los usuarios dados de alta. */}
      {!EN_LINEA && (
        <form
          className="card space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (otro.trim()) elegir(otro.trim());
          }}
        >
          <label htmlFor="tecnico-otro" className="block font-medium">
            Otra técnica(o): escribe tu nombre
          </label>
          <input
            id="tecnico-otro"
            value={otro}
            onChange={(e) => setOtro(e.target.value)}
            maxLength={100}
            autoComplete="name"
            placeholder="Nombre como aparece en la programación"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <Button type="submit" variant="primary" disabled={!otro.trim()}>
            Continuar
          </Button>
          <p className="text-xs text-slate-500">Si aún no tienes recorridos cargados en la app, usa la “Cédula de recorrido (en blanco)”.</p>
        </form>
      )}

      {onCancel && (
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      )}
    </div>
  );
}
