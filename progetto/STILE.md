# Stile

Direzione: **dossier ministeriale italiano più fumetto nero tascabile.** Una scrivania verde bottiglia, una cartellina manila, fogli battuti a macchina con timbri viola da ufficio. Dentro le scene, personaggi a tinte piatte con contorno d'inchiostro spesso. Tutto il resto resta sobrio: l'unico momento rumoroso è il colpo finale.

Queste scelte sono una proposta di partenza. I colori e i caratteri sono già in `docs/css/style.css`.

## Colori

| Nome | Valore | Uso |
|---|---|---|
| Inchiostro | `#000000` | Contorni, testo |
| Scrivania | `#0F3B33` | Sfondo, corpo del mirino |
| Manila | `#D9AA52` | Cartellina, busta, dorso delle carte (ombra `#B8862F`) |
| Carta | `#E9EDE4` | Fogli del dossier, invito |
| Timbro | `#5B3FA6` | Timbri d'ufficio, righe della carta |
| Segnale | `#E0281E` | "Top secret", reticolo agganciato, pulsante "Spara" |
| Giallo | `#F2B705` | Scritta "BANG", accenti nelle scene |

Scene all'aperto, a mezzogiorno: cielo `#7CC6D6`, muro `#E9A15B`, persiane `#1F6F5C`, tenda a righe rosse e bianche.

## Caratteri

- **Special Elite**: tutto ciò che è battuto a macchina, cioè dossier, didascalie, pulsanti.
- **Bowlby One**: titoli grossi, timbri, il "30", "BANG".

Due famiglie e basta. I file sono in `docs/fonts/` con le loro licenze.

## Impaginazione

- Una colonna larga al massimo 480 px, centrata sulla scrivania. Su computer si vede come un telefono al centro.
- Testo del dossier allineato a sinistra. I timbri sono ruotati di pochi gradi e possono sovrapporsi al testo.
- Una schermata alla volta, alta `100dvh`, senza scorrimento.

## Cel shading in 3D

Decisione del festeggiato (dicembre 2026): **3D vero con cel shading**, non più finto 2D in SVG. La libreria è Three.js r170, in `docs/vendor/`.

- **Toni netti:** `MeshToonMaterial` con una sfumatura a tre gradini (ombra, mezzo tono, luce) senza interpolazione. È in `docs/js/tre.js` (`toon()`).
- **Contorno d'inchiostro:** la stessa geometria, facce posteriori, gonfiata lungo le normali di uno spessore costante in pixel (`matContorno`). Spessore: 2,1 px per densità dello schermo.
- **Luce:** un sole caldo da sinistra in alto e una luce d'ambiente forte: ombre leggibili ma mai nere. Niente ombre proiettate: sotto i personaggi c'è un disco viola trasparente.
- **Niente texture fotografiche.** I vestiti del busto, le righe della tenda e i numeri dei palloncini sono dipinti in codice su una tela 2D.

## Generatore di personaggi

Un solo generatore (`docs/js/pupazzo.js`, `creaPersonaggio`) disegna il festeggiato e i figuranti con primitive (sfere, cilindri rastremati, capsule). Cambiano per parametri: pelle, capelli, barba, cappello, occhiali, camicia, gilet, giacca, papillon, grembiule, gonna, altezza, posa, espressione.

Proporzioni: circa 1,8 m, testa leggermente grande (scala 1,16), arti rastremati con le giunture a sfera. Espressioni pronte: neutro, sorriso, sorpreso, aggrottato, ghigno, beato.

### Il festeggiato

Coppola grigia a spina di pesce, barba corta, camicia bianca con le maniche arrotolate, gilet scuro, spritz in mano. Colori in `config.js` (`bersaglio.aspetto`). La coppola è un berretto piatto generico: nessun riferimento a serie TV.

### I figuranti

Il cuoco alla griglia, la signora col cappello di paglia, il signore calvo con gli occhiali, un cameriere col vassoio, il ragazzo col telefono, la nonna seduta, l'uomo col borsalino sul balcone.

### Sostituirli con modelli propri

Personaggi, oggetti e scenografia sono voci sostituibili con file `.glb`: vedi `progetto/MODELLI.md`.

## La scena

La terrazza di un locale a mezzogiorno (`docs/js/mondo.js`): facciata arancione con le persiane verdi, tenda a righe bianche e rosse, festoni, tavoli rotondi, griglia che fuma, tavolo della torta con i regali, palloncini "3" e "0", cipressi, colline e campanile sullo sfondo. Dal tetto, fronde scure vicino all'obiettivo danno profondità.

## Movimento

- Le sequenze sono timeline GSAP; i personaggi in codice si muovono ruotando le giunture, quelli esterni con le loro clip (`docs/js/attori.js`).
- Colpi: scossa a "trauma" (i colpi si sommano, l'ampiezza è il quadrato), fermo immagine di 70–100 ms, lampo bianco breve.
- Con `prefers-reduced-motion`: niente scossa, niente lampi, niente fermo immagine, niente ondeggiamento del mirino, niente movimenti d'attesa. La storia resta la stessa.
