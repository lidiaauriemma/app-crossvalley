// src/types.ts

// 1. DTO (Data Transfer Object) - I dati grezzi che arrivano dal form HTML o input utente
export interface PilotaFormDto {
  nome: string;
  cognome: string;
  numeroLicenza: string;
  tipoLicenza: "FMI" | "UISP" | "";
  tracciato: "grande" | "minicross" | "enduro" | "";
  categoriaMini?: "under14" | "65cc" | "85cc" | "";
  isTesserato: boolean;
  isDonna: boolean;
}

// 2. DOMINIO - Dati validati e pronti per la logica di business
export type TipoLicenza = "FMI" | "UISP";
export type Tracciato = "grande" | "minicross" | "enduro";
export type CategoriaMini = "under14" | "65cc" | "85cc";

export interface PilotaValidato {
  nome: string;
  cognome: string;
  numeroLicenza: string;
  tipoLicenza: TipoLicenza;
  tracciato: Tracciato;
  categoriaMini?: CategoriaMini;
  isTesserato: boolean;
  isDonna: boolean;
}

export interface RiepilogoQuota {
  pilota: PilotaValidato;
  quotaTotale: number;
  dettaglioApplicato: string;
}

// 3. STATI UI (Discriminated Union) - Gestione esplicita degli stati come da slide
export type CheckInUiState =
  | {
      status: "idle";
    }
  | {
      status: "loading";
      messaggio: string;
    }
  | {
      status: "error";
      messaggio: string;
      campiNonValidi: (keyof PilotaFormDto)[];
    }
  | {
      status: "success";
      riepilogo: RiepilogoQuota;
    };
