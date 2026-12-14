import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { adminConfigured, LOCK_MS, lockRemaining, loginAdmin, logoutAdmin } from '../lib/admin.ts';
import { useIsAdmin } from '../hooks/useIsAdmin.ts';
import { Button } from './ui.tsx';
import { EN_LINEA } from '../config.ts';

/** En el encabezado: "Administrador" abre el PIN; con sesión activa muestra la etiqueta y "Salir". */
export function AdminButton() {
  const admin = useIsAdmin();
  const [open, setOpen] = useState(false);

  // Con la hoja de Google el administrador entra con su usuario y contraseña (pantalla de inicio).
  if (EN_LINEA) return admin ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Admin</span> : null;
  if (admin) {
    return (
      <div className="flex items-center gap-1">
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Admin</span>
        <button type="button" className="px-1 text-xs font-medium text-blue-700 underline" onClick={logoutAdmin}>
          Salir
        </button>
      </div>
    );
  }
  return (
    <>
      <button type="button" className="text-xs font-medium text-slate-500 underline" onClick={() => setOpen(true)}>
        Administrador
      </button>
      {/* Portal: el encabezado usa backdrop-blur, que encerraría al diálogo `fixed` dentro de él. */}
      {open && createPortal(<PinDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function PinDialog({ onClose }: { onClose: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const r = await loginAdmin(pin);
    setBusy(false);
    if (r.ok) return onClose();
    setPin('');
    if (r.reason === 'not-configured') setError('El PIN de administrador no está configurado en esta versión de la app.');
    else if (r.reason === 'locked') setError(`Demasiados intentos. Espera ${Math.ceil((lockRemaining() || LOCK_MS) / 1000)} segundos.`);
    else setError(`PIN incorrecto. Te quedan ${r.left} intento${r.left === 1 ? '' : 's'}.`);
    inputRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
        className="card w-full max-w-xs space-y-3"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <h2 id="admin-title" className="text-base font-semibold">Modo administrador</h2>
        <p className="text-sm text-slate-600">Permite crear, editar y eliminar formularios y borrar respuestas.</p>
        {!adminConfigured() ? (
          <p role="alert" className="text-sm text-red-700">El PIN de administrador no está configurado en esta versión de la app.</p>
        ) : (
          <div>
            <label htmlFor="admin-pin" className="mb-1 block text-sm font-medium">PIN</label>
            <input
              ref={inputRef}
              id="admin-pin"
              className={`input ${error ? 'input-error' : ''}`}
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
            {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
          </div>
        )}
        <div className="flex gap-2">
          {adminConfigured() && (
            <Button type="submit" variant="primary" className="flex-1" disabled={busy || pin.trim() === ''}>
              {busy ? 'Verificando…' : 'Entrar'}
            </Button>
          )}
          <Button onClick={onClose}>Cancelar</Button>
        </div>
      </form>
    </div>
  );
}
