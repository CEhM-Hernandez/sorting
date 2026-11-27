import {
  ArrowDownWideNarrow,
  ArrowRight,
  Binary,
  GitMerge,
  Hash,
  Timer,
} from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { inputSize } from '@/lib/sort-benchmark';
import { CascadeMergeSortPage } from '@/pages/cascade-merge-sort-page';
import { RadixSortPage } from '@/pages/radix-sort-page';
import { ShellSortPage } from '@/pages/shell-sort-page';

const modules = [
  {
    path: '/shell-sort',
    title: 'Shell Sort',
    icon: ArrowDownWideNarrow,
    description: 'Sigue el array, las variables y el código línea por línea.',
    status: 'Interactivo',
  },
  {
    path: '/radix-sort',
    title: 'Radix Sort',
    icon: Binary,
    description: 'Sigue el ordenamiento por dígitos con sus diez cubetas.',
    status: 'Interactivo',
  },
  {
    path: '/cascade-merge-sort',
    title: 'Cascade Merge Sort',
    icon: GitMerge,
    description: 'Sigue los tramos mientras se mezclan entre cuatro cintas.',
    status: 'Interactivo',
  },
  {
    path: '/dynamic-hashing-search',
    title: 'Dynamic Hashing Search',
    icon: Hash,
    description: 'Búsqueda con hashing dinámico.',
    status: 'Próximamente',
  },
] as const;

const comparatorPath = '/comparador';
const ComparatorPage = lazy(() => import('@/pages/comparator-page'));

function HomePage() {
  return (
    <>
      <SiteHeader home />
      <main className="page-width pb-10">
        <section className="intro catalog-intro" aria-labelledby="home-title">
          <div>
            <p className="eyebrow">
              <span /> EXPLORA Y EXPERIMENTA
            </p>
            <h1 id="home-title">
              Laboratorio de algoritmos<span className="title-accent">.</span>
            </h1>
            <p className="intro-copy">
              Aprende cómo se ordenan y se buscan datos, y compara el
              rendimiento de los tres ordenamientos.
            </p>
          </div>
        </section>
        <nav aria-label="Opciones del laboratorio" className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map(({ path, title, icon: Icon, description, status }) => (
              <Link className="catalog-link" to={path} key={path}>
                <Card className="catalog-card h-full gap-4 p-5 shadow-none">
                  <div className="flex items-center justify-between gap-3">
                    <span className="panel-icon violet-icon">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <Badge
                      variant={
                        status === 'Interactivo' ? 'default' : 'secondary'
                      }
                    >
                      {status}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h2>{title}</h2>
                      <ArrowRight
                        size={17}
                        className="shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <Link className="catalog-link" to={comparatorPath}>
            <Card className="catalog-card catalog-comparator flex-row items-center justify-between gap-4 p-5 shadow-none">
              <div className="flex min-w-0 items-start gap-4 sm:items-center">
                <span className="panel-icon mint-icon">
                  <Timer size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2>Comparador</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Compara los tiempos de tres ordenamientos con la misma lista
                    de {inputSize.toLocaleString('es-CO')} elementos y observa
                    cómo la ordenan.
                  </p>
                </div>
              </div>
              <ArrowRight
                size={19}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
            </Card>
          </Link>
        </nav>
      </main>
    </>
  );
}

function TitlePage({ title }: { title: string }) {
  return (
    <>
      <SiteHeader />
      <main className="page-width">
        <div className="intro">
          <h1>{title}</h1>
        </div>
      </main>
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const page = pathname.replace(/\/+$/, '') || '/';
  const title =
    page === '/'
      ? 'Laboratorio de algoritmos'
      : page === comparatorPath
        ? 'Comparador'
        : (modules.find((item) => item.path === page)?.title ??
          'Página no encontrada');

  useEffect(() => {
    document.title = `${title} · AlgoLab`;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shell-sort" element={<ShellSortPage />} />
      <Route path="/radix-sort" element={<RadixSortPage />} />
      <Route path="/cascade-merge-sort" element={<CascadeMergeSortPage />} />
      {modules
        .filter(({ status }) => status === 'Próximamente')
        .map(({ path, title }) => (
          <Route key={path} path={path} element={<TitlePage title={title} />} />
        ))}
      <Route
        path={comparatorPath}
        element={
          <Suspense
            fallback={
              <p
                className="page-width py-6 text-sm text-muted-foreground"
                role="status"
              >
                Cargando el comparador…
              </p>
            }
          >
            <ComparatorPage />
          </Suspense>
        }
      />
      <Route path="*" element={<TitlePage title="Página no encontrada" />} />
    </Routes>
  );
}
