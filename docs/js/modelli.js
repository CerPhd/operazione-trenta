// Modelli 3D esterni. È l'unico file da toccare per sostituire un personaggio,
// un oggetto o tutta la scenografia con un modello tuo.
//
// Ogni voce è `null` (resta la versione disegnata in codice) oppure il nome di un
// file .glb dentro docs/modelli/, oppure un oggetto con le opzioni:
//
//   bersaglio: {
//     file: "bersaglio.glb",
//     altezza: 1.8,        // metri: il modello viene scalato e appoggiato a terra
//     giraY: 0,            // radianti: usalo se il modello non guarda verso +Z
//     stile: "toon",       // "toon" = toni netti come il resto; "originale" = materiali del file
//     contorno: true,      // bordo d'inchiostro (vuole normali morbide)
//     testaY: 1.66,        // metri da terra al centro del viso: dove guardano mirino e primo piano
//     clip: { fermo: "Idle", schiva: "Crouch", cammina: "Walk", punta: "Aim", spavento: "Jump" },
//     ossa: { testa: "Head", manoDx: "RightHand", manoSx: "LeftHand" },
//     morph: { sorriso: "Smile", sorpreso: "Surprised", aggrottato: "Angry", ghigno: "Smirk" },
//   }
//
// `clip`, `ossa` e `morph` sono facoltativi: se mancano il gioco li cerca da solo
// con i nomi più comuni e, se non li trova, ripiega su movimenti semplici.
// Il contratto completo è in progetto/MODELLI.md.

export const MODELLI = {
  cartella: "modelli/",

  personaggi: {
    bersaglio: null,
    cuoco: null,
    signora: null,
    calvo: null,
    cameriere: null,
    ragazzo: null,
    nonna: null,
    borsalino: null,
  },

  // Oggetti in mano (origine nel punto di presa, asse verso l'alto) e arredi (origine a terra).
  oggetti: {
    spritz: null,
    calice: null,
    bottiglia: null, // in piedi, origine alla base; il tappo è un nodo chiamato "tappo"
    vassoio: null,
    pinze: null,
    telefono: null,
    giornale: null,
    pistola: null, // punta verso -Z, origine sopra l'impugnatura
    coperchio: null, // il coperchio di metallo sul vassoio dell'infiltrato: origine al centro della base
    mano: null, // mano destra chiusa: origine al centro della presa, avambraccio verso +Z
    tavolo: null,
    vaso: null,
    griglia: null,
    tavoloTorta: null,
    sedia: null,
    cipresso: null,
    palloncino3: null, // origine al centro del pallone
    palloncino0: null,
  },

  // Tutta la scenografia in un file solo: sostituisce terrazza, locale, tenda,
  // arredi e sfondo. Personaggi, palloncini e oggetti in mano restano voci a parte.
  scena: {
    ambiente: null,
  },
};
