# Strumenti

Pagine di lavoro: non fanno parte del sito pubblicato (GitHub Pages pubblica solo `docs/`).

- `esporta.html`: scarica la scena disegnata in codice come `.glb`, da usare come sagoma di riferimento nel programma 3D. Si apre dall'anteprima locale: avvia un server nella radice del repository (`python -m http.server 8080`) e apri `http://localhost:8080/strumenti/esporta.html`.
- `vendor/GLTFExporter.js`: dagli esempi di Three.js r170, licenza MIT. Unica modifica: l'`import` punta a `docs/vendor/three.module.min.js`.
