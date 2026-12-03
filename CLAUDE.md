# Operazione Trenta

Invito interattivo per un 30° compleanno a tema spia. È una pagina web che gli invitati aprono dal telefono con un link mandato su WhatsApp: fanno il sicario, la missione fallisce e alla fine compare l'invito. Dura meno di un minuto.

**Stato:** struttura pronta, gioco ancora da costruire. L'ordine dei lavori è in `progetto/DA-FARE.md`.

## Leggi prima di scrivere codice

- `progetto/SPEC.md`: flusso, schermate, comportamento. Separa ciò che è deciso da ciò che è solo proposto.
- `progetto/STILE.md`: palette, caratteri, regole per disegnare personaggi e scene.
- `progetto/DA-FARE.md`: ordine dei lavori e domande aperte per il festeggiato.

## Regole del progetto

- Il sito è la cartella `docs/` e nient'altro. GitHub Pages pubblica `main:/docs`.
- Niente build, niente framework, niente motore di gioco: HTML, CSS e moduli JavaScript. Unica libreria: GSAP, già in `docs/vendor/gsap.min.js` (variabile globale `gsap`).
- Finto 2D con look cel-shaded. Niente Three.js o WebGL.
- Prima il telefono: verticale, comandi col pollice, altezza `100dvh`, aree di tocco di almeno 44 px. Deve funzionare nel browser interno di WhatsApp su iPhone e Android.
- I dati dell'evento stanno solo in `docs/js/config.js`. Se cambi data, ora o luogo, aggiorna anche `docs/evento.ics`.
- Personaggi e scenografie si disegnano in codice (SVG) con un generatore parametrico, come descritto in STILE.md. Niente immagini esterne finché il festeggiato non le fornisce.
- Suoni generati con Web Audio, attivi solo dopo il primo tocco, con un pulsante per silenziarli.
- Con `prefers-reduced-motion` niente tremolio e niente lampi a tutto schermo.
- Nessuno deve restare bloccato prima dell'invito: ogni schermata ha un'uscita e il mirino dà un aiuto dopo 15 secondi.
- Percorsi relativi ovunque, perché il sito vive sotto `/operazione-trenta/`. Solo i tag Open Graph vogliono URL assoluti.

## Vincoli sui contenuti

- Tema spia originale. Non riprodurre la sequenza della canna di pistola dei film di 007, né musiche, nomi, loghi o grafiche di 007. Il colpo finale è un'animazione originale.
- La coppola è un berretto piatto generico, portato con il gilet. Nessun riferimento a personaggi, titoli o grafiche di serie TV.
- Il video con il face swap non fa parte del sito: lo manda il festeggiato su WhatsApp. Non caricarlo e non incorporarlo.
- Repository e pagina sono pubblici. Usa il nome in codice, non nome e cognome. Non aggiungere foto reali se il festeggiato non lo chiede.

## Comandi

- Anteprima locale: `python3 -m http.server 8080 -d docs`, poi apri `http://localhost:8080`.
- Prova: Playwright in formato telefono (390×844, touch) con la skill `webapp-testing`. Gioca tutti i rami fino all'invito, guarda gli screenshot e controlla che la console non abbia errori.

## Skill installate in `.claude/skills/`

| Skill | Origine | Quando usarla |
|---|---|---|
| `frontend-design` | anthropics/skills | Dossier, carte, invito: scelte di stile e tipografia |
| `animate` | emilkowalski/skills | Busta che si apre, carte che si inclinano, transizioni |
| `gsap-core`, `gsap-timeline` | greensock/gsap-skills | Miniscene e sequenze a tempo |
| `game-feel` | gamedev-skills/awesome-gamedev-agent-skills | Rinculo, schivata, colpo finale |
| `webapp-testing` | anthropics/skills | Prove in formato telefono |
| `publish-to-pages` | github/awesome-copilot | Solo come riferimento per `gh`: qui il sito è in `docs/`, non in radice |

Le versioni esatte sono in `skills-lock.json`.

## Primo avvio

Se il repository remoto non esiste ancora, crealo e pubblica (serve la GitHub CLI collegata all'account del festeggiato):

```bash
gh repo create operazione-trenta --public --source=. --remote=origin --push
gh api -X POST "repos/{owner}/operazione-trenta/pages" -f "source[branch]=main" -f "source[path]=/docs"
```

L'indirizzo pubblico sarà `https://<utente>.github.io/operazione-trenta/`. Dopo la prima pubblicazione completa i due tag Open Graph commentati in `docs/index.html` con l'URL assoluto.

## Pubblicazione

Ogni push su `main` aggiorna il sito in uno o due minuti. Prima di mandare il link su WhatsApp, aprilo da un iPhone e da un Android e controlla l'anteprima del link in una chat di prova.
