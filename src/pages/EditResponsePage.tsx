import { useEffect, useRef, useState } from 'react';
import { submissionsRepo } from '../storage/submissionsRepo.ts';
import { syncPending } from '../sync/syncEngine.ts';
import { requestBackgroundSync } from '../sync/triggers.ts';
import { coerceValues, qtyKey, validateValues, isVisible, type FieldErrors } from '../lib/validation.ts';
import { goBack, navigate } from '../lib/router.ts';
import { errorMessage, formatDateTime } from '../lib/format.ts';
import { FieldInput } from '../components/fields/FieldInput.tsx';
import { Button, EmptyState, ErrorBox, Notice, Spinner } from '../components/ui.tsx';
import type { FieldValue, FormValues, Submission } from '../types.ts';

/**
 * Edita una respuesta ya enviada (cualquier usuario puede). Se usa la definición de campos con que
 * se llenó (`fieldsSnapshot`), así sigue siendo editable aunque la plantilla cambie o se borre.
 * Al guardar vuelve a la cola y se reenvía al servidor como una nueva revisión.
 */
export function EditResponsePage({ submissionId }: { submissionId: string }) {
  const [sub, setSub] = useState<Submission | null | undefined>(undefined);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Valores guardados al abrir; null hasta cargarlos (sin cargar no se limpia nada). */
  const original = useRef<FormValues | null>(null);
  const saved = useRef(false);

  useEffect(() => {
    let cancelled = false;
    submissionsRepo
      .get(submissionId)
      .then((s) => {
        if (cancelled) return;
        setSub(s ?? null);
        if (s) {
          original.current = s.values;
          setValues(coerceValues(s.fieldsSnapshot, s.values));
        }
      })
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => {
      cancelled = true;
      // Salir sin guardar: borra las fotos/firmas nuevas que se tomaron durante la edición.
      const keep = original.current;
      if (keep && !saved.current) void submissionsRepo.discardUnusedMedia(submissionId, keep).catch(() => undefined);
    };
  }, [submissionId]);

  const setValue = (fieldId: string, v: FieldValue, key = fieldId) => {
    setValues((cur) => ({ ...cur, [key]: v }));
    setErrors((e) => {
      if (!e[fieldId]) return e;
      const { [fieldId]: _drop, ...rest } = e;
      return rest;
    });
  };

  const save = async () => {
    if (!sub) return;
    const errs = validateValues(sub.fieldsSnapshot, values);
    setErrors(errs);
    const firstId = sub.fieldsSnapshot.find((f) => errs[f.id])?.id;
    if (firstId) {
      const el = document.getElementById(`field-${firstId}`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el?.focus({ preventScroll: true });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await submissionsRepo.update(sub.id, values);
      saved.current = true;
      void requestBackgroundSync();
      if (navigator.onLine) void syncPending();
      goBack('/responses');
    } catch (e) {
      setError(`No se pudo guardar la edición: ${errorMessage(e)}`);
      setSaving(false);
    }
  };

  if (sub === undefined && !error) return <Spinner label="Abriendo respuesta…" />;
  if (!sub)
    return (
      <EmptyState
        title="Esta respuesta ya no existe"
        text={error ?? undefined}
        action={<Button onClick={() => navigate('/responses')}>Volver a respuestas</Button>}
      />
    );

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div>
        <h2 className="text-xl font-semibold">Editar respuesta</h2>
        <p className="text-sm text-slate-500">
          {sub.templateName} · creada {formatDateTime(sub.createdAt)}
          {sub.editedAt ? ` · última edición ${formatDateTime(sub.editedAt)}` : ''}
        </p>
      </div>

      {sub.status === 'synced' && <Notice>Ya se había enviado. Al guardar, la versión corregida se vuelve a enviar y reemplaza a la anterior.</Notice>}
      {Object.keys(errors).length > 0 && <ErrorBox>Revisa los campos marcados antes de guardar.</ErrorBox>}
      {error && <ErrorBox>{error}</ErrorBox>}

      {sub.fieldsSnapshot.filter((f) => isVisible(f, values)).map((f) => (
        <FieldInput
          key={f.id}
          field={f}
          value={values[f.id]}
          error={errors[f.id]}
          ownerId={sub.id}
          keepReplacedMedia
          onChange={(v) => setValue(f.id, v)}
          qty={values[qtyKey(f.id)]}
          onQtyChange={(v) => setValue(f.id, v, qtyKey(f.id))}
        />
      ))}

      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-slate-200 bg-white/95 px-4 py-3">
        <Button type="submit" variant="primary" className="flex-1" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
        <Button onClick={() => goBack('/responses')}>Cancelar</Button>
      </div>
    </form>
  );
}
