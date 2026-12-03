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

## Cel shading in SVG

- **Contorno:** inchiostro nero, 4–5 unità, giunzioni arrotondate.
- **Due toni per forma:** riempimento con un gradiente lineare a stacco netto (due `stop` allo stesso `offset`, circa 0.6), ruotato di una ventina di gradi. La luce viene dall'alto a sinistra, l'ombra cade a destra.
- **Colore dell'ombra:** il colore base mescolato per il 30% con un viola scuro freddo, non con il nero.
- **Arti:** linee con estremità arrotondate disegnate tre volte: inchiostro (larghezza + 7), colore base, striscia d'ombra più stretta spostata verso destra.
- **Retino:** un motivo a puntini sulle ombre grandi (muri, tavoli) per l'effetto stampa.
- **Niente filtri SVG** su livelli grandi: sui telefoni rallentano.
- Le definizioni condivise (gradienti, motivi) stanno in un solo `<svg>` nascosto con larghezza e altezza zero, mai con `display: none`.

## Generatore di personaggi

Una funzione sola disegna tutti: festeggiato e figuranti cambiano per parametri.

- **Proporzioni:** figura alta circa 330 unità, testa grande (circa un quarto), origine ai piedi.
- **Ordine di disegno:** braccio dietro, gambe e scarpe, busto, gilet o giacca, testa, braccio davanti con l'oggetto in mano.
- **Braccia:** gruppi annidati (spalla, gomito) da ruotare con GSAP usando `svgOrigin`. L'oggetto in mano è figlio dell'avambraccio.
- **Testa:** due versioni pronte nello stesso personaggio, di tre quarti e di fronte, da alternare. Il verso sinistro si ottiene specchiando il gruppo.
- **Espressioni:** sopracciglia e bocca come parametri: neutro, sorriso, sorpreso, aggrottato, ghigno.
- **Parametri:** pelle, capelli (corti, lunghi, raccolti, calvo, ricci) e colore, baffi o barba, cappello, camicia, gilet, pantaloni o gonna, oggetto in mano, posa delle braccia.

### Il festeggiato

Coppola grigia a spina di pesce con visiera corta e bottoncino, camicia bianca con le maniche arrotolate, gilet scuro, spritz in mano. Colori di pelle, capelli e barba sono parametri in `config.js`, da regolare su di lui.

Serve in tre versioni: figura intera per il mirino, mezzo busto per il dossier e le miniscene, primissimo piano per il rientro nella lente.

### I figuranti (**Proposta**)

| Chi | Dove | Dettaglio |
|---|---|---|
| Cuoco | Alla griglia, a sinistra | Cappello da cuoco, pinze, fumo |
| Signora | Al centro | Cappello di paglia, vestito rosso, calice |
| Signore calvo | Accanto a lei | Occhiali, gesticola |
| Cameriere | Al centro | Gilet nero, papillon, vassoio di spritz |
| Ragazzo | Verso destra | Berretto con visiera, scatta una foto |
| Nonna | Seduta a destra | Capelli raccolti, viola |
| Uomo col borsalino | Sul balcone | Legge il giornale |

Il festeggiato sta a destra, vicino al tavolo della torta e ai palloncini "3" e "0".

## La scena del mirino

- Mondo di circa 2400×1400 unità. La lente ne mostra un cerchio di circa 520 unità di diametro.
- Tre livelli che scorrono a velocità diverse: lontano (cielo, colline, campanile) a 0,5; mezzo (facciata, terrazza, personaggi) a 1; vicino (rami e ringhiera scuri) a 1,3.
- Sopra la lente: reticolo sottile con tacche, vignettatura ai bordi, distanza in metri.
- I figuranti hanno piccoli movimenti in ciclo: un sorso, un gesto, un dondolio.

## Movimento

- I movimenti rispondono a un gesto: aprire la busta, scegliere una carta, sparare.
- Un impatto è fatto di più segnali piccoli lanciati insieme entro un decimo di secondo: suono, lampo, tremolio, scritta.
- Fermo immagine sotto 0,15 secondi, tremolio breve. Con "riduci movimento" restano solo dissolvenze.
