// Dati dell'evento e del bersaglio.
// È l'unico file da toccare per cambiare testi e dati dell'invito.
// Se cambi data, ora o luogo, aggiorna anche ../evento.ics.
// I campi lasciati vuoti non vengono mostrati.

export const CONFIG = {
  // Il minigioco in pixel art che si gioca mentre si scaricano i modelli: si spara ai numeri dall'1 al 29.
  // Per usare disegni tuoi metti i PNG in img/minigioco/ e scrivi qui il percorso, per esempio
  // palloncino: "img/minigioco/palloncino.png". Vuoto = i disegni del gioco. Disegnali a pixel veri:
  // festeggiato 14x24 senza braccia (il braccio con la pistola lo aggiunge il gioco), palloncino 13x16,
  // bottiglia 9x22, bersaglio 15x15. Il numero si scrive da solo al centro. Sfondo trasparente.
  minigioco: {
    sprite: { festeggiato: "", palloncino: "", bottiglia: "", bersaglio: "" },
  },

  bersaglio: {
    // Come compare nel dossier, alla voce "Nome obiettivo".
    nome: "James Ceriola",
    eta: "29 anni e 364 giorni",
    ordine: "Non deve arrivare a 30.",
    segni: "smoking, papillon, spritz in mano. Mai senza la sua bond girl.",
    // Percorso di una foto vera per il dossier, per esempio "img/ritratto.jpg".
    // Vuoto = ritratto illustrato. La pagina è pubblica: decidilo tu.
    foto: "",
    // Aspetto del personaggio illustrato.
    aspetto: {
      pelle: "#E8B48C",
      capelli: "#2B2118",
      barba: "corta", // "nessuna" | "corta" | "baffi"
      coppola: "#7C7F86",
      gilet: "#23262B",
    },
  },

  // La dama del festeggiato: gli sta accanto in abito da sera, col calice in mano.
  // Cambia i colori per farla somigliare. La pagina è pubblica: niente nomi.
  dama: {
    aspetto: {
      pelle: "#E8B48C",
      capelli: "#2B2118",
      acconciatura: "onde", // "onde" | "lunghi" | "raccolti" | "corti" | "ricci"
      abito: "#c8262e",
      rossetto: "#b3202c",
    },
  },

  evento: {
    titolo: "Operazione Trenta",
    giorno: "Domenica 13 dicembre 2026",
    ora: "12:00",
    luogo: "Beef Minimal",
    indirizzo: "Località Il Porto 13, 00065 Fiano Romano (RM)",
    mappa: "https://www.google.com/maps/search/?api=1&query=Beef+Minimal+Fiano+Romano",
    calendario: "evento.ics",
  },

  // La conferma in fondo all'invito: nome, se viene, in quanti e le allergie finiscono in un modulo
  // Google, da cui scarichi tutte le risposte in CSV. `modulo` è l'indirizzo del modulo che finisce
  // con /formResponse, `campi` i codici "entry.…" delle quattro domande (risposta breve). Le risposte
  // restano nel tuo account Google, non nel sito. Senza modulo la conferma non compare.
  // `aChi` ed `entro` compaiono sotto la domanda: "Conferma a Luca entro il 6 dicembre."
  rsvp: {
    aChi: "",
    entro: "",
    modulo: "https://docs.google.com/forms/d/e/1FAIpQLScUl60dwlToVEroPjW60F1KC0J-krQtDf4nSXaim21wVE0NZQ/formResponse",
    campi: { nome: "entry.2068542787", presenza: "entry.890162476", persone: "entry.1841486541", allergie: "entry.1223249151" },
  },

  dressCode: "",

  // Il colpo finale. Vuoto = animazione del tappo di spumante.
  // Se metti il percorso di un video (per esempio "video/colpo.mp4"), dopo
  // "Cercavi me?" parte quello. La pagina è pubblica: decidilo tu.
  colpo: {
    video: "",
  },
};
