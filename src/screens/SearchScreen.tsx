import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ChevronDown, Zap, AlertTriangle, Settings, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SearchBar } from '../components/SearchBar';
import { Header, Footer, HomeButton } from '../components/Layout';
import { arbolesData, type ArbolFalla, type ArbolNode, type NodoPregunta, type NodoSolucion } from '../data/arboles';
import { cn } from '../utils/helpers.ts';

interface SearchScreenProps {
  onBack: () => void;
}

/**
 * Entrada del historial: la pregunta donde se eligio una opcion,
 * y la opcion elegida (que puede ser otra pregunta o una solucion).
 */
interface HistorialEntry {
  pregunta: NodoPregunta;
  elegida: ArbolNode;
}

const esSolucion = (nodo: ArbolNode | null | undefined): nodo is NodoSolucion => {
  return nodo != null && 'solution' in nodo;
};

export const SearchScreen: React.FC<SearchScreenProps> = ({ onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArbol, setSelectedArbol] = useState<ArbolFalla | null>(null);
  const [historial, setHistorial] = useState<HistorialEntry[]>([]);

  // Scroll al inicio cuando cambia la pantalla o el paso del diagnostico
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedArbol, historial.length]);

  const filteredArboles = useMemo(() => {
    if (!searchQuery.trim()) return arbolesData;
    const query = searchQuery.toLowerCase();
    return arbolesData.filter((a) => a.name.toLowerCase().includes(query));
  }, [searchQuery]);

  const handleSelectArbol = useCallback((arbol: ArbolFalla) => {
    setSelectedArbol(arbol);
    setHistorial([]);
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedArbol(null);
    setHistorial([]);
  }, []);

  const handleGoHome = useCallback(() => {
    setSelectedArbol(null);
    setHistorial([]);
    setSearchQuery('');
    onBack();
  }, [onBack]);

  const handleGoHomeFromList = useCallback(() => {
    setSearchQuery('');
    onBack();
  }, [onBack]);

  // Diagnostico activo: derivar el nodo actual desde el historial
  const nodoActual: ArbolNode | null =
  !selectedArbol
    ? null
    : historial.length === 0
      ? selectedArbol
      : historial[historial.length - 1]?.elegida ?? selectedArbol;
    
      const opcionesActuales =
  nodoActual && !esSolucion(nodoActual)
    ? nodoActual.options
    : undefined;

const unicaOpcion =
  opcionesActuales?.length === 1
    ? opcionesActuales[0]
    : undefined;

const solucionActual: NodoSolucion | null =
  nodoActual && esSolucion(nodoActual)
    ? nodoActual
    : unicaOpcion && esSolucion(unicaOpcion)
      ? unicaOpcion
      : null;

const handleElegir = useCallback((opcion: ArbolNode) => {
  if (!nodoActual || esSolucion(nodoActual)) return;

  setHistorial((prev) => [
    ...prev,
    { pregunta: nodoActual, elegida: opcion }
  ]);
}, [nodoActual]);

  const handleRetrocederA = useCallback((indice: number) => {
    setHistorial((prev) => prev.slice(0, indice));
  }, []);

  // Si no hay arbol seleccionado, mostrar la lista de fallas
  if (!selectedArbol) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header showLogout={false} />

        <main className="flex-1 pt-24 pb-8 px-4">
          <div className="max-w-md mx-auto w-full space-y-4">
            {/* Back button */}
            <Button
              variant="ghost"
              onClick={onBack}
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              }
              className="animate-fadeIn"
            >
              Volver
            </Button>

            {/* Search bar */}
            <div className="animate-fadeInUp stagger-1">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Buscar falla..."
                suggestions={arbolesData.map((a) => a.name)}
                autoFocus
                fullWidth
              />
            </div>

            {/* Results count */}
            <div className="flex items-center justify-between text-sm animate-fadeInUp stagger-2">
              <span className="text-[var(--text-muted)]">
                {filteredArboles.length} falla{filteredArboles.length !== 1 ? 's' : ''} encontrada{filteredArboles.length !== 1 ? 's' : ''}
              </span>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-[var(--color-primary)] hover:underline"
                >
                  Limpiar busqueda
                </button>
              )}
            </div>

            {/* Results list */}
            <div className="space-y-2">
              {filteredArboles.map((arbol, index) => (
                <ArbolListItem
                  key={arbol.name}
                  arbol={arbol}
                  index={index}
                  onClick={() => handleSelectArbol(arbol)}
                />
              ))}

              {filteredArboles.length === 0 && (
                <div className="text-center py-12 text-[var(--text-muted)]">
                  <p>No se encontraron fallas</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[var(--color-primary)] hover:underline mt-2"
                  >
                    Limpiar busqueda
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>

        <HomeButton onClick={handleGoHomeFromList} />
        <Footer />
      </div>
    );
  }

  

  return (
    <div className="min-h-screen flex flex-col">
      <Header showLogout={false} />

      <main className="flex-1 pt-24 pb-8 px-4">
        <div className="max-w-md mx-auto w-full space-y-4">
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={handleBackToList}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            }
            className="animate-fadeIn"
          >
            Volver a la lista
          </Button>

          {/* Titulo del arbol */}
          <Card variant="glow" padding="lg" className="animate-fadeInUp">
            <h2 className="text-xl font-mono font-bold text-center mb-2">
              {selectedArbol.name}
            </h2>
            {/* Historial del recorrido */}
