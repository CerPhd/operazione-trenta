# Server di lavoro di Operazione Trenta.
#
# Serve il progetto in locale (senza cache) e lascia che la pagina
# strumenti/provino.html salvi un modello .glb in docs/modelli/ e aggiorni la
# sua voce in docs/js/modelli.js. Ascolta solo su questo computer (127.0.0.1)
# e non fa parte del sito pubblicato.
#
# Uso:  python strumenti/servi.py [porta] [--apri]
#       porta predefinita 8080; --apri apre il provino nel browser.

import http.server
import json
import os
import re
import sys
import urllib.parse
import webbrowser

ARGOMENTI = [a for a in sys.argv[1:] if not a.startswith("--")]
PORTA = int(ARGOMENTI[0]) if ARGOMENTI else 8080
RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARTELLA_MODELLI = os.path.join(RADICE, "docs", "modelli")
MANIFESTO = os.path.join(RADICE, "docs", "js", "modelli.js")
PESO_MASSIMO = 120 * 1024 * 1024

NOME_FILE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,59}\.glb$")
NOME_VOCE = re.compile(r"^[A-Za-z][A-Za-z0-9]{0,39}$")
TESTO_SICURO = re.compile(r'^[^"\\\r\n]{1,80}$')

NUMERI = ("altezza", "scala", "giraY", "alzaY", "testaY", "sedutoY", "attesa")
AZIONI = ("fermo", "schiva", "rialzati", "cammina", "punta", "spavento")
OSSA = ("testa", "manoDx", "manoSx")
ESPRESSIONI = ("sorriso", "sorpreso", "aggrottato", "ghigno", "beato")


def copia_per_il_telefono(voce, file):
    """Rifà la copia leggera in docs/modelli/telefono/ (strumenti/alleggerisci.py): è quella che scarica il telefono.
    Se non riesce toglie la copia vecchia, così il telefono non mostra il modello di prima."""
    try:
        import alleggerisci

        riga = alleggerisci.per_la_voce(voce, file)
        print("Telefono: " + riga, flush=True)
        return riga
    except Exception as e:  # Pillow assente o file strano: il salvataggio del modello resta valido
        vecchia = os.path.join(CARTELLA_MODELLI, "telefono", file)
        if os.path.isfile(vecchia):
            os.remove(vecchia)
        print("Copia per il telefono non fatta (il telefono userà l'originale): " + str(e), flush=True)
        return "non fatta: " + str(e)


class Rifiuto(Exception):
    """La richiesta non va bene: il messaggio torna alla pagina."""


def numero(v):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or v != v or abs(v) > 1e6:
        raise Rifiuto("numero non valido")
    return repr(round(float(v), 4)).rstrip("0").rstrip(".") if isinstance(v, float) else str(v)


def testo(v):
    if not isinstance(v, str) or not TESTO_SICURO.match(v):
        raise Rifiuto("testo non valido: niente virgolette, barre rovesciate o righe a capo")
    return '"' + v + '"'


