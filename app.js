let sceltaTracciato = "";
let isSocio = false;
let nomeMotoclub = "";
let categoriaSelezionata = "";
let cilindrataSelezionata = "";
let riepilogo = "";

// 1. Seleziono gli elementi HTML che mi servono
const btnPista = document.getElementById("btnPista");
const btnEnduro = document.getElementById("btnEnduro");

const bloccoTracciato = document.getElementById("blocco-tracciato");
const bloccoSocio = document.getElementById("blocco-socio");

const btnMotoclub = document.getElementById("btnMotoclub");
const bloccoMotoclub = document.getElementById("blocco-motoclub");

const bloccoCategoria = document.getElementById("blocco-categoria");
const bloccoMini = document.getElementById("blocco-mini");

const btnDonna = document.getElementById("btnDonna");
const btnUomo = document.getElementById("btnUomo");

const btnMini = document.getElementById("btnMini");
const btnMini65 = document.getElementById("btnMini65");
const btnMini85 = document.getElementById("btnMini85");

const btnRefresh = document.getElementById("btnRefresh");

const bloccoTotale = document.getElementById("blocco-totale");

// Quando clicco "Pista"
btnPista.addEventListener("click", function () {
  sceltaTracciato = "pista"; // Salvo la scelta nella memoria
  bloccoTracciato.classList.add("nascosto"); // Nascondo la domanda attuale
  bloccoSocio.classList.remove("nascosto"); // Faccio apparire la domanda sui soci
});

// Quando clicco "Enduro"
btnEnduro.addEventListener("click", function () {
  sceltaTracciato = "enduro"; // Salvo la scelta nella memoria
  bloccoTracciato.classList.add("nascosto"); // Nascondo la domanda attuale

  document.getElementById("total").textContent = "15";
  document.getElementById("blocco-totale").classList.remove("nascosto"); // Faccio apparire il totale
});

// Quando clicco "Sì" (socio)
btnSocio.addEventListener("click", function () {
  isSocio = true; // Salvo la scelta nella memoria
  bloccoSocio.classList.add("nascosto"); // Nascondo la domanda attuale
  document.getElementById("blocco-categoria").classList.remove("nascosto"); // Faccio apparire la domanda sulla categoria
});
// Quando clicco "No" (non socio)
btnNonSocio.addEventListener("click", function () {
  isSocio = false; // Salvo la scelta nella memoria
  bloccoSocio.classList.add("nascosto"); // Nascondo la domanda attuale
  document.getElementById("blocco-motoclub").classList.remove("nascosto"); // Faccio apparire la domanda sul motoclub
});
// Quando clicco Conferma sul motoclub
btnMotoclub.addEventListener("click", function () {
  nomeMotoclub = document.getElementById("motoclub").value;

  bloccoMotoclub.classList.add("nascosto"); // Nascondo la domanda attuale
  document.getElementById("blocco-categoria").classList.remove("nascosto"); // Faccio apparire la domanda sulla categoria
});
btnDonna.addEventListener("click", function () {
  categoriaSelezionata = "donna";
  bloccoCategoria.classList.add("nascosto");

  document.getElementById("total").textContent = "25";
  aggiornaRiepilogo();
  document.getElementById("blocco-totale").classList.remove("nascosto");
});
btnUomo.addEventListener("click", function () {
  categoriaSelezionata = "uomo";
  bloccoCategoria.classList.add("nascosto");

  if (isSocio == false) {
    document.getElementById("total").textContent = "30";
  } else {
    document.getElementById("total").textContent = "25";
  }
  aggiornaRiepilogo();
  document.getElementById("blocco-totale").classList.remove("nascosto");
});

btnMini.addEventListener("click", function () {
  categoriaSelezionata = "mini";
  bloccoCategoria.classList.add("nascosto"); // Nascondo Uomo/Donna/Mini
  document.getElementById("blocco-mini").classList.remove("nascosto"); // Mostro 65cc/85cc
});

btnMini65.addEventListener("click", function () {
  categoriaSelezionata = "mini65";
  bloccoMini.classList.add("nascosto");

  if (isSocio === true) {
    document.getElementById("total").textContent = "10";
  } else if (isSocio === false) {
    document.getElementById("total").textContent = "25";
  }
  aggiornaRiepilogo();
  document.getElementById("blocco-totale").classList.remove("nascosto");
});

btnMini85.addEventListener("click", function () {
  categoriaSelezionata = "mini85";
  bloccoMini.classList.add("nascosto");

  if (isSocio === true) {
    document.getElementById("total").textContent = "30";
  } else if (isSocio === false) {
    document.getElementById("total").textContent = "25";
  }
  aggiornaRiepilogo();
  document.getElementById("blocco-totale").classList.remove("nascosto");
  document.getElementById("btnRefresh").classList.remove("nascosto");
});

btnRefresh.addEventListener("click", function () {
  bloccoTotale.classList.add("nascosto");
  document.getElementById("blocco-tracciato").classList.remove("nascosto");
});

function aggiornaRiepilogo() {
  document.getElementById("riepilogoTracciato").textContent = sceltaTracciato;
  document.getElementById("riepilogoMotoclub").textContent = nomeMotoclub;
  document.getElementById("riepilogoCategoria").textContent =
    categoriaSelezionata;
  document.getElementById("riepilogoCilindrata").textContent =
    cilindrataSelezionata;
}

const rigaSocio = document.getElementById("riepilogoSocio");

if (isSocio === true) {
  rigaSocio.textContent = "Socio, MotoClub di Castellarano";
} else {
  // Se non socio, mostra solo il nome digitato (o un valore di default se vuoto)
  rigaSocio.textContent = nomeMotoclub
    ? nomeMotoclub
    : "Non socio (nessun motoclub)";
}

/*

sono arrivata qui, devo risolvere il problema del motoclub perche
non esce socio castellarano, ma solo la scritta del non socio

non voglio vedere a schermo le opzioni che non sono rilevanti 
(es cilindrata se adulto)
*/
