import { useEffect, useState } from 'react';
import { templatesRepo } from '../storage/templatesRepo.ts';
import { uid } from '../lib/id.ts';
import { goBack, navigate } from '../lib/router.ts';
import { errorMessage } from '../lib/format.ts';
import { hasTemplateErrors, quantityChoices, validateTemplate, type TemplateErrors } from '../lib/validation.ts';
import { Button, EmptyState, ErrorBox, Spinner } from '../components/ui.tsx';
import type { FieldType, FormField, TextFormat } from '../types.ts';

type BuilderField = FormField & { optionsText?: string; unitsText?: string };

/** Medidas sugeridas al agregar un campo de cantidad; se pueden editar. */
const DEFAULT_UNITS = 'Piezas\nkg\ng\nLitros\nml';

const TYPE_LABELS: Record<FieldType, string> = {
  text: 'Texto corto',
  textarea: 'Párrafo',
  number: 'Número',
  quantity: 'Cantidad y medida',
  select: 'Selección única',
  checkbox: 'Casillas (múltiple)',
  date: 'Fecha',
  time: 'Hora',
  signature: 'Firma',
  photo: 'Foto',
  section: 'Sección (título)',
};

const newField = (type: FieldType): BuilderField => ({
  id: uid(),
  type,
  label: '',
  required: false,
  ...(type === 'select' || type === 'checkbox' ? { optionsText: '' } : {}),
  ...(type === 'quantity' ? { unitsText: DEFAULT_UNITS, min: 0 } : {}),
});

const num = (v: string) => (v === '' ? undefined : Number(v));

/** Medidas, mínimo, máximo e incremento: para "Cantidad y medida" y para casillas con cantidad por opción. */
function QuantityConfig({ f, update, unitsHelp }: { f: BuilderField; update: (id: string, patch: Partial<BuilderField>) => void; unitsHelp: string }) {
  const choices = quantityChoices(f);
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={`units-${f.id}`} className="mb-1 block text-sm font-medium">Medidas (una por línea)</label>
        <textarea id={`units-${f.id}`} rows={4} className="input" value={f.unitsText ?? ''} onChange={(e) => update(f.id, { unitsText: e.target.value })} />
        <p className="mt-1 text-xs text-slate-500">{unitsHelp}</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor={`qmin-${f.id}`} className="mb-1 block text-sm font-medium">Mínimo</label>
          <input id={`qmin-${f.id}`} type="number" step="any" className="input" value={f.min ?? ''} onChange={(e) => update(f.id, { min: num(e.target.value) })} />
        </div>
        <div>
          <label htmlFor={`qmax-${f.id}`} className="mb-1 block text-sm font-medium">Máximo</label>
          <input id={`qmax-${f.id}`} type="number" step="any" className="input" value={f.max ?? ''} onChange={(e) => update(f.id, { max: num(e.target.value) })} />
        </div>
        <div>
          <label htmlFor={`qstep-${f.id}`} className="mb-1 block text-sm font-medium">Incremento</label>
          <input id={`qstep-${f.id}`} type="number" min={0} step="any" placeholder="1" className="input" value={f.step ?? ''} onChange={(e) => update(f.id, { step: num(e.target.value) })} />
        </div>
      </div>
      <p className="text-xs text-slate-500">
        {choices
          ? `Se elegirá de una lista: ${choices.length <= 6 ? choices.join(', ') : `${choices.slice(0, 3).join(', ')} … ${choices[choices.length - 1]}`}.`
          : 'Sin mínimo y máximo (o con más de 100 valores) se captura con botones − / +.'}
      </p>
    </div>
  );
}