def letterale(file, opzioni):
    """La voce come va scritta in modelli.js, su una riga sola. Accetta solo le opzioni previste."""
    if not isinstance(opzioni, dict):
        raise Rifiuto("opzioni non valide")
    pezzi = ["file: " + testo(file)]
    for chiave in NUMERI:
        if opzioni.get(chiave) is not None:
            pezzi.append(chiave + ": " + numero(opzioni[chiave]))
    if opzioni.get("stile") is not None:
        if opzioni["stile"] not in ("toon", "originale"):
            raise Rifiuto("stile non valido")
        pezzi.append("stile: " + testo(opzioni["stile"]))
    if opzioni.get("contorno") is not None:
        if not isinstance(opzioni["contorno"], bool):
            raise Rifiuto("contorno non valido")
        pezzi.append("contorno: " + ("true" if opzioni["contorno"] else "false"))
    for chiave, ammessi in (("clip", AZIONI), ("ossa", OSSA)):
        scelti = opzioni.get(chiave)
        if scelti:
            if not isinstance(scelti, dict) or any(k not in ammessi for k in scelti):
                raise Rifiuto(chiave + " non valido")
            pezzi.append(chiave + ": { " + ", ".join(k + ": " + testo(v) for k, v in scelti.items()) + " }")
    morph = opzioni.get("morph")
    if morph:
        if not isinstance(morph, dict) or any(k not in ESPRESSIONI for k in morph):
            raise Rifiuto("morph non valido")
        voci = []
        for k, v in morph.items():
            voci.append(k + ": " + ("[" + ", ".join(testo(x) for x in v) + "]" if isinstance(v, list) else testo(v)))
        pezzi.append("morph: { " + ", ".join(voci) + " }")
    presa = opzioni.get("presa")
    if presa:
        if not isinstance(presa, dict) or any(k not in ("dx", "sx") for k in presa):
            raise Rifiuto("presa non valida")
        voci = []
        for k, v in presa.items():
            if not isinstance(v, list) or len(v) != 3:
                raise Rifiuto("presa non valida")
            voci.append(k + ": [" + ", ".join(numero(x) for x in v) + "]")
        pezzi.append("presa: { " + ", ".join(voci) + " }")
    if len(pezzi) == 1:
        return testo(file)
    return "{ " + ", ".join(pezzi) + " }"


def riga_della_voce(voce):
    """Il sorgente di modelli.js e l'espressione che trova la riga di una voce (deve stare su una riga sola)."""
    with open(MANIFESTO, encoding="utf-8") as f:
        sorgente = f.read()
    riga = re.compile(
        r"^(?P<prima>[ \t]+" + re.escape(voce) + r":[ \t]*)(?P<valore>null|\"[^\"\n]*\"|\{[^\n]*\})(?P<dopo>[ \t]*,[^\n]*)$",
        re.M,
    )
    if len(riga.findall(sorgente)) != 1:
        raise Rifiuto(
            'in modelli.js non trovo la riga della voce "' + voce + '" scritta come serve al provino: tutta su una riga, '
            'con null, "nome.glb" (virgolette doppie) oppure { ... }, e la virgola in fondo. Sistemala a mano'
        )
    return sorgente, riga


def scrivi_voce(voce, valore):
    """Cambia il valore di una voce in modelli.js."""
    sorgente, riga = riga_della_voce(voce)
    nuovo = riga.sub(lambda m: m.group("prima") + valore + m.group("dopo"), sorgente, count=1)
    with open(MANIFESTO, "w", encoding="utf-8", newline="\n") as f:
        f.write(nuovo)


