import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui.tsx';
import { getGpsCoords } from '../../lib/geo.ts';

interface Props {
  common: Record<string, unknown>;
  className: string;
  maxLength?: number;
  value: string;
  onChange: (v: string) => void;
}

/** Campo de texto con GPS: se llena solo al abrirse (si está vacío) y tiene botón para repetir. */
export function GpsInput({ common, className, maxLength, value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const alive = useRef(true);

  const capture = async (auto: boolean) => {
    setBusy(true);
    setMsg(null);
    const r = await getGpsCoords();
    if (!alive.current) return;
    setBusy(false);
    if (r.ok) {
      // En automático nunca pisa lo que el usuario ya escribió mientras esperaba el GPS.
      if (!auto || !valueRef.current.trim()) onChange(r.coords);
      setMsg(`Ubicación capturada (precisión ≈ ${r.accuracy} m).`);
    } else if (!auto) {
      setMsg(r.message);
    } else {
      setMsg(r.message + ' Puedes tocar "Usar mi ubicación".');
    }
  };

  useEffect(() => {
    alive.current = true;
    if (!valueRef.current.trim()) void capture(true);
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-2">
      <input {...common} className={className} type="text" inputMode="decimal" maxLength={maxLength} value={value} onChange={(e) => onChange(e.target.value)} />
      <Button disabled={busy} onClick={() => void capture(false)}>
        {busy ? 'Buscando señal GPS…' : '📍 Usar mi ubicación (GPS)'}
      </Button>
      {msg && <p className="text-xs text-slate-600" role="status">{msg}</p>}
    </div>
  );
}
