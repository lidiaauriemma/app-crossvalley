# Crossvalley — Check-in e calcolo quota ingresso pista

Web app per il check-in dei piloti e il calcolo della quota d'ingresso alla
pista del Moto Club Castellarano, in base a tracciato, categoria e
tesseramento. Progetto personale di formazione, **in sviluppo**.

## Cosa fa oggi

- Scelta della modalità di check-in: **Registrazione Manuale** o predisposizione
  per scansione **QR Code**
- Form di check-in: nome, cognome, numero licenza, ente (FMI / UISP)
- Scelta del tracciato (Pista Grande, Minicross, Enduro); per il Minicross
  compare la scelta della categoria (Under 14, 65cc, 85cc)
- Agevolazioni: tesserato del Moto Club, pilota donna
- Calcolo della quota con indicazione della regola applicata
- Validazione con dati conservati in caso di errore e messaggi di stato
- Stati dell'interfaccia: pronto, caricamento, errore, successo
- Riepilogo con importo, **stampa ricevuta** ottimizzata su singola pagina e
  **invio digitale** tramite WhatsApp o Gmail
- Pulsante **Nuovo Check-in (Reset)** con finestra di conferma per azzerare i
  dati e ripartire

> **Nota:** le tariffe nel codice sono ancora da verificare con il Moto Club
> e potrebbero cambiare.

## Stato del progetto

| Area                                            | Stato                               |
| :---------------------------------------------- | :---------------------------------- |
| Markup e stile responsive mobile-first          | Fatto                               |
| Motore di calcolo quote (funzione pura)         | Fatto, tariffe da verificare        |
| Validazione e stati dell'interfaccia            | Fatto                               |
| Test unitari del motore di calcolo (Vitest)     | Fatto                               |
| Migrazione da JavaScript a TypeScript           | Fatta (prima versione in `legacy/`) |
| Migrazione dell'interfaccia a React             | Fatta                               |
| Stile di stampa della ricevuta (`@media print`) | Fatto                               |
| Invio ricevuta via WhatsApp e Gmail             | Fatto                               |
| Reset della scheda con finestra di conferma     | Fatto                               |
| Scansione effettiva tramite fotocamera QR Code  | Da fare                             |
| Selettore lingua italiano / inglese             | Da fare                             |
| Conferma del check-in                           | Da fare                             |

## Tecnologie

- React e TypeScript (modalità `strict`)
- HTML5 e CSS3
- Vite (ambiente di sviluppo)
- Vitest (test)

## Accessibilità

Il progetto è sviluppato con attenzione all'accessibilità: etichette
associate ai campi, area messaggi con regione live (`role="status"`), bersagli
di tocco da almeno 44 px e indicatore di focus ben visibile. L'obiettivo
dichiarato nei requisiti è WCAG 2.2 AA; non è ancora stata fatta una verifica
formale.

## Come avviarla

Servono [Node.js](https://nodejs.org/) e npm.

```bash
git clone [https://github.com/lidiaauriemma/app-crossvalley.git](https://github.com/lidiaauriemma/app-crossvalley.git)
cd app-crossvalley
npm install
npm run dev
```

Poi apri l'indirizzo mostrato nel terminale (di solito `http://localhost:5173`).

Per lanciare i test:

```bash
npm test
```

## Struttura del progetto

```text
app-crossvalley/
├── index.html
├── style.css
├── src/
│   ├── main.tsx      # entry point React
│   ├── App.tsx       # interfaccia, stato del form, validazione e ricevuta
│   ├── types.ts      # modelli (DTO, dominio, stati UI)
<<<<<<< HEAD
│   └── pricing.ts    # calcolo della quota (funzione pura)
=======
│   ├── pricing.ts    # calcolo della quota
│   └── App.tsx       # componenti, validazione e gestione stato React
>>>>>>> 87a3f9c (feat: aggiunta scelta modalita, reset check-in e invio ricevuta WhatsApp/Gmail)
├── tests/
│   └── pricing.test.ts
├── docs/
│   ├── prd.md        # requisiti
│   ├── backlog.md    # user story
│   └── screenshot/   # schermate di progetto
└── legacy/
    ├── app.js        # prima versione in JavaScript vanilla
    └── app.ts        # versione intermedia in TypeScript senza framework
```

## Mockup

Schermata di una prima bozza del progetto:

![Bozza del progetto](docs/screenshot/bozza-progetto.png)

Screenshot dell'app funzionante: da aggiungere.

## Documentazione

- [Requisiti (PRD)](docs/prd.md)
- [Backlog e user story](docs/backlog.md)

## Autrice

Lidia Auriemma — [GitHub](https://github.com/lidiaauriemma)