<div className="animate-fadeInUp">
  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono text-xs">
    <button
      onClick={() => handleRetrocederA(0)}
      className="text-[var(--color-primary)] hover:underline transition-colors"
      title="Volver al inicio del diagnóstico"
    >
      {selectedArbol.name}
    </button>

    {historial.map((entrada, i) => (
      <React.Fragment key={i}>
        <span className="text-[var(--text-muted)]">›</span>

        <button
          onClick={() => handleRetrocederA(i + 1)}
          className="text-[var(--text-secondary)] hover:text-[var(--color-primary)] hover:underline transition-colors"
          title="Volver a este paso"
        >
          {esSolucion(entrada.elegida)
            ? 'Solución'
            : entrada.elegida.name}
        </button>
      </React.Fragment>
    ))}
  </div>
</div>
          </Card>

          {/* Historial del recorrido */}
         

          {/* SOLUCION FINAL */}
          {solucionActual ? (
            <Card
              variant="bordered"
              padding="lg"
              className="animate-fadeInUp border-[var(--color-primary)]"
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    'bg-[var(--color-primary-subtle)]',
                    'border border-[var(--color-primary)]'
                  )}
                >
                  <Zap size={20} className="text-[var(--color-primary)]" />
                </div>
                <h3 className="font-mono font-bold text-[var(--color-primary)]">
                  Solucion
                </h3>
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {solucionActual.solution}
              </p>
              <Button
                variant="secondary"
                fullWidth
                className="mt-6"
                onClick={() => handleRetrocederA(Math.max(0, historial.length - 1))}
                icon={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                }
              >
                Volver al paso anterior
              </Button>
            </Card>
          ) : (
            <>
              {/* PREGUNTA / PASO ACTUAL */}
              {historial.length > 0 && (nodoActual as NodoPregunta).step && (
                <Card variant="elevated" padding="md" className="animate-fadeInUp">
                  <p className="text-sm font-mono text-[var(--text-primary)] whitespace-pre-line leading-relaxed">
                    {(nodoActual as NodoPregunta).step}
                  </p>
                </Card>
              )}

              {/* OPCIONES */}
              <div className="space-y-3">
                {(nodoActual as NodoPregunta).options?.map((opcion, index) => {
                  const color = (opcion as NodoPregunta).color;
                  return (
                    <button
                      key={index}
                      onClick={() => handleElegir(opcion)}
                      className={cn(
                        'w-full text-left rounded-xl overflow-hidden',
                        'border-2 transition-all duration-300 ease-out',
                        'active:scale-[0.99] cursor-pointer',
                        'animate-fadeInUp',
                        `stagger-${Math.min(index + 1, 8)}`,
                        color === 'green'
                          ? 'border-[rgba(0,255,104,0.45)] bg-[rgba(0,255,104,0.06)] hover:border-[var(--color-success)] hover:shadow-[0_0_20px_rgba(0,255,104,0.25)]'
                          : color === 'red'
                          ? 'border-[rgba(255,68,68,0.45)] bg-[rgba(255,68,68,0.06)] hover:border-[var(--color-error)] hover:shadow-[0_0_20px_rgba(255,68,68,0.25)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-color-hover)] hover:shadow-[0_0_15px_var(--color-primary-subtle))]'
                      )}
                    >
                      <div className="p-4 flex items-center justify-between gap-3">
                        <span className="font-mono font-medium text-[var(--text-primary)] text-sm leading-relaxed">
                          {esSolucion(opcion) ? 'Ver solucion' : opcion.name}
                        </span>
                        <div
                          className={cn(
                            'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border',
                            color === 'green'
                              ? 'border-[rgba(0,255,104,0.45)] text-[var(--color-success)]'
                              : color === 'red'
                              ? 'border-[rgba(255,68,68,0.45)] text-[var(--color-error)]'
                              : 'border-[var(--border-color)] text-[var(--text-muted)]'
                          )}
                        >
                          {color === 'green' ? (
                            <Settings size={16} />
                          ) : color === 'red' ? (
                            <AlertTriangle size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Boton retroceder (si hay historial y no estamos en solucion) */}
          {historial.length > 0 && !solucionActual && (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => handleRetrocederA(Math.max(0, historial.length - 1))}
              icon={<ArrowLeft size={18} />}
              className="animate-fadeIn"
            >
              Retroceder un paso
            </Button>
          )}
        </div>
      </main>

      <HomeButton onClick={handleGoHome} />
      <Footer />
    </div>
  );
};

// Item de la lista de fallas (arboles)
interface ArbolListItemProps {
  arbol: ArbolFalla;
  index: number;
  onClick: () => void;
}

const ArbolListItem: React.FC<ArbolListItemProps> = ({ arbol, index, onClick }) => {
  return (
    <Card
      variant="bordered"
      padding="md"
      clickable
      hoverable
      onClick={onClick}
      className={cn('animate-fadeInUp', `stagger-${Math.min((index % 8) + 3, 8)}`)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-8 h-8 min-w-[2rem] rounded-lg flex items-center justify-center',
              'bg-[var(--color-primary-subtle)]',
              'border border-[var(--border-color)]',
              'text-[var(--color-primary)] text-xs font-mono font-bold'
            )}
          >
            <span className="tabular-nums">{index + 1}</span>
          </div>
          <div>
            <h3 className="font-mono text-[var(--text-primary)] font-medium">
              {arbol.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Diagnostico guiado
            </p>
          </div>
        </div>
        <ChevronDown size={20} className="text-[var(--text-muted)]" />
      </div>
    </Card>
  );
};
