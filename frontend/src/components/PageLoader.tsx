import { useEffect, useState, type ReactNode } from 'react';

interface PageLoaderProps {
  label?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export function PageLoader({
  label = 'Carregando...',
  subtitle = 'Preparando conteúdo e recursos do estúdio...',
  compact = false,
  className = '',
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`card ${
        compact ? 'min-h-[16rem]' : 'min-h-[calc(100vh-9rem)]'
      } w-full flex flex-col items-center justify-center gap-3 p-8 text-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="h-9 w-9 animate-spin rounded-full border-4"
        style={{
          borderColor: 'var(--hs-border)',
          borderTopColor: 'var(--hs-accent)',
        }}
      />
      <div className="space-y-1">
        <p className="text-sm font-semibold" style={{ color: 'var(--hs-text)' }}>
          {label}
        </p>
        {subtitle && (
          <p className="text-xs" style={{ color: 'var(--hs-text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

interface PageContentGateProps {
  loading: boolean;
  routeKey: string;
  isDataMatchingRoute: boolean;
  label?: string;
  subtitle?: string;
  children: ReactNode;
}

export function PageContentGate({
  loading,
  routeKey,
  isDataMatchingRoute,
  label = 'Carregando...',
  subtitle = 'Preparando conteúdo e recursos do estúdio...',
  children,
}: PageContentGateProps) {
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !isDataMatchingRoute) {
      setRevealedKey(null);
      return;
    }

    let timerId: ReturnType<typeof setTimeout> | null = null;
    const rafId = window.requestAnimationFrame(() => {
      timerId = setTimeout(() => {
        setRevealedKey(routeKey);
      }, 20);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    };
  }, [loading, isDataMatchingRoute, routeKey]);

  if (loading || !isDataMatchingRoute) {
    return <PageLoader label={label} subtitle={subtitle} />;
  }

  const isRevealed = revealedKey === routeKey;

  return (
    <div className="relative min-h-[calc(100vh-9rem)]">
      {!isRevealed && (
        <div className="absolute inset-0 z-20">
          <PageLoader label={label} subtitle={subtitle} />
        </div>
      )}
      <div
        className={
          isRevealed
            ? 'opacity-100 transition-opacity duration-150 ease-out'
            : 'opacity-0 pointer-events-none'
        }
      >
        {children}
      </div>
    </div>
  );
}
