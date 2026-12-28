// src/pricing.ts
import { PilotaValidato, RiepilogoQuota } from "./types";

export const PREZZI_PRANZO = {
  menuPrimo: 5,
  menuSecondo: 8,
  menuCompleto: 10,
} as const;

/**
 * Calcola la quota d'ingresso + eventuali pranzi in base alle regole ufficiali della pista.
 * Funzione pura: a parità di input restituisce sempre lo stesso output senza effetti collaterali.
 */
export function calcolaQuota(pilota: PilotaValidato): RiepilogoQuota {
  let quotaPista = 30;
  let dettaglioPista = "Pista Grande (Non tesserato)";

  // Tracciato Enduro: tariffa unica fissa
  if (pilota.tracciato === "enduro") {
    quotaPista = 15;
    dettaglioPista = "Tracciato Enduro (Tariffa unica)";
  }
  // Tracciato Minicross: calcolo basato su cilindrata ed età
  else if (pilota.tracciato === "minicross") {
    if (pilota.categoriaMini === "under14" && pilota.isTesserato) {
      quotaPista = 10;
      dettaglioPista = "Minicross Under 14 (Socio Castellarano)";
    } else if (pilota.categoriaMini === "65cc" && pilota.isTesserato) {
      quotaPista = 25;
      dettaglioPista = "Minicross 65cc (Socio Castellarano)";
    } else {
      quotaPista = 30;
      dettaglioPista = "Minicross Standard / 85cc";
    }
  }
  // Pista Grande Agevolata (Cross Adulti)
  else if (pilota.isTesserato || pilota.isDonna) {
    const agevolazione = pilota.isDonna
      ? "Pilota Donna"
      : "Socio Moto Club Castellarano";

    quotaPista = 25;
    dettaglioPista = `Pista Grande Agevolata (${agevolazione})`;
  }

  // Calcolo eventuali pranzi
  const costoPranzi = pilota.vuolePranzo
    ? pilota.pranzi.menuPrimo * PREZZI_PRANZO.menuPrimo +
      pilota.pranzi.menuSecondo * PREZZI_PRANZO.menuSecondo +
      pilota.pranzi.menuCompleto * PREZZI_PRANZO.menuCompleto
    : 0;

  const dettaglioPranzo = costoPranzi > 0 ? ` + Pranzo (${costoPranzi} €)` : "";

  // Unica uscita finale con il totale sommato
  return {
    pilota,
    quotaTotale: quotaPista + costoPranzi,
    dettaglioApplicato: `${dettaglioPista}${dettaglioPranzo}`,
  };
}
