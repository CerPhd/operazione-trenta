# Le copie leggere dei modelli, quelle che scarica il telefono.
#
# Sul telefono le texture grandi finiscono la memoria: una 8192x8192 decodificata occupa 256 MB e
# Safari su iPhone chiude la pagina ("Si è verificato ripetutamente un errore"). Questo script copia
# i .glb di docs/modelli/ in docs/modelli/telefono/ con le texture rimpicciolite. Mesh, scheletro,
# animazioni e materiali restano identici: cambiano solo i pixel delle immagini.
# Sul computer il gioco continua a usare gli originali.
#
# Uso:  python strumenti/alleggerisci.py              tutti i modelli elencati in docs/js/modelli.js
#       python strumenti/alleggerisci.py nome.glb     solo quel file (deve essere in docs/modelli/)
# Lo chiama anche strumenti/servi.py ogni volta che il provino salva un modello.
# Serve Pillow (pip install pillow).

import io
import json
import os
import re
import struct
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARTELLA = os.path.join(RADICE, "docs", "modelli")
TELEFONO = os.path.join(CARTELLA, "telefono")
MANIFESTO = os.path.join(RADICE, "docs", "js", "modelli.js")

# Lato massimo delle texture sul telefono. Il festeggiato e la dama si vedono da vicino (ritratto del
# dossier, mirino): colore a 2048. Le comparse restano piccole sullo schermo: 1024.
# Le altre mappe (rilievo, ruvidezza) reggono la metà senza che si noti.
PROTAGONISTI = {"bersaglio", "dama"}
COLORE = {"protagonista": 2048, "altro": 1024}
MAPPE = 1024
# Le mappe che portano il colore visibile; tutte le altre (normal, roughness, occlusion...) sono "mappe".
DI_COLORE = {"baseColorTexture", "emissiveTexture", "diffuseTexture"}


def apri(percorso):
    d = open(percorso, "rb").read()
    if d[:4] != b"glTF":
        raise ValueError(f"{percorso}: non è un .glb")
    lj = struct.unpack_from("<I", d, 12)[0]
    g = json.loads(d[20 : 20 + lj])
    i = 20 + lj
    lb = struct.unpack_from("<I", d, i)[0] if i < len(d) else 0
    return g, d[i + 8 : i + 8 + lb]


def ruoli_delle_immagini(g):
    """immagine -> (lato massimo da tenere per il colore?, serve la trasparenza?)"""
    ruoli = {}

    def segna(chiave, rif, materiale):
        t = g.get("textures", [])[rif["index"]] if rif.get("index") is not None else None
        if not t or t.get("source") is None:
            return
        colore, alfa = ruoli.get(t["source"], (False, False))
        colore = colore or chiave in DI_COLORE
        alfa = alfa or (chiave == "baseColorTexture" and materiale.get("alphaMode", "OPAQUE") != "OPAQUE")
        ruoli[t["source"]] = (colore, alfa)

    def cammina(nodo, materiale):
        if isinstance(nodo, dict):
            for k, v in nodo.items():
                if k.endswith("Texture") and isinstance(v, dict) and "index" in v:
                    segna(k, v, materiale)
                else:
                    cammina(v, materiale)
        elif isinstance(nodo, list):
            for v in nodo:
                cammina(v, materiale)

    for m in g.get("materials", []):
        cammina(m, m)
    return ruoli


