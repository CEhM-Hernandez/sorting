import { ArrowLeft, Layers3 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function SiteHeader({
  children,
  home = false,
}: {
  children?: ReactNode;
  home?: boolean;
}) {
  return (
    <header className="topbar">
      <div className="page-width topbar-inner">
        <Link
          to="/"
          className="brand rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span className="brand-icon">
            <Layers3 size={19} aria-hidden="true" />
          </span>
          <span>
            Algo<span className="brand-accent">Lab</span>
          </span>
        </Link>
        {!home && (
          <div className="topbar-actions">
            {children}
            <Button asChild variant="outline" size="sm">
              <Link to="/" aria-label="Volver al inicio">
                <ArrowLeft />
                <span className="home-link-label">Inicio</span>
              </Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
