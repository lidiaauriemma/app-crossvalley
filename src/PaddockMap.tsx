import { CasellaPaddock } from './paddockTypes';
import './PaddockMap.css';

interface PaddockMapProps {
  griglia: CasellaPaddock[][];
}

export function PaddockMap({ griglia }: PaddockMapProps) {
  return (
    <div className="paddock-container">
      {/* Legenda rapida per il commissario */}
      <div className="paddock-legenda">
        <span className="legenda-item">
          <span className="pallino zona-auto"></span> Auto (1 casella)
        </span>
        <span className="legenda-item">
          <span className="pallino zona-furgone"></span> Furgoni (2 caselle)
        </span>
        <span className="legenda-item">
          <span className="pallino zona-camper"></span> Camper (3 caselle)
        </span>
        <span className="legenda-item">
          <span className="pallino occupata"></span> Occupato
        </span>
      </div>

      {/* Griglia vera e propria (12 righe x 13 colonne) */}
      <div className="paddock-grid">
        {griglia.map((fila) =>
          fila.map((casella) => {
            const isIngresso = casella.zona === 'ingresso';

            return (
              <div
                key={casella.id}
                className={`casella zona-${casella.zona} ${
                  casella.occupataDa ? 'occupata' : 'libera'
                }`}
                title={
                  isIngresso
                    ? 'Ingresso pista'
                    : casella.occupataDa
                    ? `${casella.id} - Occupata da: ${casella.occupataDa}`
                    : `${casella.id} - Posto libero (${casella.zona})`
                }
              >
                <span className="casella-id">
                  {isIngresso ? '↓' : casella.id}
                </span>

                {casella.occupataDa && (
                  <span className="casella-pilota">{casella.occupataDa}</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
