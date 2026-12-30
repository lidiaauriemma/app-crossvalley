import {
  CasellaPaddock,
  TipoZona,
  TipoVeicolo,
  DIMENSIONE_VEICOLO,
  RisultatoAssegnazione,
} from "./paddockTypes";

// Le 13 colonne: 6 a sinistra (A-F), ingresso centrale (ING), 6 a destra (G-L)
const ETICHETTE_COLONNE = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "ING",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
];

/**
 * Crea la griglia iniziale vuota (12 righe x 13 colonne)
 * divisa in fasce: Auto (1-4), Furgoni (5-8), Camper (9-12).
 */
export function creaGrigliaVuota(): CasellaPaddock[][] {
  const griglia: CasellaPaddock[][] = [];

  for (let riga = 1; riga <= 6; riga++) {
    const fila: CasellaPaddock[] = [];

    for (let colonna = 0; colonna < ETICHETTE_COLONNE.length; colonna++) {
      let zona: TipoZona;

      if (colonna === 6) {
        zona = "ingresso";
      } else if (riga <= 2) {
        zona = "auto";
      } else if (riga <= 4) {
        zona = "furgone";
      } else {
        zona = "camper";
      }

      const casella: CasellaPaddock = {
        id: `${ETICHETTE_COLONNE[colonna]}${riga}`,
        riga,
        colonna,
        zona,
        occupataDa: null,
      };

      fila.push(casella);
    }

    griglia.push(fila);
  }

  return griglia;
}

/**
 * Cerca automaticamente il primo spazio libero consecutivo nella zona giusta
 * e assegna le caselle al pilota, restituendo una copia aggiornata della griglia.
 */
export function assegnaPosto(
  griglia: CasellaPaddock[][],
  tipoVeicolo: TipoVeicolo,
  nomePilota: string,
): RisultatoAssegnazione {
  const spazioRichiesto = DIMENSIONE_VEICOLO[tipoVeicolo];

  // Copia profonda della griglia per rispettare l'immutabilità in React
  const nuovaGriglia = griglia.map((fila) =>
    fila.map((casella) => ({ ...casella })),
  );

  for (let r = 0; r < nuovaGriglia.length; r++) {
    const fila = nuovaGriglia[r];

    for (let c = 0; c <= fila.length - spazioRichiesto; c++) {
      let spazioLibero = true;

      for (let i = 0; i < spazioRichiesto; i++) {
        const casella = fila[c + i];

        if (casella.zona !== tipoVeicolo || casella.occupataDa !== null) {
          spazioLibero = false;
          break;
        }
      }

      if (spazioLibero) {
        const postiAssegnati: string[] = [];

        for (let i = 0; i < spazioRichiesto; i++) {
          fila[c + i].occupataDa = nomePilota;
          postiAssegnati.push(fila[c + i].id);
        }

        return {
          nuovaGriglia,
          postiAssegnati,
          riuscito: true,
        };
      }
    }
  }

  return {
    nuovaGriglia,
    postiAssegnati: [],
    riuscito: false,
  };
}
/**
 * Libera le caselle indicate nella stringa (es. "A3 + B3")
 * riportando occupataDa a null.
 */
export function liberaPosti(
  griglia: CasellaPaddock[][],
  postoPaddock: string,
): CasellaPaddock[][] {
  // Trasformiamo "A3 + B3" nella lista ["A3", "B3"]
  const idDaLiberare = postoPaddock.split(" + ");

  // Restituiamo una nuova griglia aggiornata (regola d'oro di React)
  return griglia.map((fila) =>
    fila.map((casella) => {
      if (idDaLiberare.includes(casella.id)) {
        return { ...casella, occupataDa: null };
      }
      return casella;
    }),
  );
}

export function contaPostiLiberi(
  griglia: CasellaPaddock[][],
): Record<TipoVeicolo, number> {
  const liberi: Record<TipoVeicolo, number> = {
    auto: 0,
    furgone: 0,
    camper: 0,
  };

  for (const riga of griglia) {
    const zona = riga[0]?.zona;
    if (!zona || zona === "ingresso") continue;

    const dimensione = DIMENSIONE_VEICOLO[zona];
    let consecutive = 0;

    for (const casella of riga) {
      if (casella.zona === zona && casella.occupataDa === null) {
        consecutive++;
        if (consecutive === dimensione) {
          liberi[zona]++;
          consecutive = 0;
        }
      } else {
        consecutive = 0;
      }
    }
  }

  return liberi;
}
