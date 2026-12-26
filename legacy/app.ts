// src/app.ts
import { PilotaFormDto, PilotaValidato, CheckInUiState } from "../src/types";
import { calcolaQuota } from "../src/pricing";
import { UiElements, getFormData, renderState } from "../src/ui";

/**
 * Valida i dati grezzi (DTO) del form.
 * Ritorna o un oggetto PilotaValidato pronto per il calcolo oppure l'elenco dei campi mancanti.
 */
function validaDatiPilota(dto: PilotaFormDto): {
  valido: boolean;
  pilota?: PilotaValidato;
  errori: (keyof PilotaFormDto)[];
  messaggio?: string;
} {
  const errori: (keyof PilotaFormDto)[] = [];

  if (!dto.nome) errori.push("nome");
  if (!dto.cognome) errori.push("cognome");
  if (!dto.numeroLicenza) errori.push("numeroLicenza");
  if (!dto.tipoLicenza) errori.push("tipoLicenza");
  if (!dto.tracciato) errori.push("tracciato");

  if (dto.tracciato === "minicross" && !dto.categoriaMini) {
    errori.push("categoriaMini");
    return {
      valido: false,
      errori,
      messaggio: "Seleziona una categoria per il tracciato Minicross.",
    };
  }

  if (errori.length > 0) {
    return {
      valido: false,
      errori,
      messaggio: "Compila tutti i campi obbligatori contrassegnati.",
    };
  }

  const pilotaValido: PilotaValidato = {
    nome: dto.nome,
    cognome: dto.cognome,
    numeroLicenza: dto.numeroLicenza,
    tipoLicenza: dto.tipoLicenza as PilotaValidato["tipoLicenza"],
    tracciato: dto.tracciato as PilotaValidato["tracciato"],
    categoriaMini: dto.categoriaMini
      ? (dto.categoriaMini as PilotaValidato["categoriaMini"])
      : undefined,
    isTesserato: dto.isTesserato,
    isDonna: dto.isDonna,
  };

  return { valido: true, pilota: pilotaValido, errori: [] };
}

/**
 * Inizializza l'applicazione al caricamento del DOM
 */
export function initApp(): void {
  const form = document.getElementById(
    "form-checkin",
  ) as HTMLFormElement | null;
  const bloccoTracciato = document.getElementById("blocco-tracciato");
  const bloccoCategoria = document.getElementById("blocco-categoria");
  const bloccoRiepilogo = document.getElementById("blocco-riepilogo");
  const statusMessage = document.getElementById("status-message");
  const btnCalcola = document.getElementById(
    "btn-calcola",
  ) as HTMLButtonElement | null;
  const quotaDisplay = document.getElementById("quota-totale");
  const dettaglioDisplay = document.getElementById("dettaglio-tariffa");
  const inputNome = document.getElementById(
    "pilota-nome",
  ) as HTMLInputElement | null;
  const inputCognome = document.getElementById(
    "pilota-cognome",
  ) as HTMLInputElement | null;
  const inputLicenza = document.getElementById(
    "pilota-licenza",
  ) as HTMLInputElement | null;

  if (
    !form ||
    !bloccoTracciato ||
    !bloccoCategoria ||
    !bloccoRiepilogo ||
    !statusMessage ||
    !btnCalcola ||
    !quotaDisplay ||
    !dettaglioDisplay ||
    !inputNome ||
    !inputCognome ||
    !inputLicenza
  ) {
    console.error("Elementi DOM necessari non trovati.");
    return;
  }

  const uiElements: UiElements = {
    form,
    bloccoTracciato,
    bloccoCategoria,
    bloccoRiepilogo,
    statusMessage,
    btnCalcola,
    quotaDisplay,
    dettaglioDisplay,
    inputNome,
    inputCognome,
    inputLicenza,
  };

  // Stato iniziale: M-01 Idle
  renderState({ status: "idle" }, uiElements);

  // Gestione dinamica visibilità categoria Minicross (ex logica blocco-categoria)
  form.addEventListener("change", (e: Event) => {
    const target = e.target as HTMLInputElement;
    if (target.name === "tracciato") {
      if (target.value === "minicross") {
        bloccoCategoria.classList.remove("nascondi");
      } else {
        bloccoCategoria.classList.add("nascondi");
      }
    }
  });

  // Gestione submit e calcolo
  form.addEventListener("submit", (e: Event) => {
    e.preventDefault();

    const rawData = getFormData(uiElements);
    const validazione = validaDatiPilota(rawData);

    if (!validazione.valido || !validazione.pilota) {
      // M-03: Errore
      const errorState: CheckInUiState = {
        status: "error",
        messaggio: validazione.messaggio || "Dati non validi.",
        campiNonValidi: validazione.errori,
      };
      renderState(errorState, uiElements);
      return;
    }

    // M-02: Loading transitorio (conferma visiva dell'elaborazione)
    renderState(
      {
        status: "loading",
        messaggio: "Verifica tesseramento e calcolo quota in corso...",
      },
      uiElements,
    );

    // M-04: Successo
    const riepilogo = calcolaQuota(validazione.pilota);
    setTimeout(() => {
      renderState({ status: "success", riepilogo }, uiElements);
    }, 200);
  });
  // Gestione stampa ricevuta pulita
  const btnStampa = document.getElementById(
    "btnStampa",
  ) as HTMLButtonElement | null;

  if (btnStampa) {
    btnStampa.addEventListener("click", () => {
      const dto = getFormData(uiElements);

      // 1. Pilota
      const elPilota = document.getElementById("stampaNomeCognome");
      if (elPilota) {
        const nomeCompleto = `${dto.nome} ${dto.cognome}`.trim();
        elPilota.textContent = nomeCompleto || "Non specificato";
      }

      // 2. Tracciato
      const elTracciato = document.getElementById("stampaTracciato");
      if (elTracciato) {
        elTracciato.textContent = dto.tracciato || "-";
      }

      // 3. Affiliazione
      const elAffiliazione = document.getElementById("stampaAffiliazione");
      if (elAffiliazione) {
        elAffiliazione.textContent = dto.isTesserato
          ? `Tesserato (${dto.tipoLicenza || "Castellarano"})`
          : dto.tipoLicenza
            ? `Non tesserato (${dto.tipoLicenza})`
            : "Non tesserato";
      }

      // 4. Categoria e Cilindrata (visibili solo se Minicross)
      const rigaCategoria = document.getElementById("stampaRigaCategoria");
      const rigaCilindrata = document.getElementById("stampaRigaCilindrata");
      const elCategoria = document.getElementById("stampaCategoria");
      const elCilindrata = document.getElementById("stampaCilindrata");

      if (dto.tracciato === "minicross" && dto.categoriaMini) {
        if (elCategoria) elCategoria.textContent = "Minicross";
        if (elCilindrata) elCilindrata.textContent = dto.categoriaMini;
        rigaCategoria?.classList.remove("nascondi");
        rigaCilindrata?.classList.remove("nascondi");
      } else {
        rigaCategoria?.classList.add("nascondi");
        rigaCilindrata?.classList.add("nascondi");
      }

      // 5. Totale preso direttamente da quotaDisplay
      const elTotale = document.getElementById("stampaTotale");
      if (elTotale) {
        elTotale.textContent = quotaDisplay.textContent
          ? quotaDisplay.textContent.replace("€", "").trim()
          : "0,00";
      }

      // 6. Lancia la stampa
      window.print();
    });
  }
}

