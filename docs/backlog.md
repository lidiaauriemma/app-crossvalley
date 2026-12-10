# BACKLOG — Piattaforma Check-in e Calcolo Quote Pista Motoclub Castellarano

**Progetto:** Motoclub Castellarano Track Check-in  
**Riferimento:** `docs/PRD.md`  
**Standard:** WCAG 2.2 AA, TypeScript Strict, MVC  

---

## Mappa Flusso e Tracciabilità Schermate

| ID Schermata | Stato UI | Titolo / Descrizione | User Story Collegate |
| :--- | :--- | :--- | :--- |
| **`M-01`** | `idle` / `empty` | Form iniziale compilazione pilota e tracciato | US-01, US-02, US-03, US-04 |
| **`M-02`** | `loading` | Elaborazione calcolo e verifica tesseramento | US-05 |
| **`M-03`** | `error` | Segnalazione errori di validazione (campi preservati) | US-06 |
| **`M-04`** | `success` | Card riepilogo quota e conferma check-in | US-05, US-07 |
| **`M-05`** | `dialog` | Modale di conferma azzeramento scheda | US-08 |

---

## Epic 1: Localizzazione e Navigazione di Base

### US-01: Selezione della Lingua di Interfaccia
**Come** pilota straniero o operatore di pista,  
**voglio** poter selezionare la lingua dell'interfaccia tra Italiano e Inglese da un selettore posto nell'header,  
**affinché** io possa comprendere chiaramente tariffe, requisiti e messaggi d'errore.

* **Criteri di Accettazione (CA):**
  * **CA-01.1:** L'interfaccia parte in **Italiano** di default (`html[lang="it"]`).
  * **CA-01.2:** Il selettore `<select>` è collocato nell'header con touch target minimo di 44×44 CSS px e label accessibile (visibile o tramite `aria-label`).
  * **CA-01.3:** Il cambio di lingua aggiorna a caldo tutte le etichette, placeholder e messaggi dinamici **senza ricaricare la pagina** e **senza svuotare i dati già inseriti** nel form.
  * **CA-01.4:** La scelta viene persistita in `localStorage` sotto la chiave `castellarano.lang`.

---

## Epic 2: Raccolta Dati Pilota e Tracciato (M-01 Idle)

### US-02: Inserimento Anagrafica e Licenza Sportiva
**Come** operatore di pista o pilota,  
**voglio** inserire nome, cognome, numero licenza e selezionare l'ente (FMI / UISP),  
**affinché** il motoclub possa registrare l'accesso in conformità con i regolamenti sportivi.

* **Criteri di Accettazione (CA):**
  * **CA-02.1:** I campi Nome, Cognome e Numero Licenza sono input obbligatori (`required`).
  * **CA-02.2:** La selezione Ente Licenza è mutuamente esclusiva tra `FMI` e `UISP` tramite pill radio button accessibili da tastiera.
  * **CA-02.3:** Ogni campo è associato in modo univoco alla propria `<label>` tramite l'attributo `for`/`id`.

### US-03: Selezione Tracciato e Sottocategoria Condizionale
**Come** pilota,  
**voglio** scegliere il tracciato tra Pista Grande, Minicross ed Enduro, e specificare la cilindrata se scelgo Minicross,  
**affinché** il sistema possa identificare la corretta categoria tariffaria.

* **Criteri di Accettazione (CA):**
  * **CA-03.1:** Il tracciato viene selezionato tramite scelta singola esclusiva (`Pista Grande`, `Minicross`, `Enduro`).
  * **CA-03.2:** Se viene selezionato `Minicross`, compare a schermo il blocco condizionale `blocco-categoria` con opzioni: `Under 14`, `65cc`, `85cc`.
  * **CA-03.3:** Se l'utente cambia tracciato passando da Minicross a Pista Grande o Enduro, la sottocategoria viene nascosta e deselezionata (stato pulito).

### US-04: Dichiarazione Agevolazioni (Soci e Donne)
**Come** pilota donna o socio del club,  
**voglio** poter spuntare le opzioni di agevolazione corrispondenti,  
**affinché** mi venga applicata la tariffa scontata prevista dal regolamento sociale.

* **Criteri di Accettazione (CA):**
  * **CA-04.1:** Checkbox indipendenti per "Tesserato Moto Club Castellarano" e "Pilota Donna".
  * **CA-04.2:** Selezionabili sia tramite click sul testo della label sia via tastiera (`Spacebar`).

---

## Epic 3: Elaborazione, Stati e Validazione (M-02, M-03, M-04)

### US-05: Calcolo Quota e Transizione di Stato (Loading & Success)
**Come** pilota o cassiere,  
**voglio** cliccare su "Calcola Quota Ingresso" e visualizzare immediatamente il totale dovuto con il dettaglio della tariffa applicata,  
**affinché** io possa verificare e pagare l'importo corretto.

* **Criteri di Accettazione (CA):**
  * **CA-05.1:** Al click su "Calcola Quota Ingresso", l'app entra nello stato transitorio `loading` (`M-02`): il pulsante viene disabilitato con `aria-busy="true"` per prevenire doppi click accidentali.
  * **CA-05.2:** Il motore esegue il calcolo puro determinando la quota:
    * *Enduro:* 15,00 € fisso.
    * *Pista Grande:* 25,00 € (socio o donna), altrimenti 30,00 €.
    * *Minicross:* 10,00 € (Under 14 socio), 25,00 € (65cc socio), 30,00 € (85cc / non tesserato).
  * **CA-05.3:** Transizione allo stato `success` (`M-04`): compare la card `#blocco-riepilogo` con la cifra evidenziata in grande, la dicitura della regola applicata e il focus accessibile spostato sulla card (`tabindex="-1"`).

