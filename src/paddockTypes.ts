// I 3 tipi di veicoli parcheggiabili
export type TipoVeicolo = 'auto' | 'furgone' | 'camper';

// Le zone della griglia: i 3 veicoli più la corsia centrale
export type TipoZona = TipoVeicolo | 'ingresso';

// La "carta d'identità" di ogni singola casella del paddock
export interface CasellaPaddock {
  id: string;                 // Es. "A1", "ING1", "G9"
  riga: number;               // Da 1 a 12
  colonna: number;            // Indice da 0 a 12
  zona: TipoZona;             // 'auto' | 'furgone' | 'camper' | 'ingresso'
  occupataDa: string | null;  // Nome del pilota oppure null se libera
}

// Quante caselle consecutive occupa ciascun veicolo
export const DIMENSIONE_VEICOLO: Record<TipoVeicolo, number> = {
  auto: 1,
  furgone: 2,
  camper: 3,
};

// Il pacchetto restituito dalla funzione di assegnazione automatica
export interface RisultatoAssegnazione {
  nuovaGriglia: CasellaPaddock[][];
  postiAssegnati: string[]; // Es. ["A5", "B5"] oppure [] se la zona è al completo
  riuscito: boolean;
}
