import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { PwaStatus } from './components/PwaStatus.tsx';
import { Layout } from './components/Layout.tsx';
import { Button, EmptyState, ErrorBox } from './components/ui.tsx';
import { BuilderPage } from './pages/BuilderPage.tsx';
import { FillPage } from './pages/FillPage.tsx';
import { EditResponsePage } from './pages/EditResponsePage.tsx';
import { ResponsesPage } from './pages/ResponsesPage.tsx';
import { TemplatesPage } from './pages/TemplatesPage.tsx';
import { CedulaPrintPage } from './pages/CedulaPrintPage.tsx';
import { SubmissionPrintPage } from './pages/SubmissionPrintPage.tsx';
import { navigate, useRoute } from './lib/router.ts';
import { startSyncTriggers } from './sync/triggers.ts';
import { useIsAdmin } from './hooks/useIsAdmin.ts';

/** Evita pantalla en blanco si algo falla al renderizar; los datos siguen a salvo en IndexedDB. */
class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-md space-y-3 p-6">
        <ErrorBox>Algo salió mal: {this.state.error.message}. Tus datos guardados no se perdieron.</ErrorBox>
        <Button
          variant="primary"
          onClick={() => {
            this.setState({ error: null });
            navigate('/');
          }}
        >
          Volver al inicio
        </Button>
      </div>
    );
  }
}

function Router() {
  const path = useRoute();
  const [, section, id] = path.split('/');
  const admin = useIsAdmin();

  switch (section) {
    case 'builder':
      return (
        <Layout section="forms">
          {admin ? (
            <BuilderPage key={id ?? 'new'} templateId={id} />
          ) : (
            <EmptyState
              title="Solo el administrador puede crear o editar formularios"
              text='Toca "Administrador" arriba e ingresa el PIN.'
              action={<Button onClick={() => navigate('/')}>Volver</Button>}
            />
          )}
        </Layout>
      );
    case 'fill':
      return id ? <Layout section="forms"><FillPage key={id} templateId={id} /></Layout> : <TemplatesRoute />;
    case 'responses':
      return <Layout section="responses"><ResponsesPage /></Layout>;
    case 'cedula':
      return id ? <CedulaPrintPage key={id} submissionId={id} /> : <TemplatesRoute />;
    case 'imprimir':
      return id ? <SubmissionPrintPage key={id} submissionId={id} /> : <TemplatesRoute />;
    case 'edit':
      return id ? <Layout section="responses"><EditResponsePage key={id} submissionId={id} /></Layout> : <TemplatesRoute />;
    default:
      return <TemplatesRoute />;
  }
}

const TemplatesRoute = () => (
  <Layout section="forms">
    <TemplatesPage />
  </Layout>
);

export default function App() {
  useEffect(() => startSyncTriggers(), []); // online, visibilidad, intervalo y primera corrida
  return (
    <ErrorBoundary>
      <PwaStatus />
      <Router />
    </ErrorBoundary>
  );
}
