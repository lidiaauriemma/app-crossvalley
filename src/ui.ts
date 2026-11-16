// src/ui.ts
import { CheckInUiState, PilotaFormDto } from './types';

export interface UiElements {
  form: HTMLFormElement;
  bloccoTracciato: HTMLElement;
  bloccoCategoria: HTMLElement;
  bloccoRiepilogo: HTMLElement;
  statusMessage: HTMLElement;
  btnCalcola: HTMLButtonElement;
  quotaDisplay: HTMLElement;
  dettaglioDisplay: HTMLElement;
  inputNome: HTMLInputElement;
  inputCognome: HTMLInputElement;
  inputLicenza: HTMLInputElement;
}

/**
 * Funzione pura per raccogliere i dati grezzi dal form (DTO)
 */
export function getFormData(elements: UiElements): PilotaFormDto {
  const tracciatoSelezionato = (
    elements.form.querySelector('input[name="tracciato"]:checked') as HTMLInputElement | null
  )?.value as PilotaFormDto['tracciato'] || '';

  const categoriaMiniSelezionata = (
    elements.form.querySelector('input[name="categoriaMini"]:checked') as HTMLInputElement | null
  )?.value as PilotaFormDto['categoriaMini'] || '';

  const tipoLicenzaSelezionata = (
    elements.form.querySelector('input[name="tipoLicenza"]:checked') as HTMLInputElement | null
  )?.value as PilotaFormDto['tipoLicenza'] || '';

  const isTesserato = (
    elements.form.querySelector('input[name="isTesserato"]') as HTMLInputElement | null
  )?.checked || false;

  const isDonna = (
    elements.form.querySelector('input[name="isDonna"]') as HTMLInputElement | null
  )?.checked || false;

  return {
    nome: elements.inputNome.value.trim(),
    cognome: elements.inputCognome.value.trim(),
    numeroLicenza: elements.inputLicenza.value.trim(),
    tipoLicenza: tipoLicenzaSelezionata,
    tracciato: tracciatoSelezionato,
    categoriaMini: categoriaMiniSelezionata,
    isTesserato,
    isDonna,
  };
}

/**
 * Macchina di rendering per gli stati UI:
 * M-01 (Idle), M-02 (Loading), M-03 (Error), M-04 (Success)
 */
export function renderState(state: CheckInUiState, elements: UiElements): void {
  // Reset iniziale degli errori visivi e stati ARIA
  elements.inputNome.removeAttribute('aria-invalid');
  elements.inputCognome.removeAttribute('aria-invalid');
  elements.inputLicenza.removeAttribute('aria-invalid');
  elements.btnCalcola.disabled = false;
  elements.btnCalcola.removeAttribute('aria-busy');

  switch (state.status) {
    case 'idle':
      elements.statusMessage.textContent = '';
      elements.statusMessage.className = 'status-box status-idle';
      elements.bloccoRiepilogo.classList.add('nascondi');
      break;

    case 'loading':
      // M-02: Loading - Disabilita l'invio per evitare richieste duplicate e mostra attesa
      elements.btnCalcola.disabled = true;
      elements.btnCalcola.setAttribute('aria-busy', 'true');
      elements.statusMessage.textContent = state.messaggio;
      elements.statusMessage.className = 'status-box status-loading';
      elements.bloccoRiepilogo.classList.add('nascondi');
      break;

    case 'error':
      // M-03: Error - Evidenzia i campi non validi preservando i dati inseriti
      elements.statusMessage.textContent = state.messaggio;
      elements.statusMessage.className = 'status-box status-error';
      elements.bloccoRiepilogo.classList.add('nascondi');

      if (state.campiNonValidi.includes('nome')) {
        elements.inputNome.setAttribute('aria-invalid', 'true');
      }
      if (state.campiNonValidi.includes('cognome')) {
        elements.inputCognome.setAttribute('aria-invalid', 'true');
      }
      if (state.campiNonValidi.includes('numeroLicenza')) {
        elements.inputLicenza.setAttribute('aria-invalid', 'true');
      }
      break;

    case 'success':
      // M-04: Success - Mostra il riepilogo con la quota calcolata
      elements.statusMessage.textContent = 'Calcolo completato con successo.';
      elements.statusMessage.className = 'status-box status-success';
      elements.quotaDisplay.textContent = `${state.riepilogo.quotaTotale.toFixed(2)} €`;
      elements.dettaglioDisplay.textContent = state.riepilogo.dettaglioApplicato;
      elements.bloccoRiepilogo.classList.remove('nascondi');

      // Focus per l'accessibilità da tastiera
      elements.bloccoRiepilogo.focus();
      break;
  }
}