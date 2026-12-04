# Server per strumenti/prima-dopo.html: serve il repository senza cache e salva il foglio
# "prima e dopo" che la pagina gli manda. Ascolta solo su questo computer.
# Uso: python strumenti/fogli.py [porta] [cartella dove salvare i fogli]
# Poi: http://localhost:8791/strumenti/prima-dopo.html?file=prova/a.glb,prova/b.glb&salva=prova
import http.server
import os
import re
import sys
import urllib.parse

PORTA = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOGLI = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(RADICE, "scratch", "fogli")
MASSIMO = 40 * 1024 * 1024


class Gestore(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".glb": "model/gltf-binary",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *a, **k):
        super().__init__(*a, directory=RADICE, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        indirizzo = urllib.parse.urlparse(self.path)
        nome = urllib.parse.parse_qs(indirizzo.query).get("nome", ["foglio"])[0]
        lunghezza = int(self.headers.get("Content-Length") or 0)
        # solo la pagina stessa, solo JPEG, solo nella cartella dei fogli
        if indirizzo.path != "/salva-foglio" or not 0 < lunghezza <= MASSIMO or not re.fullmatch(r"[a-z0-9_-]{1,40}", nome):
            self.send_error(400)
            return
        dati = self.rfile.read(lunghezza)
        if dati[:3] != b"\xff\xd8\xff":
            self.send_error(400)
            return
        os.makedirs(FOGLI, exist_ok=True)
        with open(os.path.join(FOGLI, f"{nome}.jpg"), "wb") as f:
            f.write(dati)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    print(f"Fogli: http://localhost:{PORTA}/strumenti/prima-dopo.html  (salvati in {FOGLI})")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), Gestore).serve_forever()
