import { useEffect, useState, type SubmitEvent } from "react";
import {
  type PilotaFormDto,
  type PilotaValidato,
  type CheckInUiState,
  type CheckInSalvato,
} from "./types";
import { calcolaQuota } from "./pricing";
import { Scanner } from "@yudiel/react-qr-scanner";

import {
  creaGrigliaVuota,
  assegnaPosto,
  liberaPosti,
  contaPostiLiberi,
} from "./paddockLogic";
import { PaddockMap } from "./PaddockMap";
import { TipoVeicolo, type CasellaPaddock } from "./paddockTypes";

const INITIAL_FORM: PilotaFormDto = {
  nome: "",
  cognome: "",
  numeroLicenza: "",
  tipoLicenza: "",
  tracciato: "",
  categoriaMini: "",
  isTesserato: false,
  isDonna: false,
  vuolePranzo: false,
  pranzi: {
    menuPrimo: 0,
    menuSecondo: 0,
    menuCompleto: 0,
  },
};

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

  return {
    valido: true,
    errori: [],
    pilota: {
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
      vuolePranzo: dto.vuolePranzo,
      pranzi: dto.pranzi,
    },
  };
}

export default function App() {
  const [lingua, setLingua] = useState<"it" | "en" | "es" | "fr" | "de">("it");
  const [modalita, setModalita] = useState<"manuale" | "qrcode" | null>(null);
  const [formData, setFormData] = useState<PilotaFormDto>(INITIAL_FORM);
  const [uiState, setUiState] = useState<CheckInUiState>({ status: "idle" });
  const [mostraInvio, setMostraInvio] = useState(false);
  const [isConfermato, setIsConfermato] = useState(false);
  const [mostraCucina, setMostraCucina] = useState(false);
  const [haVeicolo, setHaVeicolo] = useState(false);
  const [veicolo, setVeicolo] = useState<TipoVeicolo | "">("");
  const [mostraStorico, setMostraStorico] = useState(false);
  const [mostraPaddock, setMostraPaddock] = useState(false);
  const [checkInAttivoId, setCheckInAttivoId] = useState<string | null>(null);

  const [ultimoPostoAssegnato, setUltimoPostoAssegnato] = useState<
    string | null
  >(null);

  const [storico, setstorico] = useState<CheckInSalvato[]>(() => {
    const salvati = localStorage.getItem("crossvalley_storico");
    return salvati ? JSON.parse(salvati) : [];
  });

  const [griglia, setGriglia] = useState<CasellaPaddock[][]>(() => {
    const salvata = localStorage.getItem("crossvalley_paddock");
    return salvata ? JSON.parse(salvata) : creaGrigliaVuota();
  });

  const postiLiberi = contaPostiLiberi(griglia);
  useEffect(() => {
    localStorage.setItem("crossvalley_paddock", JSON.stringify(griglia));
  }, [griglia]);

  useEffect(() => {
    localStorage.setItem("crossvalley_storico", JSON.stringify(storico));
  }, [storico]);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsConfermato(false);
    setMostraInvio(false);

    console.log("Form submitted:", formData);
    const validazione = validaDatiPilota(formData);

    if (!validazione.valido || !validazione.pilota) {
      setUiState({
        status: "error",
        messaggio: validazione.messaggio || "Dati non validi.",
        campiNonValidi: validazione.errori,
      });
      return;
    }

    setUiState({
      status: "loading",
      messaggio: "Verifica tesseramento e calcolo quota in corso...",
    });

    const riepilogo = calcolaQuota(validazione.pilota);
    setTimeout(() => {
      setUiState({ status: "success", riepilogo });
    }, 200);

    if (!checkInAttivoId) {
      if (veicolo !== "") {
        const anteprima = assegnaPosto(griglia, veicolo, formData.cognome);
        setUltimoPostoAssegnato(
          anteprima.riuscito
            ? anteprima.postiAssegnati.join(" + ")
            : `Zona ${veicolo} al completo`,
        );
      } else {
        setUltimoPostoAssegnato("Nessuno (con team)");
      }
    }
  };

  const handleReset = () => {
    const confermato = window.confirm("Vuoi iniziare un nuovo check-in?");

    if (confermato) {
      setFormData(INITIAL_FORM);
      setUiState({ status: "idle" });
      setMostraInvio(false);
      setIsConfermato(false);
      setHaVeicolo(false);
      setVeicolo("");
      setCheckInAttivoId(null);
      setUltimoPostoAssegnato(null);
    }
  };

  const aggiornaPranzo = (
    menu: keyof PilotaFormDto["pranzi"],
    variazione: number,
  ) => {
    const valoreAttuale = formData.pranzi[menu];
    const nuovoValore = Math.max(0, valoreAttuale + variazione);

    setFormData({
      ...formData,
      pranzi: {
        ...formData.pranzi,
        [menu]: nuovoValore,
      },
    });
  };

  const handleConfermaCheckIn = () => {
    if (uiState.status !== "success") return;

    // CASO 1: Pilota già confermato (es. modifica pranzo) -> aggiorna senza riassegnare il posto
    if (checkInAttivoId) {
      setstorico((prev) =>
        prev.map((item) =>
          item.id === checkInAttivoId
            ? {
                ...item,
                nome: formData.nome,
                cognome: formData.cognome,
                tracciato: formData.tracciato,
                categoriaMini: formData.categoriaMini,
                isTesserato: formData.isTesserato,
                isDonna: formData.isDonna,
                dettaglioApplicato: uiState.riepilogo.dettaglioApplicato,
                quotaTotale: uiState.riepilogo.quotaTotale,
                vuolePranzo: formData.vuolePranzo,
                pranzi: formData.pranzi,
              }
            : item,
        ),
      );
      setIsConfermato(true);
      return;
    }

    // CASO 2: Prima conferma -> assegna il parcheggio (se richiesto)
    let postoAssegnato = "Nessuno (con team)";

    if (veicolo !== "") {
      const risultato = assegnaPosto(griglia, veicolo, formData.cognome);

      if (!risultato.riuscito) {
        alert(`Attenzione: la zona ${veicolo} è al completo!`);
        return;
      }

      setGriglia(risultato.nuovaGriglia);
      postoAssegnato = risultato.postiAssegnati.join(" + ");
    }

    const nuovoId = Date.now().toString();

    const nuovoCheckIn: CheckInSalvato = {
      id: nuovoId,
      orario: new Date().toLocaleTimeString("it-IT", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      nome: formData.nome,
      cognome: formData.cognome,
      numeroLicenza: formData.numeroLicenza,
      tipoLicenza: formData.tipoLicenza,
      tracciato: formData.tracciato,
      categoriaMini: formData.categoriaMini,
      isTesserato: formData.isTesserato,
      isDonna: formData.isDonna,
      dettaglioApplicato: uiState.riepilogo.dettaglioApplicato,
      quotaTotale: uiState.riepilogo.quotaTotale,
      vuolePranzo: formData.vuolePranzo,
      pranzi: formData.pranzi,
      postoPaddock: postoAssegnato,
    };

    setstorico([nuovoCheckIn, ...storico]);
    setCheckInAttivoId(nuovoId);
    setUltimoPostoAssegnato(postoAssegnato);
    setIsConfermato(true);
  };

  const incassoTotale = storico.reduce(
    (totale, item) => totale + item.quotaTotale,
    0,
  );
  const conteggioTracciati = {
    grande: storico.filter((item) => item.tracciato === "grande").length,
    minicross: storico.filter((item) => item.tracciato === "minicross").length,
    enduro: storico.filter((item) => item.tracciato === "enduro").length,
  };
  const totalePranzi = storico.reduce(
    (acc, item) => {
      if (!item.vuolePranzo || !item.pranzi) return acc;
      return {
        menuPrimo: acc.menuPrimo + (item.pranzi.menuPrimo ?? 0),
        menuSecondo: acc.menuSecondo + (item.pranzi.menuSecondo ?? 0),
        menuCompleto: acc.menuCompleto + (item.pranzi.menuCompleto ?? 0),
      };
    },
    { menuPrimo: 0, menuSecondo: 0, menuCompleto: 0 },
  );

  const totalePiattiCucina =
    totalePranzi.menuPrimo +
    totalePranzi.menuSecondo +
    totalePranzi.menuCompleto;

  const handleSvuotaStorico = () => {
    if (window.confirm("Vuoi davvero svuotare lo storico di oggi?")) {
      setstorico([]);
      setGriglia(creaGrigliaVuota());
    }
  };

  const handleEliminaCheckIn = (
    id: string,
    nomePilota: string,
    postoPaddock?: string,
  ) => {
    if (window.confirm(`Vuoi eliminare il check-in di ${nomePilota}?`)) {
      setstorico(storico.filter((item) => item.id !== id));

      if (postoPaddock && postoPaddock !== "Nessuno (con team)") {
        setGriglia((grigliaAttuale) =>
          liberaPosti(grigliaAttuale, postoPaddock),
        );
      }
    }
  };

  const generaTestoRicevuta = () => {
    if (uiState.status !== "success") return "";

    return `Motocross Track - Ricevuta Check-in
    Pilota: ${formData.nome} ${formData.cognome}
    Tracciato: ${formData.tracciato}
    Membro: ${formData.isTesserato ? "Sì" : "No"} (${formData.tipoLicenza})
    Donna: ${formData.isDonna ? "Sì" : "No"} (${formData.isDonna})
    Totale pagato: €${uiState.riepilogo.quotaTotale.toFixed(2)}`;
  };

  const handleInviaRicevuta = (canale: "whatsapp" | "email") => {
    const testoCodificato = encodeURIComponent(generaTestoRicevuta());

    if (canale === "whatsapp") {
      window.open(`https://wa.me/?text=${testoCodificato}`, "_blank");
    } else if (canale === "email") {
      const oggetto = encodeURIComponent("Ricevuta Check-in Pista");
      window.open(
        `https://mail.google.com/mail/?view=cm&su=${oggetto}&body=${testoCodificato}`,
        "_blank",
      );
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-container">
          <h1>Moto Club</h1>

          <div className="select-lang">
            <label htmlFor="select-lang" className="visually-hidden">
              Lingua / Language
            </label>
            <select
              id="select-lang"
              aria-label="Seleziona lingua"
              value={lingua}
              onChange={(e) =>
                setLingua(e.target.value as "it" | "en" | "es" | "fr" | "de")
              }
            >
              <option value="it">Italiano</option>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="card">
          <h2>Check-in Ingresso Pista</h2>

          <div id="select-type-inserimento">
            <button
              className="btn btn-inserimento"
              type="button"
              onClick={() => setModalita("manuale")}
            >
              Registrazione Manuale
            </button>
            <button
              className="btn btn-inserimento"
              type="button"
              onClick={() => setModalita("qrcode")}
            >
              Registrazione QrCode
            </button>
          </div>

          {modalita === "qrcode" && (
            <div className="form-section">
              <h3>Scansione QrCode</h3>
              <Scanner
                onScan={(result) => {
                  console.log("QrCode decodificato:", result[0]?.rawValue);
                  // Qui va la logica per gestire il risultato della scansione
                }}
                onError={(error) => {
                  console.error("Errore nella scansione QrCode:", error);
                }}
              />
            </div>
          )}

          {/* Messaggio di stato */}
          {uiState.status !== "idle" && uiState.status !== "success" && (
            <div
              className={`status-box status-${uiState.status}`}
              role="status"
            >
              {uiState.messaggio}
            </div>
          )}
          {modalita === "manuale" && (
            <form id="form-checkin" onSubmit={handleSubmit} noValidate>
              <fieldset className="form-section">
                <legend>Dati Pilota</legend>
                <div className="field-group">
                  <label htmlFor="pilota-nome">Nome *</label>
                  <input
                    id="pilota-nome"
                    type="text"
                    value={formData.nome}
                    onChange={(e) =>
                      setFormData({ ...formData, nome: e.target.value })
                    }
                    placeholder="Mario"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="pilota-cognome">Cognome *</label>
                  <input
                    id="pilota-cognome"
                    type="text"
                    value={formData.cognome}
                    onChange={(e) =>
                      setFormData({ ...formData, cognome: e.target.value })
                    }
                    placeholder="Rossi"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="pilota-licenza">Numero Licenza *</label>
                  <input
                    id="pilota-licenza"
                    type="text"
                    value={formData.numeroLicenza}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        numeroLicenza: e.target.value,
                      })
                    }
                    placeholder="es. 123456"
                  />
                </div>

                <div className="field-group">
                  <span className="label-heading">Ente Licenza *</span>
                  <div className="pill-group">
                    {(["FMI", "UISP"] as const).map((ente) => (
                      <label key={ente} className="pill">
                        <input
                          type="radio"
                          name="tipoLicenza"
                          value={ente}
                          checked={formData.tipoLicenza === ente}
                          onChange={() =>
                            setFormData({ ...formData, tipoLicenza: ente })
                          }
                        />
                        <span>{ente}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </fieldset>

              <fieldset className="form-section">
                <legend>Tracciato *</legend>
                <div className="pill-group">
                  {(
                    [
                      { value: "grande", label: "Pista Grande" },
                      { value: "minicross", label: "Minicross" },
                      { value: "enduro", label: "Enduro" },
                    ] as const
                  ).map((item) => (
                    <label key={item.value} className="pill">
                      <input
                        type="radio"
                        name="tracciato"
                        value={item.value}
                        checked={formData.tracciato === item.value}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            tracciato: item.value,
                            categoriaMini:
                              item.value === "minicross"
                                ? formData.categoriaMini
                                : "",
                          })
                        }
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Rendering condizionale React: appare solo se Minicross */}
              {formData.tracciato === "minicross" && (
                <fieldset className="form-section">
                  <legend>Cilindrata / Categoria Mini *</legend>
                  <div className="pill-group">
                    {(["under14", "65cc", "85cc"] as const).map((cat) => (
                      <label key={cat} className="pill">
                        <input
                          type="radio"
                          name="categoriaMini"
                          value={cat}
                          checked={formData.categoriaMini === cat}
                          onChange={() =>
                            setFormData({ ...formData, categoriaMini: cat })
                          }
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className="form-section">
                <legend>Agevolazioni</legend>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.isTesserato}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isTesserato: e.target.checked,
                        })
                      }
                    />
                    <span>Tesserato con noi</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.isDonna}
                      onChange={(e) =>
                        setFormData({ ...formData, isDonna: e.target.checked })
                      }
                    />
                    <span>Pilota Donna</span>
                  </label>
                </div>
              </fieldset>

              <fieldset className="form-section">
                <legend>Pranzo</legend>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.vuolePranzo}
                    onChange={(e) => {
                      const attivo = e.target.checked;
                      setFormData({
                        ...formData,
                        vuolePranzo: attivo,
                        pranzi: attivo
                          ? formData.pranzi
                          : { menuPrimo: 0, menuSecondo: 0, menuCompleto: 0 },
                      });
                    }}
                  />
                  Prenota pranzo
                </label>

                {formData.vuolePranzo && (
                  <div className="pranzi-grid">
                    <div className="pranzo-row">
                      <span>Menu Primo (5 €)</span>
                      <div className="pranzo-stepper">
                        <button
                          type="button"
                          className="btn-stepper"
                          disabled={formData.pranzi.menuPrimo === 0}
                          onClick={() => aggiornaPranzo("menuPrimo", -1)}
                        >
                          −
                        </button>
                        <span className="stepper-valore">
                          {formData.pranzi.menuPrimo}
                        </span>
                        <button
                          type="button"
                          className="btn-stepper"
                          onClick={() => aggiornaPranzo("menuPrimo", 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="pranzo-row">
                      <span>Menu Secondo (8 €)</span>
                      <div className="pranzo-stepper">
                        <button
                          type="button"
                          className="btn-stepper"
                          disabled={formData.pranzi.menuSecondo === 0}
                          onClick={() => aggiornaPranzo("menuSecondo", -1)}
                        >
                          −
                        </button>
                        <span className="stepper-valore">
                          {formData.pranzi.menuSecondo}
                        </span>
                        <button
                          type="button"
                          className="btn-stepper"
                          onClick={() => aggiornaPranzo("menuSecondo", 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="pranzo-row">
                      <span>Menu Completo (10 €)</span>
                      <div className="pranzo-stepper">
                        <button
                          type="button"
                          className="btn-stepper"
                          disabled={formData.pranzi.menuCompleto === 0}
                          onClick={() => aggiornaPranzo("menuCompleto", -1)}
                        >
                          −
                        </button>
                        <span className="stepper-valore">
                          {formData.pranzi.menuCompleto}
                        </span>
                        <button
                          type="button"
                          className="btn-stepper"
                          onClick={() => aggiornaPranzo("menuCompleto", 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </fieldset>

              <fieldset className="form-section">
                <legend>Parcheggio Paddock</legend>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={haVeicolo}
                    onChange={(e) => {
                      const attivo = e.target.checked;
                      setHaVeicolo(attivo);
                      // Se attiva la spunta preseleziona "auto", se la toglie azzera tutto
                      setVeicolo(attivo ? "auto" : "");
                    }}
                  />
                  <span>Parcheggia un veicolo?</span>
                </label>

                {haVeicolo && (
                  <div className="pill-group" style={{ marginTop: "0.75rem" }}>
                    {(
                      [
                        { value: "auto", label: "Auto (1 posto)" },
                        { value: "furgone", label: "Furgone (2 posti)" },
                        { value: "camper", label: "Camper (3 posti)" },
                      ] as const
                    ).map((item) => (
                      <label key={item.value} className="pill">
                        <input
                          type="radio"
                          name="veicolo"
                          value={item.value}
                          checked={veicolo === item.value}
                          onChange={() => setVeicolo(item.value)}
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>

              <button type="submit" className="btn btn-primary">
                Calcola Quota Ingresso
              </button>
            </form>
          )}

          {/* Riepilogo: appare solo nello stato success */}
          {uiState.status === "success" && (
            <section id="blocco-riepilogo" className="riepilogo-card">
              <h3>Riepilogo Quota Ingresso</h3>
              <p className="dettaglio-testo">
                {uiState.riepilogo.dettaglioApplicato}
              </p>
              <div className="totale-box">
                <span className="totale-label">Totale da versare:</span>
                <span className="totale-cifra">
                  {uiState.riepilogo.quotaTotale.toFixed(2)} €
                </span>
              </div>

              {ultimoPostoAssegnato && (
                <p className="dettaglio-testo">
                  <strong>
                    {isConfermato
                      ? "Posto Paddock assegnato:"
                      : "Posto Paddock previsto:"}
                  </strong>{" "}
                  {ultimoPostoAssegnato}
                </p>
              )}

              {!isConfermato ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleConfermaCheckIn}
                  >
                    Conferma Check-in
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleReset}
                  >
                    Annulla
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.print()}
                  >
                    Stampa Ricevuta
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setMostraInvio(!mostraInvio)}
                  >
                    Invia Ricevuta
                  </button>

                  {mostraInvio && (
                    <div className="azioni-invio">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleInviaRicevuta("whatsapp")}
                      >
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleInviaRicevuta("email")}
                      >
                        Email
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleReset}
                  >
                    Nuovo Check-in
                  </button>
                </>
              )}
            </section>
          )}
        </section>

        <div className="pannelli-toggle-bar">
          <button
            type="button"
            className="btn-toggle-pannello"
            onClick={() => setMostraStorico(!mostraStorico)}
          >
            {mostraStorico
              ? "Nascondi riepilogo"
              : `Riepilogo Piloti (${storico.length})`}
          </button>

          <button
            type="button"
            className="btn-toggle-pannello"
            onClick={() => setMostraCucina(!mostraCucina)}
          >
            {mostraCucina
              ? "Nascondi cucina"
              : `Cucina (${totalePiattiCucina})`}
          </button>

          <button
            type="button"
            className="btn-toggle-pannello"
            onClick={() => setMostraPaddock(!mostraPaddock)}
          >
            {mostraPaddock ? "Nascondi paddock" : "Paddock"}
          </button>
        </div>

        {mostraStorico && (
          <section className="storico-giornaliero">
            <div className="storico-header">
              <h2>Check-in di oggi ({storico.length})</h2>
              <p>
                <strong>Incasso totale:</strong> {incassoTotale} €
              </p>
            </div>

            <div className="storico-tracciati">
              <span className="tracciato-badge">
                Pista Grande: <strong>{conteggioTracciati.grande}</strong>
              </span>
              <span className="tracciato-badge">
                Minicross: <strong>{conteggioTracciati.minicross}</strong>
              </span>
              <span className="tracciato-badge">
                Enduro: <strong>{conteggioTracciati.enduro}</strong>
              </span>
            </div>

            {storico.length === 0 ? (
              <p>Nessun check-in confermato oggi.</p>
            ) : (
              <>
                <ul className="storico-lista">
                  {storico.map((item) => (
                    <li key={item.id} className="storico-item">
                      <div>
                        <span>
                          <strong>{item.orario}</strong> — {item.nome}{" "}
                          {item.cognome} ({item.tracciato})
                          {item.isTesserato && " • Socio"}
                          {item.isDonna && " • Donna"}
                        </span>
                        {item.postoPaddock && (
                          <span>
                            {" "}
                            • Paddock: <strong>{item.postoPaddock}</strong>
                          </span>
                        )}

                        {item.vuolePranzo &&
                          item.pranzi &&
                          (item.pranzi.menuPrimo > 0 ||
                            item.pranzi.menuSecondo > 0 ||
                            item.pranzi.menuCompleto > 0) && (
                            <div className="storico-pranzo">
                              <span>Pranzo:</span>
                              {item.pranzi.menuPrimo > 0 && (
                                <span className="badge-pranzo">
                                  {item.pranzi.menuPrimo}× Primo
                                </span>
                              )}
                              {item.pranzi.menuSecondo > 0 && (
                                <span className="badge-pranzo">
                                  {item.pranzi.menuSecondo}× Secondo
                                </span>
                              )}
                              {item.pranzi.menuCompleto > 0 && (
                                <span className="badge-pranzo">
                                  {item.pranzi.menuCompleto}× Completo
                                </span>
                              )}
                            </div>
                          )}
                      </div>

                      <div className="storico-item-azioni">
                        <strong>{item.quotaTotale} €</strong>
                        <button
                          type="button"
                          className="btn-elimina-singolo"
                          aria-label={`Elimina check-in di ${item.nome} ${item.cognome}`}
                          onClick={() =>
                            handleEliminaCheckIn(
                              item.id,
                              `${item.nome} ${item.cognome}`,
                              item.postoPaddock,
                            )
                          }
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSvuotaStorico}
                >
                  Svuota storico di oggi
                </button>
              </>
            )}
          </section>
        )}

        {mostraCucina && (
          <div className="cucina-box">
            <div className="cucina-header">
              <strong>Riepilogo Cucina</strong>
              <span className="cucina-totale">{totalePiattiCucina} totali</span>
            </div>

            <table className="cucina-table">
              <thead>
                <tr>
                  <th>Menu Primo</th>
                  <th>Menu Secondo</th>
                  <th>Menu Completo</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{totalePranzi.menuPrimo}</td>
                  <td>{totalePranzi.menuSecondo}</td>
                  <td>{totalePranzi.menuCompleto}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {mostraPaddock && (
          <section className="paddock-sezione">
            <div className="storico-header">
              <h2>Mappa Paddock</h2>
            </div>

            <div className="storico-tracciati">
              <span className="tracciato-badge">
                Auto libere: <strong>{postiLiberi.auto}</strong>
              </span>
              <span className="tracciato-badge">
                Furgoni liberi: <strong>{postiLiberi.furgone}</strong>
              </span>
              <span className="tracciato-badge">
                Camper liberi: <strong>{postiLiberi.camper}</strong>
              </span>
            </div>

            <PaddockMap griglia={griglia} />
          </section>
        )}
      </main>

      {/* Ricevuta di stampa: sempre sincronizzata con formData e uiState */}
      {uiState.status === "success" && (
        <div id="ricevuta-stampa" className="solo-stampa">
          <h2>Motocross Track</h2>
          <p className="sottotitolo">Ricevuta Check-in Giornaliero</p>
          <hr />
          <p>
            <strong>Pilota:</strong>{" "}
            <span>{`${formData.nome} ${formData.cognome}`.trim()}</span>
          </p>
          <p>
            <strong>Tracciato:</strong> <span>{formData.tracciato}</span>
          </p>
          <p>
            <strong>Affiliazione:</strong>{" "}
            <span>
              {formData.isTesserato
                ? `Tesserato (${formData.tipoLicenza})`
                : `Non tesserato (${formData.tipoLicenza})`}
            </span>
          </p>
          {formData.tracciato === "minicross" && formData.categoriaMini && (
            <p>
              <strong>Cilindrata:</strong> <span>{formData.categoriaMini}</span>
            </p>
          )}
          {formData.isDonna !== undefined && (
            <span>
              {formData.isDonna ? `Agevolazione pilota donna -5€` : null}
            </span>
          )}

          <hr />
          <h3>
            Totale Pagato:{" "}
            <span>€{uiState.riepilogo.quotaTotale.toFixed(2)}</span>
          </h3>
        </div>
      )}
    </>
  );
}
