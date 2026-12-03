# Operazione Trenta

Un invito di compleanno a tema spia, da aprire dal telefono. L'invitato fa il sicario, la missione fallisce e alla fine compare l'invito.

- Il sito è nella cartella [`docs/`](docs/), pubblicata con GitHub Pages.
- La specifica e la guida di stile sono in [`progetto/`](progetto/).
- Le istruzioni per lavorarci con Claude Code sono in [`CLAUDE.md`](CLAUDE.md).

## Anteprima in locale

```bash
python3 -m http.server 8080 -d docs
```

Poi apri `http://localhost:8080`.

## Crediti

- [GSAP](https://gsap.com) di GreenSock, licenza standard gratuita.
- Caratteri [Special Elite](https://fonts.google.com/specimen/Special+Elite) (Apache 2.0) e [Bowlby One](https://fonts.google.com/specimen/Bowlby+One) (SIL OFL 1.1). Le licenze sono in `docs/fonts/`.
- Le skill in `.claude/skills/` appartengono ai rispettivi autori; origine e versione sono in `skills-lock.json`.