// Avvio automatico se eseguito nel browser
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", initApp);
}

// Gestione stampa ricevuta pulita
const btnStampa = document.getElementById(
  "btnStampa",
) as HTMLButtonElement | null;

if (btnStampa) {
  btnStampa.addEventListener("click", () => {
    const dto = getFormData(uiElements);

    // 1. Pilota
    const elPilota = document.getElementById("stampaNomeCognome");
    if (elPilota) {
      const nomeCompleto = `${dto.nome} ${dto.cognome}`.trim();
      elPilota.textContent = nomeCompleto || "Non specificato";
    }

    // 2. Tracciato
    const elTracciato = document.getElementById("stampaTracciato");
    if (elTracciato) {
      elTracciato.textContent = dto.tracciato || "-";
    }

    // 3. Affiliazione
    const elAffiliazione = document.getElementById("stampaAffiliazione");
    if (elAffiliazione) {
      elAffiliazione.textContent = dto.isTesserato
        ? `Tesserato (${dto.tipoLicenza || "Castellarano"})`
        : dto.tipoLicenza
          ? `Non tesserato (${dto.tipoLicenza})`
          : "Non tesserato";
    }

    // 4. Categoria e Cilindrata (visibili solo se Minicross)
    const rigaCategoria = document.getElementById("stampaRigaCategoria");
    const rigaCilindrata = document.getElementById("stampaRigaCilindrata");
    const elCategoria = document.getElementById("stampaCategoria");
    const elCilindrata = document.getElementById("stampaCilindrata");

    if (dto.tracciato === "minicross" && dto.categoriaMini) {
      if (elCategoria) elCategoria.textContent = "Minicross";
      if (elCilindrata) elCilindrata.textContent = dto.categoriaMini;
      rigaCategoria?.classList.remove("nascondi");
      rigaCilindrata?.classList.remove("nascondi");
    } else {
      rigaCategoria?.classList.add("nascondi");
      rigaCilindrata?.classList.add("nascondi");
    }

    // 5. Totale preso direttamente da quotaDisplay
    const elTotale = document.getElementById("stampaTotale");
    if (elTotale) {
      elTotale.textContent = quotaDisplay.textContent
        ? quotaDisplay.textContent.replace("€", "").trim()
        : "0,00";
    }

    // 6. Lancia la stampa
    window.print();
  });
}
