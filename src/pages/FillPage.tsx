import { useCallback, useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../storage/db.ts';
import { draftsRepo } from '../storage/draftsRepo.ts';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { syncPending } from '../sync/syncEngine.ts';
import { requestBackgroundSync } from '../sync/triggers.ts';
import { coerceValues, defaultValues, qtyKey, validateValues, isVisible, type FieldErrors } from '../lib/validation.ts';
import { goBack, navigate } from '../lib/router.ts';
import { errorMessage, formatTime } from '../lib/format.ts';
import { FieldInput } from '../components/fields/FieldInput.tsx';
import { Button, EmptyState, ErrorBox, Notice, Spinner } from '../components/ui.tsx';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { CEDULA_BLANCO_ID, cedulaFor, isCedulaTemplate } from '../data/cedulas.ts';
import { getTecnico } from '../lib/tecnico.ts';
import { CedulaResumen } from '../components/CedulaResumen.tsx';
import { CedulaAutorizacion } from '../components/CedulaAutorizacion.tsx';
import type { FieldValue, FormField, FormValues } from '../types.ts';

/** Valores predeterminados; en la cédula en blanco también el nombre de la técnica(o) de este teléfono. */
function prefill(templateId: string, fields: FormField[]): FormValues {
  const base = defaultValues(fields);
  const tecnico = getTecnico();
  return templateId === CEDULA_BLANCO_ID && tecnico ? { ...base, tecnico_nombre: tecnico } : base;
}

export function FillPage({ templateId }: { templateId: string }) {
  const formDefaults = (fields: FormField[]) => prefill(templateId, fields);
  // undefined = cargando, null = no existe
  const template = useLiveQuery(() => db.templates.get(templateId).then((t) => t ?? null), [templateId]);
  const online = useOnlineStatus();

  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [ready, setReady] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const valuesRef = useRef<FormValues>({});
  const dirty = useRef(false);
  const submitted = useRef(false);

  // Carga del borrador guardado (si se cerró o recargó la pestaña, se retoma donde se quedó).
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    draftsRepo
      .get(templateId)
      .then((d) => {
        if (cancelled) return;
        valuesRef.current = d?.values ?? {};
        setValues(valuesRef.current);
        setSavedAt(d?.updatedAt ?? null);
      })
      .catch((e) => !cancelled && setError(`No se pudo leer el borrador: ${errorMessage(e)}`))
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  // Si la plantilla cambió de tipo un campo (p. ej. opción única → múltiple), adapta lo ya capturado en el borrador.
  // Los campos que aún no se han tocado toman su valor predeterminado (datos ya conocidos, p. ej. de la programación).
  useEffect(() => {
    if (!template || !ready) return;
    // Solo se guarda borrador si cambió algo capturado; los valores predeterminados por sí solos no crean
    // un borrador (si no, al abrir o descartar un formulario prellenado volvería a aparecer como "Borrador").
    const captured = coerceValues(template.fields, valuesRef.current);
    const changedCaptured = JSON.stringify(captured) !== JSON.stringify(valuesRef.current);
    const merged = { ...formDefaults(template.fields), ...captured };
    if (changedCaptured || JSON.stringify(merged) !== JSON.stringify(valuesRef.current)) {
      valuesRef.current = merged;
      if (changedCaptured) dirty.current = true;
      setValues(merged);
    }
  }, [template, ready]);

  const flush = useCallback(async () => {
    if (!dirty.current || submitted.current) return;
    dirty.current = false;
    try {
      await draftsRepo.save(templateId, valuesRef.current);
      setSavedAt(Date.now());
    } catch (e) {
      dirty.current = true;
      setError(`No se pudo guardar el borrador: ${errorMessage(e)}`);
    }
  }, [templateId]);

  // Autoguardado con debounce + guardado inmediato al ocultar/cerrar la pestaña o salir de la pantalla.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => void flush(), 500);
    return () => clearTimeout(t);
  }, [values, flush]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    const onPageHide = () => void flush();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
      void flush();
    };
  }, [flush]);

  /** `key` es donde se guarda el valor; `fieldId` el campo cuyo error se limpia (difieren en las cantidades por opción). */
  const setValue = (fieldId: string, v: FieldValue, key = fieldId) => {
    valuesRef.current = { ...valuesRef.current, [key]: v };
    dirty.current = true;
    setValues(valuesRef.current);
    setErrors((e) => {
      if (!e[fieldId]) return e;
      const { [fieldId]: _drop, ...rest } = e;
      return rest;
    });
  };

  const submit = async () => {
    if (!template) return;
    const errs = validateValues(template.fields, valuesRef.current);
    setErrors(errs);
    const firstId = template.fields.find((f) => errs[f.id])?.id;
    if (firstId) {
      const el = document.getElementById(`field-${firstId}`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el?.focus({ preventScroll: true });
      return;
    }

    setSubmitting(true);
    setError(null);
    dirty.current = false;
    submitted.current = true; // evita que el autoguardado reviva el borrador
    try {
      // Tiempo límite: si IndexedDB se bloquea (p. ej. otra pestaña con una versión vieja abierta)
      // se avisa en vez de quedarse en "Guardando…" para siempre.
      const saved = await Promise.race([
        submissionsRepo.create(template, valuesRef.current, getTecnico()), // cola local, sin red
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Tiempo agotado al guardar. Cierra otras pestañas o ventanas de la app y vuelve a intentar.')), 15_000),
        ),
      ]);
      setSavedId(saved.id);
      setDone(true);
      void requestBackgroundSync(); // por si se cierra la app antes de tener red
      if (navigator.onLine) void syncPending(); // con red: sube enseguida, sin bloquear la UI
    } catch (e) {
      submitted.current = false;
      dirty.current = true;
      setError(`No se pudo guardar la respuesta (tu borrador sigue intacto): ${errorMessage(e)}`);
    } finally {
      setSubmitting(false);
    }
  };

  const discardDraft = async () => {
    if (!confirm('¿Descartar el borrador y empezar de nuevo?')) return;
    dirty.current = false;
    await draftsRepo.remove(templateId);
    await db.media.where('ownerId').equals(templateId).delete();
    valuesRef.current = template ? formDefaults(template.fields) : {};
    setValues(valuesRef.current);
    setErrors({});
    setSavedAt(null);
  };

  if (template === undefined || !ready) return <Spinner label="Abriendo formulario…" />;
  if (template === null)
    return <EmptyState title="Este formulario ya no existe" action={<Button onClick={() => goBack('/')}>Volver</Button>} />;

  if (done) {
    return (
      <div className="space-y-4">
        <Notice>
          <p className="font-semibold">Respuesta guardada en este dispositivo.</p>
          <p>
            {online
              ? 'Se está enviando al servidor; puedes seguir trabajando.'
              : 'Sin conexión: quedó en la cola y se enviará sola cuando vuelva internet.'}
          </p>
        </Notice>
        <div className="flex flex-wrap gap-2">
          {savedId && (
            <Button variant="primary" onClick={() => navigate(isCedulaTemplate(templateId) ? `/cedula/${savedId}` : `/imprimir/${savedId}`)}>
              {isCedulaTemplate(templateId) ? 'Ver cédula / PDF' : 'Ver PDF'}
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => {
              submitted.current = false;
              valuesRef.current = template ? formDefaults(template.fields) : {};
              setValues(valuesRef.current);
              setSavedAt(null);
              setDone(false);
            }}
          >
            Llenar otro
          </Button>
          <Button onClick={() => navigate('/responses')}>Ver respuestas</Button>
          <Button variant="ghost" onClick={() => goBack('/')}>Inicio</Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div>
        <h2 className="text-xl font-semibold">{template.name}</h2>
        {template.description && <p className="text-sm text-slate-500">{template.description}</p>}
        <p className="mt-1 text-xs text-slate-400" aria-live="polite">
          {savedAt ? `Borrador guardado a las ${formatTime(savedAt)}` : 'Los cambios se guardan solos en este dispositivo.'}
        </p>
      </div>

      {cedulaFor(templateId) && <CedulaResumen c={cedulaFor(templateId)!} />}
      {isCedulaTemplate(templateId) && <CedulaAutorizacion template={template} values={values} />}

      {Object.keys(errors).length > 0 && <ErrorBox>Revisa los campos marcados antes de enviar.</ErrorBox>}
      {error && <ErrorBox>{error}</ErrorBox>}

      {template.fields.filter((f) => isVisible(f, values)).map((f) => (
        <FieldInput
          key={f.id}
          field={f}
          value={values[f.id]}
          error={errors[f.id]}
          ownerId={templateId}
          onChange={(v) => setValue(f.id, v)}
          qty={values[qtyKey(f.id)]}
          onQtyChange={(v) => setValue(f.id, v, qtyKey(f.id))}
        />
      ))}

      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-slate-200 bg-white/95 px-4 py-3">
        <Button type="submit" variant="primary" className="flex-1" disabled={submitting}>
          {submitting ? 'Guardando…' : online ? 'Enviar' : 'Guardar para enviar después'}
        </Button>
        <Button onClick={() => void discardDraft()}>Descartar</Button>
        <Button variant="ghost" onClick={() => goBack('/')}>Salir</Button>
      </div>
    </form>
  );
}
