# PRD — Check-in e Calcolatore Tariffe Ingresso Pista Motoclub Castellarano

**Progetto:** Piattaforma Check-in e Calcolo Quote Pista (Single-page app, lato client, TypeScript nativo)  
**Versione:** 1.0  
**Stato:** Approvato  
**Lingua documentazione e commenti di codice:** inglese (secondo `RULES.md`)  
**Lingue interfaccia utente supportate:** italiano, inglese (default iniziale: italiano)  
**Target:** Piloti al paddock (smartphone) e addetti cassa/ingresso pista (tablet/desktop)

---

## 1. Scopo

Definire i requisiti per realizzare una web app standalone, responsive e accessibile (WCAG 2.2 AA) per la gestione del check-in rapido e il calcolo automatico della quota d'ingresso alla pista del **Moto Club Castellarano**.

Il software deve eliminare gli errori di calcolo manuale alla cassa, verificare la validità dei dati del pilota (licenza FMI/UISP, tracciato selezionato, categoria) e applicare istantaneamente le convenzioni e agevolazioni sociali (soci del motoclub, donne, categorie minicross giovanili). L'applicazione funziona interamente lato client, senza framework UI a runtime, implementata secondo l'architettura **MVC in TypeScript strict**.

---

## 2. Regole di Business e Listino Quote

Le quote ufficiali d'ingresso in pista sono determinate dalla seguente matrice tariffaria:

| Tracciato | Categoria / Cilindrata | Condizione Pilota | Quota Ingresso (€) |
| :--- | :--- | :--- | :--- |
| **Pista Grande (Adulti)** | Qualsiasi cilindrata | Pilota non tesserato Motoclub Castellarano | **30,00 €** |
| **Pista Grande (Adulti)** | Qualsiasi cilindrata | Tesserato Moto Club Castellarano **oppure** Pilota Donna | **25,00 €** |
| **Minicross** | Under 14 (qualsiasi moto mini) | Tesserato Moto Club Castellarano | **10,00 €** |
| **Minicross** | Minicross 65cc | Tesserato Moto Club Castellarano | **25,00 €** |
| **Minicross** | Minicross 85cc | Non tesserato Moto Club Castellarano | **30,00 €** |
| **Tracciato Enduro** | Qualsiasi moto enduro | Tariffa unica per tutti i piloti | **15,00 €** |

*Nota di business:* Le agevolazioni non sono cumulabili (lo sconto massimo applicabile alla Pista Grande è 5,00 € per soci o donne).

---

## 3. Requisiti Funzionali

| ID | Requisito | Dettagli Tecnici |
| :--- | :--- | :--- |
| **RF-01** | **Anagrafica Pilota** | Campi testuali obbligatori: Nome, Cognome, Numero Licenza. Selezione obbligatoria Ente Licenza (`FMI` o `UISP`). |
| **RF-02** | **Selezione Tracciato** | Controllo a scelta esclusiva (segmentato/pill radio) tra: `Pista Grande`, `Minicross`, `Tracciato Enduro`. |
| **RF-03** | **Sottocategoria Condizionale** | Se il tracciato selezionato è `Minicross`, compare obbligatoriamente il selettore categoria: `Under 14`, `65cc`, `85cc`. Se il tracciato cambia su `Grande` o `Enduro`, la selezione viene nascosta e resettata. |
| **RF-04** | **Agevolazioni e Status** | Toggle/Checkbox esplicite: "Tesserato Moto Club Castellarano" e "Pilota Donna". |
| **RF-05** | **Motore Calcolo Quota** | Funzione pura che riceve i dati pilota e calcola la tariffa esatta in euro, restituendo il dettaglio della voce di tariffa applicata. |
| **RF-06** | **Gestione Stati UI** | Gestione rigorosa dei 5 stati previsti: `idle` (modulo pronto), `loading` (verifica e computo), `empty` (nessuna selezione tracciato attiva), `error` (dati mancanti o incoerenti), `success` (riepilogo quota e conferma check-in). |
| **RF-07** | **Preservazione Dati su Errore** | In caso di validazione fallita (es. numero licenza vuoto), i campi già compilati rimangono a schermo; il focus si sposta sul primo campo non valido con indicazione `aria-invalid="true"`. |
| **RF-08** | **Azzeramento Scheda (Reset)** | Modale nativa `<dialog>` accessibile per azzerare la compilazione corrente con focus iniziale su "Annulla" e conferma esplicita per il reset. |
| **RF-09** | **Internazionalizzazione (i18n)** | Selettore lingua nell'header (`Italiano` / `English`, default: `Italiano`). Cambio a caldo di etichette, placeholder e messaggi d'errore senza azzerare i dati inseriti nel form. |
| **RF-10** | **Accessibilità (WCAG 2.2 AA)** | Dimensioni minime di tocco 44×44 CSS px, focus ring visibile 3px ad alto contrasto, regioni live (`aria-live="polite"`) per annunciare l'esito del calcolo e gli errori agli screen reader. |

---

## 4. Requisiti Non Funzionali

| ID | Requisito |
| :--- | :--- |
| **RNF-01** | **TypeScript Strict:** Compilazione con flag `strict: true`, nessuna dichiarazione implicita di tipo `any`. |
| **RNF-02** | **Zero Runtime Framework:** Nessun framework esterno (React, Vue, Angular) a runtime nel browser; standard Web Components o DOM API nativa. |
| **RNF-03** | **Architettura MVC:** Separazione netta tra Modelli DTO/Dominio, View (manipolazione del DOM) e Controller applicativo. |
| **RNF-04** | **Test Automatizzati:** Test unitari con Vitest per il motore di calcolo quote (copertura rami 100%) e test di interazione DOM. |
| **RNF-05** | **Mobile-First Responsive:** Breakpoint espressi in `rem`, layout a colonna singola su viewport strette (smartphone al paddock). |

---

## 5. Mappatura Schermate Mockup (Flusso Minimo)

Seguendo lo standard didattico, il set di schermate da presentare e prototipare con l'AI è:

* **`M-01` (Idle / Inserimento Iniziale):** Header con brand Castellarano e selettore lingua; campi form pilota, selezione tracciato e pulsante primario "Calcola Quota".
* **`M-02` (Loading / Elaborazione):** Skeleton loader sull'area riepilogo con pulsante di invio disabilitato (`aria-busy="true"`) per prevenire click duplicati.
* **`M-03` (Error / Validazione Fallita):** Modulo con i dati inseriti preservati, bordi evidenziati sui campi non validi e banner d'errore comprensibile (senza codici tecnici).
* **`M-04` (Success / Quota Calcolata):** Card ad alto contrasto con riepilogo pilota, badge tracciato, importo in risalto (es. **25,00 €**) e pulsante "Conferma Check-in".
* **`M-05` (Dialog di Reset):** Finestra modale con sfondo oscurato, focus confinato su "Annulla" e pulsante secondario per cancellare i dati inseriti.

---

## 6. Open Questions (`[DUBBIO]`) per il Team

* `[DUBBIO-01]` Prevediamo un controllo di formato Regex sul numero licenza FMI (es. 6 cifre) o lasciamo campo alfanumerico libero per supportare licenze straniere?
* `[DUBBIO-02]` Se un pilota seleziona contemporaneamente "Tesserato Castellarano" e "Pilota Donna" su Pista Grande, il riepilogo deve mostrare quale delle due agevolazioni ha determinato la quota di 25 €?
* `[DUBBIO-03]` Il riepilogo del check-in deve consentire la stampa o il download di una ricevuta in formato testo/PDF?