# Librerie di terze parti

- `gsap.min.js`: GSAP 3.15.1 di GreenSock, preso dal pacchetto npm `gsap`. Licenza standard gratuita: https://gsap.com/standard-license
- `three.module.min.js`: Three.js r170 (pacchetto npm `three@0.170.0`, file `build/three.module.min.js`). Licenza MIT.
- `GLTFLoader.js`, `BufferGeometryUtils.js`, `SkeletonUtils.js`: dagli esempi di Three.js r170 (`examples/jsm/loaders` e `examples/jsm/utils`). Licenza MIT. Unica modifica: le righe `import ... from 'three'` puntano a `./three.module.min.js`, perché il sito non ha un passo di build. Si caricano solo se in `js/modelli.js` c'è almeno un modello esterno.

Per aggiornare GSAP: `npm install gsap` in una cartella a parte e copia qui `node_modules/gsap/dist/gsap.min.js`.
Per aggiornare Three.js: scarica gli stessi file della nuova versione da `https://unpkg.com/three@VERSIONE/` e rifai la modifica agli `import`.
