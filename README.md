# Check-in e calcolo quota ingresso pista — Moto Club Castellarano

Web app per il check-in dei piloti e il calcolo della quota d'ingresso alla
pista, in base a tracciato, categoria e tesseramento.

> **Stato: in sviluppo.** L'interfaccia è pronta; la logica di calcolo è in
> corso di migrazione da JavaScript a TypeScript.

## Funzionalità previste

Regole di business e requisiti in [`docs/PRD.md`](docs/PRD.md).

- Anagrafica pilota e ente licenza (FMI / UISP)
- Scelta tracciato (Pista Grande, Minicross, Enduro) con categoria minicross condizionale
- Agevolazioni (tesserato, pilota donna) e calcolo automatico della quota
- Validazione con conservazione dei dati e messaggi accessibili
- Interfaccia in italiano e inglese
- Reset della scheda con conferma, stampa della ricevuta

## Stato di avanzamento

| Area | Stato |
| :--- | :--- |
| Struttura HTML del form | Fatto |
| Stile responsive mobile-first, focus e stati errore | Fatto |
| Documentazione (PRD, backlog) | Fatto |
| Migrazione a TypeScript | In corso |
| Motore di calcolo quote | Da fare |
| Validazione, i18n, dialog di reset | Da fare |
| Test automatici | Da fare |
| Stile di stampa della ricevuta | Da fare |

## Tecnologie

HTML5, CSS3, JavaScript → TypeScript (in migrazione). Previsti: architettura
MVC, test con Vitest. Nessun framework UI a runtime.

## Come avviarla

TODO: da compilare quando ci sono `package.json` e script (installazione,
avvio, test).

## Screenshot

TODO: aggiungere in `docs/screenshots/`.

## Autrice

Lidia Auriemma — [GitHub](https://github.com/lidiaauriemma)