/** Selección única: qué opción despliega la cantidad (por defecto "Sí" o la primera). */
function TriggerOption({ f, update }: { f: BuilderField; update: (id: string, patch: Partial<BuilderField>) => void }) {
  const opts = (f.optionsText ?? '').split('\n').map((o) => o.trim()).filter(Boolean);
  const current = f.quantityOptions?.[0] && opts.includes(f.quantityOptions[0]) ? f.quantityOptions[0] : opts.includes('Sí') ? 'Sí' : opts[0] ?? '';
  return (
    <div>
      <label htmlFor={`trig-${f.id}`} className="mb-1 block text-sm font-medium">Opción que pide la cantidad</label>
      <select id={`trig-${f.id}`} className="input" value={current} onChange={(e) => update(f.id, { quantityOptions: [e.target.value] })}>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

export function BuilderPage({ templateId }: { templateId?: string }) {
  const [loading, setLoading] = useState(Boolean(templateId));
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<BuilderField[]>([]);
  const [errors, setErrors] = useState<TemplateErrors>({ fields: {} });
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!templateId) return;
    let cancelled = false;
    templatesRepo
      .get(templateId)
      .then((t) => {
        if (cancelled) return;
        if (!t) return setNotFound(true);
        setName(t.name);
        setDescription(t.description ?? '');
        setFields(t.fields.map((f) => ({ ...f, optionsText: f.options?.join('\n'), unitsText: f.units?.join('\n') })));
      })
      .catch((e) => !cancelled && setSaveError(errorMessage(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  const update = (id: string, patch: Partial<BuilderField>) =>
    setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const move = (i: number, dir: -1 | 1) =>
    setFields((fs) => {
      const j = i + dir;
      if (j < 0 || j >= fs.length) return fs;
      const copy = [...fs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const save = async () => {
    // Convierte el texto de opciones (una por línea) a arreglo y limpia atributos que no aplican al tipo.
    const clean: FormField[] = fields.map(({ optionsText, unitsText, ...f }) => {
      const out: FormField = { ...f, label: f.label.trim(), required: f.type === 'section' ? false : f.required };
      if (f.type === 'select' || f.type === 'checkbox') {
        out.options = (optionsText ?? '').split('\n').map((o) => o.trim()).filter(Boolean);
      } else delete out.options;
      if (f.type !== 'select' || !out.display) delete out.display;
      if (f.type !== 'text') delete out.format;
      if (f.type !== 'text' && f.type !== 'textarea') delete out.maxLength;
      const optQty = (f.type === 'checkbox' || f.type === 'select') && Boolean(f.optionQuantity);
      const withQty = f.type === 'quantity' || optQty;
      if (!optQty) delete out.optionQuantity;
      // Casillas: todas las opciones piden cantidad. Selección única: solo la elegida (p. ej. "Sí").
      if (!optQty || f.type === 'checkbox') delete out.quantityOptions;
      else if (!out.quantityOptions?.length || !out.options?.includes(out.quantityOptions[0])) out.quantityOptions = out.options?.includes('Sí') ? ['Sí'] : out.options?.slice(0, 1);
      if (withQty) {
        out.units = (unitsText ?? '').split('\n').map((u) => u.trim()).filter(Boolean);
      } else {
        delete out.units;
        delete out.step;
      }
      if (f.type !== 'number' && !withQty) {
        delete out.min;
        delete out.max;
      }
      return out;
    });

    const errs = validateTemplate(name, clean);
    setErrors(errs);
    if (hasTemplateErrors(errs)) return;

    setSaving(true);
    setSaveError(null);
    try {
      await templatesRepo.save({ id: templateId, name, description, fields: clean });
      goBack('/');
    } catch (e) {
      setSaveError(errorMessage(e));
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Cargando plantilla…" />;
  if (notFound) return <EmptyState title="Plantilla no encontrada" action={<Button onClick={() => navigate('/')}>Volver</Button>} />;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{templateId ? 'Editar plantilla' : 'Nueva plantilla'}</h2>

      <div className="card space-y-3">
        <div>
          <label htmlFor="tpl-name" className="mb-1 block text-sm font-medium">Nombre</label>
          <input id="tpl-name" className={`input ${errors.name ? 'input-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name && <p role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="tpl-desc" className="mb-1 block text-sm font-medium">Descripción (opcional)</label>
          <input id="tpl-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </div>

      {fields.length === 0 && <EmptyState title="Sin campos" text="Agrega campos con los botones de abajo." />}
      {errors.general && <ErrorBox>{errors.general}</ErrorBox>}

      <ul className="space-y-3">
        {fields.map((f, i) => (
          <li key={f.id} className="card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{TYPE_LABELS[f.type]}</span>
              <div className="flex gap-1">
                <Button aria-label="Subir campo" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
                <Button aria-label="Bajar campo" disabled={i === fields.length - 1} onClick={() => move(i, 1)}>↓</Button>
                <Button variant="ghost" onClick={() => setFields((fs) => fs.filter((x) => x.id !== f.id))}>Quitar</Button>
              </div>
            </div>

            <div>
              <label htmlFor={`lbl-${f.id}`} className="mb-1 block text-sm font-medium">Etiqueta</label>
              <input id={`lbl-${f.id}`} className={`input ${errors.fields[f.id] ? 'input-error' : ''}`} value={f.label} onChange={(e) => update(f.id, { label: e.target.value })} />
              {errors.fields[f.id] && <p role="alert" className="mt-1 text-sm text-red-700">{errors.fields[f.id]}</p>}
            </div>

            {(f.type === 'select' || f.type === 'checkbox') && (
              <div>
                <label htmlFor={`opt-${f.id}`} className="mb-1 block text-sm font-medium">Opciones (una por línea)</label>
                <textarea id={`opt-${f.id}`} rows={4} className="input" value={f.optionsText ?? ''} onChange={(e) => update(f.id, { optionsText: e.target.value })} />
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={Boolean(f.optionQuantity)}
                    onChange={(e) =>
                      update(
                        f.id,
                        e.target.checked
                          ? { optionQuantity: true, min: f.min ?? 1, max: f.max ?? 10, unitsText: f.unitsText ?? DEFAULT_UNITS }
                          : { optionQuantity: undefined },
                      )
                    }
                  />
                  {f.type === 'checkbox' ? 'Pedir cantidad y medida de cada opción marcada' : 'Pedir cantidad y medida al elegir una opción'}
                </label>
                {f.optionQuantity && (
                  <div className="mt-3 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    {f.type === 'select' && <TriggerOption f={f} update={update} />}
                    <QuantityConfig
                      f={f}
                      update={update}
                      unitsHelp="Se elige una de estas medidas (p. ej. 3x3 m, 4x4 m). Déjalo vacío para pedir solo la cantidad."
                    />
                  </div>
                )}
                {f.type === 'select' && (
                  <label className="mt-2 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={f.display === 'dropdown'}
                      onChange={(e) => update(f.id, { display: e.target.checked ? 'dropdown' : undefined })}
                    />
                    Mostrar como lista desplegable
                  </label>
                )}
              </div>
            )}

            {f.type === 'text' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`fmt-${f.id}`} className="mb-1 block text-sm font-medium">Formato</label>
                  <select id={`fmt-${f.id}`} className="input" value={f.format ?? 'none'} onChange={(e) => update(f.id, { format: e.target.value as TextFormat })}>
                    <option value="none">Libre</option>
                    <option value="email">Correo</option>
                    <option value="phone">Teléfono</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`max-${f.id}`} className="mb-1 block text-sm font-medium">Máx. caracteres</label>
                  <input id={`max-${f.id}`} type="number" min={1} className="input" value={f.maxLength ?? ''} onChange={(e) => update(f.id, { maxLength: num(e.target.value) })} />
                </div>
              </div>
            )}

            {f.type === 'textarea' && (
              <div>
                <label htmlFor={`max-${f.id}`} className="mb-1 block text-sm font-medium">Máx. caracteres</label>
                <input id={`max-${f.id}`} type="number" min={1} className="input" value={f.maxLength ?? ''} onChange={(e) => update(f.id, { maxLength: num(e.target.value) })} />
              </div>
            )}

            {f.type === 'number' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`min-${f.id}`} className="mb-1 block text-sm font-medium">Mínimo</label>
                  <input id={`min-${f.id}`} type="number" className="input" value={f.min ?? ''} onChange={(e) => update(f.id, { min: num(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor={`maxn-${f.id}`} className="mb-1 block text-sm font-medium">Máximo</label>
                  <input id={`maxn-${f.id}`} type="number" className="input" value={f.max ?? ''} onChange={(e) => update(f.id, { max: num(e.target.value) })} />
                </div>
              </div>
            )}

            {f.type === 'quantity' && (
              <QuantityConfig
                f={f}
                update={update}
                unitsHelp="Quien llena elige una de estas medidas. Déjalo vacío para capturar solo la cantidad."
              />
            )}

            {f.type !== 'section' && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5" checked={f.required} onChange={(e) => update(f.id, { required: e.target.checked })} />
                Obligatorio
              </label>
            )}
          </li>
        ))}
      </ul>

      <div className="card">
        <p className="mb-2 text-sm font-medium">Agregar campo</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(TYPE_LABELS) as FieldType[]).map((t) => (
            <Button key={t} onClick={() => setFields((fs) => [...fs, newField(t)])}>
              + {TYPE_LABELS[t]}
            </Button>
          ))}
        </div>
      </div>

      {saveError && <ErrorBox>{saveError}</ErrorBox>}

      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-slate-200 bg-white/95 px-4 py-3">
        <Button variant="primary" className="flex-1" disabled={saving} onClick={() => void save()}>
          {saving ? 'Guardando…' : 'Guardar plantilla'}
        </Button>
        <Button onClick={() => goBack('/')}>Cancelar</Button>
      </div>
    </div>
  );
}
