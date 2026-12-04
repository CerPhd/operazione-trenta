# Operazione Trenta

Un invito di compleanno a tema spia, da aprire dal telefono. L'invitato fa il sicario, la missione fallisce e alla fine compare l'invito.

- Il sito è nella cartella [`docs/`](docs/), pubblicata con GitHub Pages.
- La specifica e la guida di stile sono in [`progetto/`](progetto/).
- Le istruzioni per lavorarci con Claude Code sono in [`CLAUDE.md`](CLAUDE.md).
- Personaggi e oggetti 3D si possono sostituire con modelli propri: [`progetto/MODELLI.md`](progetto/MODELLI.md).

## Anteprima in locale

```bash
python3 -m http.server 8080 -d docs
```

Poi apri `http://localhost:8080`.

Per provare e sostituire i modelli 3D serve invece il server di lavoro (`python strumenti/servi.py --apri`): vedi [`strumenti/LEGGIMI.md`](strumenti/LEGGIMI.md).

## Crediti

- [GSAP](https://gsap.com) di GreenSock, licenza standard gratuita.
- [Three.js](https://threejs.org) r170, licenza MIT (compresi `GLTFLoader`, `BufferGeometryUtils`, `SkeletonUtils` e, in `strumenti/`, `GLTFExporter`, `FBXLoader`, `NURBSCurve` e `NURBSUtils`). In `strumenti/vendor/` c'è anche [fflate](https://github.com/101arrowz/fflate) 0.8.2 di Arjun Barrett, licenza MIT, che serve a `FBXLoader`.
- Edificio: ["Modern Building - Gallery - Office"](https://sketchfab.com/3d-models/modern-building-gallery-office-5546323923cf4b539071809d87a3e3b8) di [cjmitchell](https://sketchfab.com/cjmitchell), licenza [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/), modificato (vedi `docs/modelli/CREDITI.md`).
- Caratteri [Special Elite](https://fonts.google.com/specimen/Special+Elite) (Apache 2.0) e [Gloock](https://fonts.google.com/specimen/Gloock) (SIL OFL 1.1). Le licenze sono in `docs/fonts/`.
- Le skill in `.claude/skills/` appartengono ai rispettivi autori; origine e versione sono in `skills-lock.json`.