### US-06: Gestione degli Errori di Validazione (Preservazione Dati)
**Come** utente che commette un errore di compilazione,  
**voglio** ricevere un messaggio chiaro sui campi mancanti senza perdere i dati già digitati,  
**affinché** io possa correggere rapidamente la scheda.

* **Criteri di Accettazione (CA):**
  * **CA-06.1:** Se l'utente invia il form senza aver compilato i campi obbligatori (es. nome mancante o mancata selezione cilindrata su Minicross), l'app transiziona nello stato `error` (`M-03`).
  * **CA-06.2:** I dati già inseriti **non vengono cancellati né resettati**.
  * **CA-06.3:** I campi non validi ricevono `aria-invalid="true"` e un bordo ad alto contrasto.
  * **CA-06.4:** L'area `#status-message` mostra un alert con `role="status"` e testo umano e chiaro (nessun codice errore tecnico o stack trace).

---

## Epic 4: Reset e Gestione Sessione (M-05 Dialog)

### US-07: Stampa Ricevuta Check-in
**Come** pilota o operatore,  
**voglio** poter stampare o salvare la ricevuta del check-in,  
**affinché** io possa esibirla all'addetto cancello pista.

* **Criteri di Accettazione (CA):**
  * **CA-07.1:** Nella schermata di successo è visibile il pulsante secondario "Stampa Ricevuta Check-in".
  * **CA-07.2:** Il comando attiva il dialogo di stampa del sistema (`window.print()`).
  * **CA-07.3:** Il foglio di stile CSS nasconde i controlli del form in modalità `@media print`, stampando solo la ricevuta essenziale.

### US-08: Azzeramento Scheda Compilata (Modale di Reset)
**Come** operatore che deve registrare un nuovo pilota al banco,  
**voglio** azzerare la scheda tramite una conferma esplicita,  
**affinché** non rischi di cancellare inavvertitamente i dati del pilota corrente.

* **Criteri di Accettazione (CA):**
  * **CA-08.1:** Il pulsante "Nuovo Check-in / Azzera" apre la modale nativa `<dialog>` (`M-05`).
  * **CA-08.2:** Il focus iniziale della modale si posiziona sul pulsante sicuro "Annulla".
  * **CA-08.3:** Premere `Esc` o cliccare "Annulla" chiude la modale mantenendo la scheda intatta.
  * **CA-08.4:** Cliccare su "Conferma Reset" svuota il form, ripristina lo stato `idle` (`M-01`) e sposta il focus sul campo "Nome".

---

---

## 4. Decisioni di Review del Mockup (Stitch / Figma)

Annotazioni derivate dalla revisione visiva rispetto al PRD e ai criteri di accettazione:

* **Mappatura Flusso Approvata:**
  * Schermata `01` ➔ `US-02` (Selezione Pista Cross / Enduro verificata).
  * Schermata `02` ➔ `US-04` (Tesseramento Club con selettori Socio / Non Socio).
  * Schermata `05` ➔ `US-03` (Passaggio condizionale cilindrata Mini 65cc / 85cc).
  * Schermata `06` ➔ `US-05` (Riepilogo quota con card ad alto contrasto e totale € 25,00).

* **Decisioni di Comportamento:**
  * **Conservazione stato:** Se l'utente preme "← Indietro" in qualsiasi step del wizard, le selezioni precedenti rimangono attive.
  * **Feedback Errore:** Niente alert invasivi a centro pagina; compare un badge compatto in alto e il bordo rosso a 2px sul blocco non compilato (`aria-invalid="true"`).

* **Stato dei Dubbi [DUBBIO]:**
  * `[DUBBIO-01]` (Reset Mini): **Risolto.** Se si torna a Pista Grande, la cilindrata selezionata viene azzerata dallo stato per evitare incongruenze di tariffa.
  * `[DUBBIO-02]` (Scanner QR Step 08): **Aperto.** Da confermare con il docente se lo scanner serve per validare la tessera all'ingresso o mostrare la ricevuta finale.
```[cite: 14, 19, 22]

Salva con **Ctrl + S** e registra la modifica su Git:

```bash
git add docs/BACKLOG.md
git commit -m "docs(backlog): aggiungi sezione decisioni di review del mockup"

---
## Registro Decisioni Aperte (`[DUBBIO]`)

* **`[DUBBIO-01]`** — *Sconti cumulabili:* Se una pilota donna è anche socia del Moto Club Castellarano su Pista Grande, la tariffa rimane 25,00 € o è previsto un ulteriore sconto promozionale?  
  *Stato attuale:* Confermato 25,00 € (nessun cumulo).
* **`[DUBBIO-02]`** — *Tolleranza formati licenza:* Il campo numero licenza deve accettare caratteri speciali (trattini, lettere per licenze estere) o solo cifre?  
  *Stato attuale:* Alfanumerico libero per garantire interoperabilità.
* **`[DUBBIO-03]`** — *Persistenza sessione:* Se il browser viene chiuso per errore durante la compilazione, i dati parziali vanno salvati in `sessionStorage`?  
  *Stato attuale:* Non attivo nel perimetro corrente; da valutare nella versione 1.1.