import { useState, type SubmitEvent } from "react";
import {
  type PilotaFormDto,
  type PilotaValidato,
  type CheckInUiState,
} from "./types";
import { calcolaQuota } from "./pricing";
import { Scanner } from "@yudiel/react-qr-scanner";

const INITIAL_FORM: PilotaFormDto = {
  nome: "",
  cognome: "",
  numeroLicenza: "",
  tipoLicenza: "",
  tracciato: "",
  categoriaMini: "",
  isTesserato: false,
  isDonna: false,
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
    },
  };
}

export default function App() {
  const [modalita, setModalita] = useState<"manuale" | "qrcode" | null>(null);
  const [formData, setFormData] = useState<PilotaFormDto>(INITIAL_FORM);
  const [uiState, setUiState] = useState<CheckInUiState>({ status: "idle" });
  const [mostraInvio, setMostraInvio] = useState(false);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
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
  };

  const handleReset = () => {
    const confermato = window.confirm(
      "Vuoi davvero azzerare i dati e iniziare un nuovo check-in?",
    );

    if (confermato) {
      setFormData(INITIAL_FORM);
      setUiState({ status: "idle" });
      setMostraInvio(false);
    }
  };

  const generaTestoRicevuta = () => {
    if (uiState.status !== "success") return "";

    return `Motocross Track - Ricevuta Check-in
Pilota: ${formData.nome} ${formData.cognome}
Tracciato: ${formData.tracciato}
Membro: ${formData.isTesserato ? "Sì" : "No"} (${formData.tipoLicenza})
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
                  // Qui aggiungi la logica per gestire il risultato della scansione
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

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.print()}
              >
                Stampa Ricevuta Check-in
              </button>

              {/* 1. Bottone che apre/chiude le scelte di invio */}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMostraInvio(!mostraInvio)}
              >
                Invia Ricevuta
              </button>

              {/* 2. Blocco nascosto: appare solo quando mostraInvio è true */}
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

              {/* Qui sotto lasci il tuo bottone di Reset / Nuovo Check-in */}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
              >
                Nuovo Check-in
              </button>
            </section>
          )}
        </section>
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
