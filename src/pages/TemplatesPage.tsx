import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../storage/db.ts';
import { templatesRepo } from '../storage/templatesRepo.ts';
import { ANEXO2_ID } from '../data/anexo2.ts';
import { CEDULAS } from '../data/cedulasData.ts';
import { CEDULA_BLANCO_ID, CEDULA_PREFIX, cedulaFor, cedulaTemplateId, isCedulaTemplate } from '../data/cedulas.ts';
import { navigate } from '../lib/router.ts';
import { errorMessage, formatDateTime } from '../lib/format.ts';
import { Button, EmptyState, ErrorBox, Spinner } from '../components/ui.tsx';
import { useIsAdmin } from '../hooks/useIsAdmin.ts';
import { useTecnico, visibleParaTecnico } from '../lib/tecnico.ts';

export function TemplatesPage() {
  // Primero los formularios generales (más recientes arriba); después las cédulas en orden de recorrido.
  const templates = useLiveQuery(async () => {
    const all = await db.templates.orderBy('updatedAt').reverse().toArray();
    const recNo = (id: string) => Number(id.slice(CEDULA_PREFIX.length)) || 0; // la cédula en blanco va primero
    return [...all.filter((t) => !isCedulaTemplate(t.id)), ...all.filter((t) => isCedulaTemplate(t.id)).sort((a, b) => recNo(a.id) - recNo(b.id))];
  }, []);
  const draftIds = useLiveQuery(() => db.drafts.toCollection().primaryKeys(), [], [] as string[]);
  const [error, setError] = useState<string | null>(null);
  const admin = useIsAdmin();
  const tecnico = useTecnico();

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (templates === undefined) return <Spinner label="Cargando formularios…" />;
  const visibles = admin ? templates : templates.filter((t) => visibleParaTecnico(t.id, tecnico));
  const misCedulas = visibles.filter((t) => cedulaFor(t.id)).length;

  return (
    <div className="space-y-4">
      {error && <ErrorBox>{error}</ErrorBox>}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Mis formularios</h2>
        {admin && (
          <Button variant="primary" onClick={() => navigate('/builder')}>
            + Nueva plantilla
          </Button>
        )}
      </div>

      {admin && templates.length > 0 && !templates.some((t) => t.id === ANEXO2_ID) && (
        <Button variant="ghost" onClick={() => void run(() => templatesRepo.installAnexo2())}>
          Restaurar plantilla Anexo 2
        </Button>
      )}

      {admin && templates.length > 0 && [CEDULA_BLANCO_ID, ...CEDULAS.map((c) => cedulaTemplateId(c.no))].some((id) => !templates.some((t) => t.id === id)) && (
        <Button variant="ghost" onClick={() => void run(() => templatesRepo.installCedulas())}>
          Cargar cédulas de recorrido que faltan
        </Button>
      )}

      {tecnico && templates.length > 0 && (
        <p className="text-sm text-slate-500">
          {admin
            ? 'Modo administrador: se muestran las cédulas de todos los técnicos.'
            : misCedulas > 0
              ? `${misCedulas} cédula${misCedulas === 1 ? '' : 's'} de recorrido de ${tecnico}.`
              : `No hay cédulas programadas para ${tecnico}: usa la “Cédula de recorrido (en blanco)”.`}
        </p>
      )}

      {templates.length === 0 ? (
        <EmptyState
          title="Aún no hay formularios"
          text={
            admin
              ? 'Crea tu primera plantilla o carga una de ejemplo. Todo se guarda en este dispositivo y funciona sin internet.'
              : 'Pide al administrador que cargue los formularios en este dispositivo.'
          }
          action={
            admin && (
              <>
                <Button variant="primary" onClick={() => navigate('/builder')}>
                  Crear plantilla
                </Button>
                <Button onClick={() => void run(() => templatesRepo.installAnexo2())}>Cargar Anexo 2</Button>
                <Button onClick={() => void run(() => templatesRepo.installCedulas())}>Cargar cédulas de recorrido</Button>
                <Button onClick={() => void run(() => templatesRepo.seedExample())}>Cargar ejemplo</Button>
              </>
            )
          }
        />
      ) : (
        <ul className="space-y-3">
          {visibles.map((t) => (
            <li key={t.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{t.name}</p>
                  {t.description && <p className="text-sm text-slate-500">{t.description}</p>}
                  <p className="mt-1 text-xs text-slate-400">
                    {t.fields.length} campos · v{t.version} · {formatDateTime(t.updatedAt)}
                  </p>
                </div>
                {draftIds.includes(t.id) && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Borrador</span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" onClick={() => navigate(`/fill/${t.id}`)}>
                  {draftIds.includes(t.id) ? 'Continuar' : 'Llenar'}
                </Button>
                {admin && (
                  <>
                    <Button onClick={() => navigate(`/builder/${t.id}`)}>Editar</Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`¿Eliminar "${t.name}"? Las respuestas ya enviadas se conservan.`)) void run(() => templatesRepo.remove(t.id));
                      }}
                    >
                      Eliminar
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
