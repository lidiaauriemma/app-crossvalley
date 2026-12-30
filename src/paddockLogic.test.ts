import { describe, it, expect } from "vitest";
import {
  creaGrigliaVuota,
  assegnaPosto,
  liberaPosti,
  contaPostiLiberi,
} from "./paddockLogic";

describe("Logica Paddock", () => {
  // Test 1: verifica la situazione iniziale a griglia vuota
  it("conta correttamente tutti i posti liberi su una griglia vuota", () => {
    const griglia = creaGrigliaVuota();

    const liberi = contaPostiLiberi(griglia);

    expect(liberi.auto).toBe(24);
    expect(liberi.furgone).toBe(12);
    expect(liberi.camper).toBe(8);
  });

  // Test 2: verifica l'assegnazione di un furgone (2 caselle consecutive)
  it("assegna 2 posti consecutivi a un furgone e aggiorna il conteggio", () => {
    const griglia = creaGrigliaVuota();

    const risultato = assegnaPosto(griglia, "furgone", "Rossi");

    expect(risultato.riuscito).toBe(true);
    expect(risultato.postiAssegnati.length).toBe(2);
    expect(contaPostiLiberi(risultato.nuovaGriglia).furgone).toBe(11);
  });

  // Test 3: verifica che liberare i posti li renda di nuovo disponibili
  it("libera i posti occupati e li rende di nuovo disponibili", () => {
    const griglia = creaGrigliaVuota();
    const risultato = assegnaPosto(griglia, "furgone", "Rossi");

    const postiDaLiberare = risultato.postiAssegnati.join(" + ");
    const grigliaLiberata = liberaPosti(
      risultato.nuovaGriglia,
      postiDaLiberare,
    );

    expect(contaPostiLiberi(grigliaLiberata).furgone).toBe(12);
  });

  // Test 4: verifica il comportamento quando una zona è al completo
  it("restituisce riuscito: false quando la zona camper è al completo", () => {
    let griglia = creaGrigliaVuota();

    // Riempiamo tutti gli 8 posti camper disponibili
    for (let i = 1; i <= 8; i++) {
      const res = assegnaPosto(griglia, "camper", `Pilota ${i}`);
      expect(res.riuscito).toBe(true);
      griglia = res.nuovaGriglia;
    }

    // Ora arriva il 9° camper: non deve trovare posto
    const nonoCamper = assegnaPosto(griglia, "camper", "Pilota Extra");

    expect(nonoCamper.riuscito).toBe(false);
    expect(nonoCamper.postiAssegnati.length).toBe(0);
    expect(contaPostiLiberi(griglia).camper).toBe(0);
  });
});