def alleggerisci(origine, destinazione, lato_colore):
    """Scrive la copia leggera. Restituisce (MB del file prima, dopo, MB decodificati prima, dopo)."""
    g, binario = apri(origine)
    if len(g.get("buffers", [])) > 1:
        raise ValueError(f"{origine}: più di un buffer, non gestito")
    ruoli = ruoli_delle_immagini(g)
    nuove = {}  # bufferView -> byte nuovi
    prima = dopo = 0
    for i, img in enumerate(g.get("images", [])):
        if img.get("bufferView") is None:
            continue  # immagine esterna: non è nel .glb
        v = g["bufferViews"][img["bufferView"]]
        dati = binario[v.get("byteOffset", 0) : v.get("byteOffset", 0) + v["byteLength"]]
        im = Image.open(io.BytesIO(dati))
        colore, alfa = ruoli.get(i, (False, False))
        lato = lato_colore if colore else MAPPE
        w, h = im.size
        prima += w * h * 4
        if max(w, h) <= lato:
            dopo += w * h * 4
            continue
        k = lato / max(w, h)
        im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        dopo += im.size[0] * im.size[1] * 4
        out = io.BytesIO()
        if alfa and im.mode in ("RGBA", "LA", "P"):
            im.convert("RGBA").save(out, "PNG", optimize=True)
            img["mimeType"] = "image/png"
        else:
            # il colore regge la compressione; le mappe di rilievo vogliono tutti i pixel (4:4:4)
            im.convert("RGB").save(out, "JPEG", quality=90, subsampling=2 if colore else 0)
            img["mimeType"] = "image/jpeg"
        nuove[img["bufferView"]] = out.getvalue()

    # il binario rifatto: stesse viste nello stesso ordine, le immagini nuove al posto delle vecchie
    nuovo = bytearray()
    for i, v in enumerate(g.get("bufferViews", [])):
        while len(nuovo) % 4:
            nuovo.append(0)
        pezzo = nuove.get(i)
        if pezzo is None:
            pezzo = binario[v.get("byteOffset", 0) : v.get("byteOffset", 0) + v["byteLength"]]
        v["byteOffset"] = len(nuovo)
        v["byteLength"] = len(pezzo)
        nuovo.extend(pezzo)
    while len(nuovo) % 4:
        nuovo.append(0)
    if g.get("buffers"):
        g["buffers"][0]["byteLength"] = len(nuovo)
    js = json.dumps(g, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    js += b" " * (-len(js) % 4)
    totale = 12 + 8 + len(js) + (8 + len(nuovo) if nuovo else 0)
    os.makedirs(os.path.dirname(destinazione), exist_ok=True)
    provvisorio = destinazione + ".tmp"
    with open(provvisorio, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, totale))
        f.write(struct.pack("<I4s", len(js), b"JSON") + js)
        if nuovo:
            f.write(struct.pack("<I4s", len(nuovo), b"BIN\x00") + nuovo)
    os.replace(provvisorio, destinazione)
    mb = 1048576
    return os.path.getsize(origine) / mb, totale / mb, prima / mb, dopo / mb


def voci_del_manifesto():
    """[(nome della voce, file .glb)] dalle righe di docs/js/modelli.js (una voce per riga)."""
    voci = []
    for riga in open(MANIFESTO, encoding="utf-8"):
        if riga.lstrip().startswith("//"):
            continue
        m = re.match(r'\s*([A-Za-z]\w*):\s*(?:\{\s*file:\s*)?"([^"]+\.glb)"', riga)
        if m:
            voci.append((m.group(1), m.group(2)))
    return voci


def per_la_voce(voce, file):
    """Rifà la copia leggera di un file. Restituisce una riga da stampare."""
    lato = COLORE["protagonista" if voce in PROTAGONISTI else "altro"]
    a, b, c, d = alleggerisci(os.path.join(CARTELLA, file), os.path.join(TELEFONO, file), lato)
    return f"{file}: {a:.1f} -> {b:.1f} MB, texture decodificate {c:.0f} -> {d:.0f} MB"


if __name__ == "__main__":
    voci = voci_del_manifesto()
    scelti = sys.argv[1:]
    if scelti:
        nomi = {f: v for v, f in voci}
        voci = [(nomi.get(f, ""), f) for f in scelti]
    fatti = set()
    for voce, file in voci:
        if file in fatti:
            continue
        fatti.add(file)
        if not os.path.isfile(os.path.join(CARTELLA, file)):
            print(f"{file}: non c'è in docs/modelli/, salto")
            continue
        print(per_la_voce(voce, file), flush=True)