class Gestore(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".ics": "text/calendar",
        ".woff2": "font/woff2",
        ".glb": "model/gltf-binary",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *a, **k):
        super().__init__(*a, directory=RADICE, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def rispondi(self, codice, dati, aperta=False):
        corpo = json.dumps(dati, ensure_ascii=False).encode("utf-8")
        self.send_response(codice)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        if aperta:
            self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(corpo)

    def di_casa(self):
        """Solo la pagina aperta da questo stesso server può scrivere: niente richieste da altri siti."""
        ammessi = ("localhost:%d" % PORTA, "127.0.0.1:%d" % PORTA)
        if self.headers.get("Host") not in ammessi:
            return False
        origine = self.headers.get("Origin")
        if origine and urllib.parse.urlsplit(origine).netloc not in ammessi:
            return False
        return self.headers.get("X-Operazione-Trenta") == "provino"

    def do_GET(self):
        percorso = urllib.parse.urlsplit(self.path).path
        if percorso == "/strumenti/api/stato":
            # la sola risposta leggibile da fuori: serve alle pagine degli strumenti aperte dal disco
            # per accorgersi che il server è acceso e passare di qui. Non dice niente del progetto.
            return self.rispondi(200, {"scrive": True, "nome": "operazione-trenta"}, aperta=True)
        if percorso == "/":
            # la radice porta al gioco, non all'elenco delle cartelle
            self.send_response(302)
            self.send_header("Location", "/docs/")
            self.end_headers()
            return None
        return super().do_GET()

    def do_POST(self):
        parti = urllib.parse.urlsplit(self.path)
        domanda = dict(urllib.parse.parse_qsl(parti.query))
        try:
            if not self.di_casa():
                raise Rifiuto("richiesta non ammessa")
            if parti.path == "/strumenti/api/anteprima":
                # l'immagine del link disegnata da strumenti/anteprima.html: diventa docs/og.jpg
                lunghezza = int(self.headers.get("Content-Length") or 0)
                if not 0 < lunghezza <= 2 * 1024 * 1024:
                    raise Rifiuto("immagine mancante o troppo grande")
                dati = self.rfile.read(lunghezza)
                if dati[:3] != b"\xff\xd8\xff":
                    raise Rifiuto("non è un'immagine JPEG")
                with open(os.path.join(RADICE, "docs", "og.jpg"), "wb") as f:
                    f.write(dati)
                return self.rispondi(200, {"ok": True, "file": "docs/og.jpg", "peso": lunghezza})
            voce = domanda.get("voce", "")
            if not NOME_VOCE.match(voce):
                raise Rifiuto("nome della voce non valido")
            if parti.path == "/strumenti/api/togli":
                scrivi_voce(voce, "null")
                return self.rispondi(200, {"ok": True, "voce": voce, "valore": "null"})
            if parti.path != "/strumenti/api/salva":
                return self.rispondi(404, {"ok": False, "errore": "indirizzo sconosciuto"})

            file = domanda.get("file", "")
            if not NOME_FILE.match(file):
                raise Rifiuto("nome del file non valido: solo lettere senza accenti, numeri, - e _, niente spazi, e deve finire in .glb minuscolo")
            opzioni = json.loads(urllib.parse.unquote(self.headers.get("X-Opzioni") or "%7B%7D"))
            valore = letterale(file, opzioni)
            riga_della_voce(voce)  # prima di scrivere il file: la voce deve esistere
            destinazione = os.path.join(CARTELLA_MODELLI, file)
            lunghezza = int(self.headers.get("Content-Length") or 0)
            if lunghezza > PESO_MASSIMO:
                raise Rifiuto("file troppo grande")
            if lunghezza:
                dati = self.rfile.read(lunghezza)
                if dati[:4] != b"glTF":
                    raise Rifiuto("non è un file .glb")
                os.makedirs(CARTELLA_MODELLI, exist_ok=True)
                with open(destinazione, "wb") as f:
                    f.write(dati)
            elif not os.path.isfile(destinazione):
                raise Rifiuto("il file non è nel progetto: caricalo di nuovo")
            scrivi_voce(voce, valore)
            telefono = copia_per_il_telefono(voce, file)
            return self.rispondi(200, {"ok": True, "voce": voce, "file": file, "valore": valore, "telefono": telefono})
        except Rifiuto as e:
            return self.rispondi(400, {"ok": False, "errore": str(e)})
        except (ValueError, OSError) as e:
            return self.rispondi(400, {"ok": False, "errore": "non riesco a salvare: " + str(e)})

    def log_message(self, formato, *argomenti):
        # nel terminale restano solo i salvataggi e gli errori
        if self.command == "POST" or (len(argomenti) > 1 and str(argomenti[1])[:1] in ("4", "5")):
            super().log_message(formato, *argomenti)


if __name__ == "__main__":
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), Gestore) as srv:
        base = "http://localhost:%d" % PORTA
        print("Gioco:   " + base + "/docs/", flush=True)
        print("Provino: " + base + "/strumenti/provino.html", flush=True)
        print("Per fermare: Ctrl+C", flush=True)
        if "--apri" in sys.argv:
            webbrowser.open(base + "/strumenti/provino.html")
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
