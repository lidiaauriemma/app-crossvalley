// tests/pricing.test.ts
import { describe, it, expect } from 'vitest';
import { calcolaQuota } from '../src/pricing';
import { PilotaValidato } from '../src/types';

describe('Motoclub Castellarano - Motore Calcolo Quote', () => {
  it('calcola 15€ per il tracciato Enduro indipendentemente dal pilota', () => {
    const pilota: PilotaValidato = {
      nome: 'Marco',
      cognome: 'Rossi',
      numeroLicenza: 'UISP-123',
      tipoLicenza: 'UISP',
      tracciato: 'enduro',
      isTesserato: false,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(15);
    expect(risultato.dettaglioApplicato).toContain('Enduro');
  });

  it('calcola 30€ per la Pista Grande se non tesserato e uomo', () => {
    const pilota: PilotaValidato = {
      nome: 'Luca',
      cognome: 'Ferrari',
      numeroLicenza: 'FMI-999',
      tipoLicenza: 'FMI',
      tracciato: 'grande',
      isTesserato: false,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(30);
  });

  it('calcola 25€ per la Pista Grande se tesserato al club', () => {
    const pilota: PilotaValidato = {
      nome: 'Matteo',
      cognome: 'Bianchi',
      numeroLicenza: 'FMI-456',
      tipoLicenza: 'FMI',
      tracciato: 'grande',
      isTesserato: true,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(25);
    expect(risultato.dettaglioApplicato).toContain('Socio Moto Club Castellarano');
  });

  it('calcola 25€ per la Pista Grande per pilota donna anche se non tesserata', () => {
    const pilota: PilotaValidato = {
      nome: 'Elena',
      cognome: 'Verdi',
      numeroLicenza: 'UISP-789',
      tipoLicenza: 'UISP',
      tracciato: 'grande',
      isTesserato: false,
      isDonna: true,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(25);
    expect(risultato.dettaglioApplicato).toContain('Pilota Donna');
  });

  it('calcola 10€ per Minicross Under 14 tesserato', () => {
    const pilota: PilotaValidato = {
      nome: 'Davide',
      cognome: 'Galli',
      numeroLicenza: 'FMI-001',
      tipoLicenza: 'FMI',
      tracciato: 'minicross',
      categoriaMini: 'under14',
      isTesserato: true,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(10);
  });

  it('calcola 25€ per Minicross 65cc tesserato', () => {
    const pilota: PilotaValidato = {
      nome: 'Lorenzo',
      cognome: 'Neri',
      numeroLicenza: 'FMI-002',
      tipoLicenza: 'FMI',
      tracciato: 'minicross',
      categoriaMini: '65cc',
      isTesserato: true,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(25);
  });

  it('calcola 30€ per Minicross 85cc non tesserato', () => {
    const pilota: PilotaValidato = {
      nome: 'Samuele',
      cognome: 'Riva',
      numeroLicenza: 'UISP-003',
      tipoLicenza: 'UISP',
      tracciato: 'minicross',
      categoriaMini: '85cc',
      isTesserato: false,
      isDonna: false,
    };

    const risultato = calcolaQuota(pilota);
    expect(risultato.quotaTotale).toBe(30);
  });
});