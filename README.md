# Crossvalley — Check-in e calcolo quota ingresso pista

Web app per il check-in dei piloti e il calcolo della quota d'ingresso alla
pista del Moto Club Castellarano, in base a tracciato, categoria e
tesseramento. Progetto personale di formazione, **in sviluppo**.

## Cosa fa oggi

- Form di check-in: nome, cognome, numero licenza, ente (FMI / UISP)
- Scelta del tracciato (Pista Grande, Minicross, Enduro); per il Minicross
  compare la scelta della categoria (Under 14, 65cc, 85cc)
- Agevolazioni: tesserato del Moto Club, pilota donna
- Calcolo della quota con indicazione della regola applicata
- Validazione con dati conservati in caso di errore e campi evidenziati
- Stati dell'interfaccia: pronto, caricamento, errore, successo
- Riepilogo con importo e pulsante di stampa

> **Nota:** le tariffe nel codice sono ancora da verificare con il Moto Club
> e potrebbero cambiare.

## Stato del progetto

| Area                                                 | Stato                               |
| :--------------------------------------------------- | :---------------------------------- |
| Markup HTML del form e stile responsive mobile-first | Fatto                               |
| Motore di calcolo quote (funzione pura)              | Fatto, tariffe da verificare        |
| Validazione e stati dell'interfaccia                 | Fatto                               |
| Test unitari del motore di calcolo (Vitest)          | Fatto                               |
| Migrazione da JavaScript a TypeScript                | Fatta (prima versione in `legacy/`) |
| Reset della scheda con finestra di conferma          | Da fare                             |
| Selettore lingua italiano / inglese                  | Da fare                             |
| Conferma del check-in                                | Da fare                             |
| Stile di stampa della ricevuta                       | Da fare                             |

## Tecnologie

- TypeScript (modalità `strict`)
- HTML5 e CSS3, senza framework UI
- Vite (ambiente di sviluppo)
- Vitest (test)
- Struttura ispirata al pattern MVC: tipi e dominio, logica di calcolo,
  controller e vista separati

## Accessibilità

Il progetto è sviluppato con attenzione all'accessibilità: etichette
associate ai campi, `aria-invalid` sui campi non validi, area messaggi con
regione live, bersagli di tocco da almeno 44 px e indicatore di focus ben
visibile. L'obiettivo dichiarato nei requisiti è WCAG 2.2 AA; non è ancora
stata fatta una verifica formale.

## Come avviarla

Servono [Node.js](https://nodejs.org/) e npm.

```bash
git clone https://github.com/lidiaauriemma/app-crossvalley.git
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

```
app-crossvalley/
├── index.html
├── style.css
├── src/
│   ├── types.ts      # modelli (DTO, dominio, stati UI)
│   ├── pricing.ts    # calcolo della quota
│   ├── ui.ts         # lettura del form e rendering degli stati
│   └── app.ts        # validazione e coordinamento eventi
├── tests/
│   └── pricing.test.ts
├── docs/
│   ├── prd.md        # requisiti
│   ├── backlog.md    # user story
│   └── mockup/       # schermate di progetto
└── legacy/
    └── app.js        # prima versione in JavaScript, non più usata
```

## Mockup

Schermate di progetto, esportate da Stitch:

![Scelta del tracciato](docs/mockup/01-tracciato.png)
![Tesseramento](docs/mockup/02-tesseramento.png)
![Stato di errore](docs/mockup/03-error-state.png)
![Cilindrata minicross](docs/mockup/05-cilindrata-mini.png)
![Riepilogo quota](docs/mockup/06-riepilogo-success.png)

Screenshot dell'app funzionante: da aggiungere.

## Documentazione

- [Requisiti (PRD)](docs/prd.md)
- [Backlog e user story](docs/backlog.md)

## Autrice

Lidia Auriemma — [GitHub](https://github.com/lidiaauriemma)
