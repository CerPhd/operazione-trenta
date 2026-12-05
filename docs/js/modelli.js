// Modelli 3D esterni. È l'unico file da toccare per sostituire un personaggio,
// un oggetto o tutta la scenografia con un modello tuo.
//
// Ogni voce è `null` (resta la versione disegnata in codice) oppure il nome di un
// file .glb dentro docs/modelli/, oppure un oggetto con le opzioni:
//
//   bersaglio: "bersaglio.glb",
//   bersaglio: { file: "bersaglio.glb", altezza: 1.8, giraY: 3.1416, testaY: 1.66 },
//
// Ogni voce sta tutta su una riga, con le virgolette doppie e la virgola in fondo:
// il provino (strumenti/provino.html) la riscrive così, e se la trova spezzata su
// più righe non riesce più a cambiarla. Le opzioni:
//
//   altezza: 1.8         metri: il modello viene scalato a quell'altezza (i personaggi anche appoggiati a terra)
//   giraY: 3.1416        radianti: usalo se il modello non guarda verso +Z
//   stile: "originale"   tiene i materiali del file; senza, toni netti come il resto
//   contorno: false      toglie il bordo d'inchiostro (che vuole normali morbide)
//   testaY: 1.66         metri da terra al centro del viso: dove guardano mirino e primo piano
//   clip: { fermo: "Idle", schiva: "Crouch", cammina: "Walk", punta: "Aim", spavento: "Jump" }
//   ossa: { testa: "Head", manoDx: "RightHand", manoSx: "LeftHand" }
//   morph: { sorriso: "Smile", sorpreso: "Surprised", aggrottato: "Angry", ghigno: "Smirk" }
//
// `clip`, `ossa` e `morph` sono facoltativi: se mancano il gioco li cerca da solo
// con i nomi più comuni e, se non li trova, ripiega su movimenti semplici.
// Il contratto completo è in progetto/MODELLI.md.

export const MODELLI = {
  cartella: "modelli/",

  personaggi: {
    bersaglio: { file: "bersaglio-meshy.glb", altezza: 1.8, attesa: 45, stile: "originale", contorno: false, occhiali: { y: 0.0775, scala: 0.85 }, clip: { fermo: "fermo", schiva: "schiva", cammina: "cammina", punta: "punta" } },
    dama: { file: "dama-meshy.glb", altezza: 1.68, stile: "originale", contorno: false, clip: { fermo: "ride" } },
    cuoco: { file: "cuoco-mixamo.glb", altezza: 1.8, stile: "originale", contorno: false },
    signora: { file: "signora-mixamo.glb", altezza: 1.7, stile: "originale", contorno: false },
    calvo: { file: "calvo-mixamo.glb", altezza: 1.8, stile: "originale", contorno: false },
    ragazzo: { file: "ragazzo-mixamo.glb", altezza: 1.72, stile: "originale", contorno: false },
    borsalino: { file: "borsalino-mixamo.glb", altezza: 1.75, stile: "originale", contorno: false },
  },

  // Oggetti in mano (origine dove li regge la mano, asse verso l'alto: per bicchieri e bottiglia è la base)
  // e arredi (origine a terra).
  oggetti: {
    spritz: null,
    occhiali: { file: "occhiali.glb", stile: "originale", contorno: false }, // per chi ha `occhiali` nella voce: origine al centro delle lenti, sul davanti
    calice: null,
    bottiglia: null, // in piedi, origine alla base; il tappo è un nodo a parte con "tappo" nel nome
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
    lampada: null, // lampada a stelo: origine a terra
    cipresso: null,
    palloncino3: null, // origine al centro del pallone
    palloncino0: null,
  },

  // Tutta la scenografia in un file solo: sostituisce terrazza, locale, tenda,
  // arredi e sfondo. Personaggi, palloncini e oggetti in mano restano voci a parte.
  //
  // `locale` è solo l'edificio: prende il posto del locale e della tenda, mentre arredi, invitati e sfondo
  // restano quelli del gioco. Se il file ha un nodo vuoto chiamato "terrazza", la festa si tiene lì sopra.
  scena: {
    ambiente: null,
    locale: "galleria.glb",
  },
};
