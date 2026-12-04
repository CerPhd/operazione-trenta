# Stile

Direzione: **ricevimento di mezzanotte, da film di spie.** Blu notte, avorio e ottone; una busta nera chiusa con la ceralacca, un fascicolo battuto a macchina, una festa in abito da sera illuminata solo dalle sue lampade. Dentro le scene, personaggi a tinte piatte con contorno d'inchiostro. Tutto resta sobrio: l'unico momento rumoroso è il colpo finale.

L'ha chiesto il festeggiato (dicembre 2026): più scuro, più elegante, di sera. Colori e caratteri sono in `docs/css/style.css`.

## Colori

| Nome | Valore | Uso |
|---|---|---|
| Inchiostro | `#0a0e17` | Contorni, testo sui fogli |
| Notte | `#0c1524` | Sfondo delle schermate |
| Abisso | `#05080f` | Ombre, fondo del mirino |
| Avorio | `#efe6d2` | Fogli del dossier, invito, testo sullo scuro |
| Ottone | `#c9a55c` | Filetti, etichette, bordi dei pulsanti (chiaro: Oro `#e2bd6a`) |
| Timbro | `#1f2c4d` | Timbri d'ufficio |
| Ceralacca | `#c8262e` | Sigillo, "Urgente", reticolo agganciato, pulsante "Spara", abito della dama |

Nella scena: cielo `#0a1222`, luce delle lampade `#ffc46b`, sagome lontane `#0a1324`.

## Caratteri

- **Gloock**: titoli, il "30", i numeri dei palloncini, "BANG". Un serif da locandina, ad alto contrasto.
- **Special Elite**: tutto ciò che è battuto a macchina, cioè dossier, didascalie, pulsanti.

Due famiglie e basta. I file sono in `docs/fonts/` con le loro licenze.

## Impaginazione

- Una colonna larga al massimo 480 px, centrata. Su computer si vede come un telefono al centro.
- Testo del dossier allineato a sinistra. I timbri sono ruotati di pochi gradi e possono sovrapporsi al testo.
- Una schermata alla volta, alta `100dvh`, senza scorrimento.

## Cel shading in 3D

Decisione del festeggiato: **3D vero con cel shading**, non finto 2D. La libreria è Three.js r170, in `docs/vendor/`.

- **Toni netti:** `MeshToonMaterial` con una sfumatura a tre gradini (ombra, mezzo tono, luce) senza interpolazione. È in `docs/js/tre.js` (`toon()`).
- **Contorno d'inchiostro:** la stessa geometria, facce posteriori, gonfiata lungo le normali di uno spessore costante in pixel (`matContorno`).
- **Niente texture fotografiche.** I vestiti del busto, i pavimenti e i numeri dei palloncini sono dipinti in codice su una tela 2D.
- Niente ombre proiettate: sotto i personaggi c'è un disco scuro trasparente.

## La luce

È sera, e la luce è il soggetto (`docs/js/mondo.js`).

- **Base:** un chiarore blu dal cielo (`HemisphereLight`) e uno caldo, di fronte, che tiene leggibili i visi (`DirectionalLight`). Sono in `luciDiSera()`.
- **Lampade vere:** poche `PointLight` calde, senza ombre, messe dove nella scena c'è una lampada (`luci` in ogni disposizione). Vicino alla griglia una luce arancione che tremola come la brace.
- **Aloni:** ogni lampadina, candela e lampada ha un alone additivo (`creaBagliori()`). Le lampadine delle luminarie respirano piano, candele e brace tremolano. Con "riduci movimento" restano ferme.
- **Regia:** allo sparo le luci sussultano due volte (`mondo.sussulto()`); nel primo piano la festa va in penombra e resta un faro dall'alto sul festeggiato (`mondo.faroSu()`). Con "riduci movimento" il sussulto non c'è e la penombra arriva senza transizione.
- **Misura:** non c'è tone mapping. La somma delle luci su una superficie chiara deve restare sotto 1,1 circa, altrimenti l'avorio brucia.

## Generatore di personaggi

Un solo generatore (`docs/js/pupazzo.js`, `creaPersonaggio`) disegna il festeggiato, la dama e gli invitati con primitive (sfere, cilindri rastremati, capsule). Cambiano per parametri: pelle, capelli, barba, cappello, occhiali, camicia, gilet, giacca, papillon, grembiule, gonna (corta o lunga da sera, anche senza spalline), collana, orecchini, ciglia, rossetto, altezza, posa, espressione.

Proporzioni: circa 1,8 m, testa leggermente grande (scala 1,16), arti rastremati con le giunture a sfera. Espressioni pronte: neutro, sorriso, sorpreso, aggrottato, ghigno, beato.

### Il festeggiato

Coppola grigia a spina di pesce, barba corta, camicia bianca con le maniche arrotolate, gilet scuro, spritz in mano. Colori in `config.js` (`bersaglio.aspetto`). La coppola è un berretto piatto generico: nessun riferimento a serie TV.

### La dama

La ragazza del festeggiato, al suo fianco accanto alla torta: abito lungo senza spalline color ceralacca, capelli lunghi a onde con la riga di lato, collana e orecchini d'oro, flute in mano. Nel mirino compare come "Civile: la sua dama". Colori e acconciatura in `config.js` (`dama.aspetto`). Nessun nome: la pagina è pubblica.

### Gli invitati

Il cuoco alla griglia, la signora in abito lungo verde smeraldo, il signore calvo in smoking, il ragazzo col telefono, l'uomo col borsalino che legge il giornale in disparte.

### Sostituirli con modelli propri

Personaggi, oggetti e scenografia sono voci sostituibili con file `.glb`: vedi `progetto/MODELLI.md`.

## La scena

Il ricevimento sulla terrazza di un locale, di sera (`docs/js/mondo.js`). L'edificio è un modello esterno (`scena.locale` in `modelli.js`): la festa sta sulla sua terrazza in alto. Fili di lampadine tesi da un palo all'altro, lampade a stelo, tavoli rotondi con la tovaglia avorio, una candela e le rose, griglia che fuma, tavolo della torta con i regali, palloncini "3" oro e "0" ceralacca. Intorno: cielo stellato con la luna, sagome di alberi e colline, le luci di un paese, il palazzo di fronte con qualche finestra accesa. Dal tetto, fronde nere vicino all'obiettivo danno profondità.

Senza l'edificio esterno resta la versione disegnata in codice: la facciata di un albergo con le finestre illuminate e una tenda a righe nere e avorio.

## Movimento

- Le sequenze sono timeline GSAP; i personaggi in codice si muovono ruotando le giunture, quelli esterni con le loro clip (`docs/js/attori.js`).
- Colpi: scossa a "trauma" (i colpi si sommano, l'ampiezza è il quadrato), fermo immagine di 70–100 ms, lampo bianco breve.
- Con `prefers-reduced-motion`: niente scossa, niente lampi, niente fermo immagine, niente ondeggiamento del mirino, niente movimenti d'attesa, luci ferme. La storia resta la stessa.
