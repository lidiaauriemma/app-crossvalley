// src/pricing.ts
import { PilotaValidato, RiepilogoQuota } from "./types";

/**
 * Calcola la quota d'ingresso in base alle regole ufficiali della pista.
 * Funzione pura: a parità di input restituisce sempre lo stesso output senza effetti collaterali.
 */
export function calcolaQuota(pilota: PilotaValidato): RiepilogoQuota {
  // 1. Tracciato Enduro: tariffa unica fissa
  if (pilota.tracciato === "enduro") {
    return {
      pilota,
      quotaTotale: 15,
      dettaglioApplicato: "Tracciato Enduro (Tariffa unica)",
    };
  }

  // 2. Tracciato Minicross: calcolo basato su cilindrata ed età
  if (pilota.tracciato === "minicross") {
    if (pilota.categoriaMini === "under14" && pilota.isTesserato) {
      return {
        pilota,
        quotaTotale: 10,
        dettaglioApplicato: "Minicross Under 14 (Socio Castellarano)",
      };
    }

    if (pilota.categoriaMini === "65cc" && pilota.isTesserato) {
      return {
        pilota,
        quotaTotale: 25,
        dettaglioApplicato: "Minicross 65cc (Socio Castellarano)",
      };
    }

    // Default Minicross / 85cc non tesserato
    return {
      pilota,
      quotaTotale: 30,
      dettaglioApplicato: "Minicross Standard / 85cc",
    };
  }

  // 3. Pista Grande (Cross Adulti)
  if (pilota.isTesserato || pilota.isDonna) {
    const agevolazione = pilota.isDonna
      ? "Pilota Donna"
      : "Socio Moto Club Castellarano";

    return {
      pilota,
      quotaTotale: 25,
      dettaglioApplicato: `Pista Grande Agevolata (${agevolazione})`,
    };
  }

  return {
    pilota,
    quotaTotale: 30,
    dettaglioApplicato: "Pista Grande (Non tesserato)",
  };
}
