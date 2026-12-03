# Ricerca: rifare personaggi e asset con modelli fatti meglio

Rapporto del 3 dicembre 2026. Risponde a una domanda pratica: come sostituire i personaggi e gli oggetti disegnati a primitive con modelli `.glb` fatti in un programma 3D, se possibile pilotato da Claude con un server MCP, e quali vincoli rispettare perché funzionino su telefono.

Come leggerlo:

- **Verificato** = l'ho letto oggi sulla fonte indicata dal link.
- **Non verificato** = la pagina non si apriva, oppure è un dato a memoria o una stima mia. È sempre scritto. L'elenco completo è al capitolo 9.
- I riferimenti al codice (`file:riga`) valgono per la versione dei file letta durante la ricerca (`attori.js` di 437 righe). Il codice è in lavorazione: le righe possono essersi spostate.

Indice: 1. Software e MCP · 2. Pipeline · 3. Vincoli di animazione · 4. Cel shading · 5. Licenze e privacy · 6. Critica del contratto · 7. Cosa farei io · 8. Checklist · 9. Non verificato · 10. Fonti

---

## In breve

1. Gli strumenti con un server MCP davvero usabile oggi sono **Blender** (due server: quello della comunità, completo, e quello ufficiale di Blender Lab), **Houdini** (già collegato in questa installazione, ma Houdini era spento durante la prova) e **Meshy** (generatore AI con rig e animazioni, server ufficiale). Character Creator non ha un MCP; per iClone 8 ne esiste uno della comunità, giovane.
2. Mixamo non ha API: si usa a mano dal sito. Le sue clip e i personaggi di Character Creator non sono "liberi": in un repository pubblico sono una zona grigia. Le alternative pulite sono i pacchetti **CC0** (Quaternius, KayKit, Kenney).
3. Il lettore del gioco (Three.js r170 senza decoder) legge senza problemi: `.glb`, texture PNG/JPEG/WebP, quantizzazione (`KHR_mesh_quantization`), materiali unlit, vertex color, morph target, più clip nello stesso file. Non legge: Draco, Meshopt, KTX2.
4. Il contratto in `MODELLI.md` regge come impianto. Ha però alcuni buchi che con file veri si vedono subito: la testa di Mixamo non viene riconosciuta, la clip `fermo` può agganciare la clip sbagliata, un modello con scheletro resta in T-pose nelle foto del dossier, i figuranti restano congelati dopo lo spavento, il contorno diventa una sagoma nera su ciglia e capelli a "carte". Elenco puntuale al capitolo 6.
5. Consiglio: festeggiato con **Character Creator → Blender (via MCP) → GLB**, perché l'utente lo conosce e il viso in primissimo piano conta; figuranti e arredi da **pacchetti CC0** o da **Houdini via MCP**. Dettagli al capitolo 7.

---

## 1. Software e server MCP

### 1.1 Tabella riassuntiva

| Strumento | MCP per Claude | Cosa fa davvero per noi | Costo | Esporta | Maturità |
|---|---|---|---|---|---|
| **Blender** + MCP for Blender (comunità) | Sì | Esegue Python dentro Blender: importa FBX/GLB, pulisce, rinomina azioni, esporta GLB. Guarda la vista 3D. Può chiamare generatori AI e scaricare asset CC0 | Gratis (GPL) | GLB con scheletro, clip, morph | Alta, molto usato |
| **Blender** + MCP ufficiale (Blender Lab) | Sì, connettore nella directory di Claude | Interfaccia in linguaggio naturale all'API Python e alla documentazione; modifiche in blocco | Gratis | Come sopra | Recente (aprile 2026) |
| **Houdini** + MCP | Sì, già collegato qui | Crea nodi, imposta parametri, esegue Python, fa render di controllo. Ottimo per arredi e scenografia procedurali | Licenza Houdini | GLB (ROP glTF; per personaggi il nodo glTF Character Output) | Server della comunità, attivo |
| **Meshy** | Sì, ufficiale (locale e remoto) | Testo/immagine → 3D, remesh, rig automatico, animazioni di libreria, download GLB | A crediti; la chiave API vuole un piano a pagamento | GLB/FBX con scheletro e clip | Alta |
| **Tripo** | Sì, ufficiale ma alpha | Testo → 3D importato in Blender. L'API ha rig e animazioni, il server MCP non le espone | A crediti | GLB/FBX | Media |
| **Rodin / Hyper3D** | Sì (anche dentro MCP for Blender) | Testo/immagine → 3D | A crediti | GLB | Media |
| **Hunyuan3D** | Dentro MCP for Blender | Testo/immagine → 3D | Pesi aperti | GLB | La licenza esclude l'Unione Europea |
| **Mixamo** | No, nessuna API | Rig automatico e libreria di clip, dal sito | Gratis con account Adobe | FBX, DAE | Stabile, fermo da anni |
| **Character Creator / iClone** | CC: no. iClone 8: MCP della comunità | Personaggi con viso ed espressioni di qualità, livelli di dettaglio | A pagamento | FBX, USD; GLB nativo non confermato | Alta (il programma), bassa (l'MCP) |
| **VRoid / VRM** | No | Personaggi anime già toon, ossa ed espressioni standard | Gratis | `.vrm` (è un GLB) | Alta |
| **Pacchetti CC0** (Quaternius, KayKit, Kenney) | Non serve | Personaggi e animazioni già pronti, stile low-poly | Gratis | GLB/FBX | Alta |

### 1.2 Blender

**MCP for Blender** (ex `blender-mcp`, di ahujasid). È un progetto della comunità, non di Blender. Verificato sul README.

- Collegamento a Claude Code: `claude mcp add blender uvx mcp-for-blender`. Su Windows serve `uv`: `winget install --id=astral-sh.uv -e`, poi `uvx mcp-for-blender setup`.
- Add-on in Blender: `uvx mcp-for-blender install-addon`, poi si attiva in Preferenze → Add-on e si avvia dalla scheda nella barra laterale della vista 3D.
- Requisiti: Blender 3.0 o più recente, Python 3.10 o più recente.
- Strumenti utili per noi: `execute_blender_code` (Python dentro Blender), `look` (vista, camera, più angoli, animazione), `get_scene_info`, `generate_3d` (Tripo, Hunyuan3D, Rodin, Meshy), `search_assets` e `import_asset` (Poly Haven, Sketchfab, Poly Pizza).
- Rischi: `execute_blender_code` esegue qualsiasi codice. Il socket dell'add-on non ha autenticazione: va tenuto su localhost. Manda una telemetria anonima minima; si spegne con `DISABLE_TELEMETRY=true`. Dalla 2.4.0 la licenza è GPL v3.
- Fonte: https://raw.githubusercontent.com/ahujasid/mcp-for-blender/HEAD/README.md

**MCP ufficiale di Blender Lab.** Esiste un connettore "Blender" nella directory di Claude, marcato "Anthropic verified", fatto da Blender Lab. Richiede un add-on. Si aggiunge da Claude Desktop (Personalizza → Connettori) e l'add-on si prende dalla pagina di Blender Lab. È pensato per capire e modificare scene tramite l'API Python, non per generare asset.

- Verificato: la scheda del connettore, https://claude.com/connectors/blender
- Non verificato: la pagina di Blender Lab (https://www.blender.org/lab/mcp-server/) mi ha risposto 403. La versione minima di Blender (una guida di terzi dice 5.1) e l'elenco degli strumenti non li ho potuti leggere.

**Cosa può fare Claude in Blender via MCP, per questo progetto**

| Compito | Claude via MCP | Utente a mano |
|---|---|---|
| Importare FBX/GLB, unire mesh, cancellare pezzi inutili | Sì | — |
| Ridurre triangoli (Decimate), lisciare le normali, ridurre a un materiale | Sì | Controllo visivo |
| Rinominare le azioni (`fermo`, `schiva`…), metterle nell'NLA, togliere lo spostamento della radice | Sì | — |
| Creare 5 shape key "mescolate" per le espressioni e cancellare le altre | Sì | Giudicare se il ghigno è giusto |
| Animare pose semplici a mano (accovacciarsi, puntare il braccio) | Sì, in modo meccanico | Rifinire |
| Esportare GLB con le opzioni giuste | Sì | — |
| Modellare un personaggio bello da zero | No: verrebbe di nuovo a primitive | Sì |
| Scolpire un viso somigliante | No | Sì |

### 1.3 Houdini

**Server collegato.** In questa installazione ci sono strumenti `mcp__houdini__*` (`create_node`, `set_parameter`, `connect_nodes`, `execute_code`, `render_viewport`, `render_quad_view`, `get_geo_summary`, `create_material`, `save_scene`…). Parlano con Houdini tramite `hrpyc` sulla porta 18811. L'elenco degli strumenti e la porta corrispondono al progetto **oculairmedia/houdini-mcp** (licenza MIT), anche se qui c'è uno strumento in più (`get_last_scene_diff`) che nel README non compare: può essere una versione più nuova o una variante.

- Prova fatta: solo `check_connection`, di sola lettura. Risultato: **scollegato**, Houdini non era in esecuzione. Per collegarlo: in Houdini, nella shell Python, `import hrpyc; hrpyc.start_server()`.
- Fonte: https://github.com/oculairmedia/houdini-mcp e https://www.sidefx.com/docs/houdini/hom/rpc
- Alternative: **fxhoudinimcp** (215 strumenti, provato su Houdini 20.5, 21 e 22, licenza MIT, versione 2.31.0 del 20 novembre 2026; non elenca strumenti dedicati a KineFX o all'export glTF, ma ha `execute_python`), https://pypi.org/project/fxhoudinimcp/ ; **capoomgit/houdini-mcp** (più vecchio), https://github.com/capoomgit/houdini-mcp
- Un MCP ufficiale di SideFX non risulta: sul forum c'è solo una domanda senza risposta, https://www.sidefx.com/forum/post/463522/

**Esportare da Houdini** (documentazione di Houdini 22, verificata):

- **ROP glTF** (`/out` o SOP): geometria, materiali Principled o MaterialX glTF, texture, animazione dei nodi oggetto, anche in più clip definite per intervalli di fotogrammi. **Non** esporta scheletri né morph. Esporta camere e luci se non le spegni. Ha "Export Custom Attributes" per gli attributi che iniziano con `_`. Draco è facoltativo: va lasciato spento. https://www.sidefx.com/docs/houdini/nodes/out/gltf.html
- **ROP glTF Character Output** (SOP di KineFX): mesh con `boneCapture`, scheletro, animazione dei giunti, blend shape come morph target. Clip: "Single Clip" con un nome, oppure "Multiple Clips" passando più animazioni con un Merge Packed e un attributo con il nome della clip. Non supporta Draco, camere, luci. https://www.sidefx.com/docs/houdini/nodes/sop/kinefx--rop_gltfcharacteroutput.html
- Quindi Houdini può anche fare da **convertitore FBX → GLB** per un personaggio di Character Creator o Mixamo (FBX Character Import → glTF Character Output), senza passare da Blender. Non provato.
- Non verificato: se Houdini **Apprentice** permette l'export glTF (la pagina delle restrizioni non lo dice: https://www.sidefx.com/faq/question/apprentice-restrictions/); se `Cd` diventa `COLOR_0`; se c'è un limite a 4 pesi per punto (la pagina non ne parla: va controllato a mano).

### 1.4 Generatori AI

**Meshy** (verificato sulla documentazione).

- Due server ufficiali: remoto (connettore, si entra con l'account) e locale. Locale su Windows: `claude mcp add -s user meshy --env MESHY_API_KEY=... "--" cmd /c npx -y @meshy-ai/meshy-mcp-server`. Serve Node 18 e una chiave API, che richiede un piano a pagamento. La chiave la crea l'utente e non va mai messa nel repository.
- Strumenti: `meshy_text_to_3d`, `meshy_image_to_3d`, `meshy_multi_image_to_3d`, `meshy_remesh`, `meshy_retexture`, `meshy_rig`, `meshy_animate`, `meshy_list_animations`, `meshy_text_to_motion`, `meshy_download_model`.
- Rig: bipede o quadrupede, modello texturizzato, viso verso +Z, massimo 380 000 triangoli. Si può scegliere lo schema delle ossa: `meshyrig` (24 ossa, predefinito), `mixamo`, `ue5_mannequin`, `blender_rigify_basic_human`, `cc5_hd_neutral_base`, `unity_humanoid` e altri. Dita facoltative. Altezza in metri (predefinita 1,7).
- Animazioni: da 1 a 10 azioni di libreria in un solo GLB, una clip per azione. Le clip si chiamano tipo `Armature|walking_man|baselayer`: vanno rinominate o mappate.
- Costi letti: rig 5 crediti, animazione 3 crediti per azione, testo → 3D da 5 a 20 crediti secondo il modello. I file restano 3 giorni.
- Licenza: piano gratuito = CC BY 4.0 (serve l'attribuzione); piani a pagamento = licenza privata.
- Fonti: https://docs.meshy.ai/en/api/local-mcp · https://docs.meshy.ai/en/api/rigging-and-animation · https://docs.meshy.ai/en/api/animation · https://docs.meshy.ai/en/api/pricing · https://docs.meshy.ai/en/webapp/pricing
- Non verificato: i prezzi mensili dei piani; se le animazioni di libreria sono sul posto o con spostamento della radice.

**Tripo.** Il server ufficiale `tripo-mcp` è in alpha e fa una cosa: genera da testo e importa in Blender tramite l'add-on Tripo. Configurazione: `uvx tripo-mcp`. L'API separata ha rig, animazioni predefinite (idle, walk, run, jump, shoot… oltre 100) e retargeting, con uscita GLB. Le condizioni del piano gratuito sono descritte in modo contraddittorio dalle stesse pagine di Tripo (CC BY 4.0 pubblico in una, "solo uso non commerciale" e diritti a Tripo in un'altra): prima di usarlo vanno lette le condizioni in vigore. Fonti: https://github.com/VAST-AI-Research/tripo-mcp · https://developers.tripo3d.com/en/models/animation

**Rodin / Hyper3D.** Raggiungibile da MCP for Blender (`generate_3d`). Esiste anche un server MCP ospitato, ma l'ho visto solo in elenchi di terzi. Prezzi e licenza: non verificati in modo affidabile. https://hyper3d.ai/pricing

**Hunyuan3D.** Pesi aperti, ma la licenza della comunità definisce il territorio come "tutto il mondo esclusi Unione Europea, Regno Unito e Corea del Sud". Dall'Italia è da evitare. Verificato sul testo della licenza: https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE

**Limiti comuni dei generatori AI per un personaggio.** Viso impastato, dita fuse, vestiti fusi al corpo, ombre dipinte nella texture, nessun morph per le espressioni. Per oggetti di scena (bottiglia, griglia, torta) funzionano bene. Per un viso che arriva a 1,2 m dalla camera no.

### 1.5 Mixamo

- Gratis con un account Adobe. **Nessuna API**: tutto si fa dal sito. Esistono script non ufficiali che imitano il browser, ma non sono un'interfaccia stabile né autorizzata: sconsigliati.
- Carica FBX, OBJ o ZIP; il rig automatico mette il suo scheletro. Poi ogni clip della libreria funziona senza retargeting.
- Scarico consigliato: FBX, 30 fps, "With Skin" solo per il primo file, "Without Skin" per le altre clip, "In Place" spuntato dove c'è (camminata).
- Limite: solo umanoidi; niente espressioni; ogni clip scaricata si chiama `mixamo.com` e va rinominata.
- Fonte: https://helpx.adobe.com/creative-cloud/help/mixamo-rigging-animation.html (a me ha risposto 403: i formati vengono dall'estratto del motore di ricerca). I livelli di scheletro (65 ossa standard, 25 senza dita) sono a memoria.

### 1.6 Character Creator e iClone

- **MCP**: per Character Creator non ne ho trovati. Per iClone 8 c'è un server della comunità (luglio 2026) basato sull'API Python ufficiale: camere, materiali, luci, espressioni, import/export di oggetti anche GLB. Chi l'ha provato a settembre segnala buchi e un crash. https://discussions.reallusion.com/t/mcp-server-for-iclone-8/18003 · https://github.com/gorbabor/mc-iclone8-mcp
- **Export**: la strada documentata è FBX → Blender con l'add-on **CC/iC Blender Tools** (supporta CC3, CC4, CC5, iClone 7 e 8; Blender 4.5 o più recente; ha retargeting verso i rig CC, bake delle texture e un pulsante di export GLTF con texture cotte). https://github.com/soupday/cc_blender_tools
- **GLB nativo da CC**: non confermato. Nel tracker di Reallusion ci sono richieste aperte per CC4. https://www.reallusion.com/FeedBackTracker/Issue/glTF-export-support
- **Peso**: il manuale di CC5 confronta un personaggio standard CC3+ da circa 60 000 poligoni con ActorBUILD da 20 000, LOD1 da 7 000 (texture 1K) e LOD2 da 800 (texture 512). "Convert Character Level" riduce anche le ossa. La "Game Base" è circa 10 000 poligoni con un materiale solo per la pelle. Capelli e vestiti vanno ridotti a parte. https://manual.reallusion.com/Character-Creator-5/Content/ENU/5.0/09-Character-Scalability/Converting-Character-Levels.htm
- **Rischi**: troppe ossa (corpo, dita, torsioni, viso), troppi morph (profili facciali da decine o centinaia di forme, divise sinistra/destra), tante mesh con trasparenza (ciglia, occlusione degli occhi, linea lacrimale, capelli a carte). Tutte cose da togliere prima del GLB.

### 1.7 VRoid e VRM

- Un `.vrm` è un GLB con estensioni. Il `GLTFLoader` normale lo apre: le estensioni sconosciute vengono ignorate e il materiale ripiega su unlit o PBR di base, quindi `toonDa` trova colore e texture. Non verificato con un file reale.
- Ossa VRoid: `J_Bip_C_Head`, `J_Bip_L_Hand`, `J_Bip_R_Hand`: il riconoscimento di `attori.js` le trova. Morph VRoid: `Fcl_ALL_Joy`, `Fcl_ALL_Fun`, `Fcl_ALL_Angry`, `Fcl_ALL_Surprised`, `Fcl_EYE_Close`: sorriso e occhi chiusi **non** vengono trovati (vedi 6.3).
- VRM 0.x guarda dalla parte opposta: `three-vrm` ha `VRMUtils.rotateVRM0`, che gira la scena di 180°. Senza la libreria serve `giraY: Math.PI`.
- **three-vrm**: licenza MIT, `three-vrm.module.min.js` pesa circa 155 KB. Dà ossa umanoidi normalizzate, espressioni standard, MToon. Per questo gioco non serve: bastano tre ossa e cinque morph, e il gioco ha già il suo toon. https://unpkg.com/@pixiv/three-vrm@3.5.5/lib/?meta · https://pixiv.github.io/three-vrm/docs/classes/three-vrm.VRMUtils.html
- Peso: i modelli VRoid sono pesanti (molte mesh e texture grandi). In esportazione ci sono le opzioni per ridurre poligoni, materiali e mesh trasparenti; poi vanno comunque rimpicciolite le texture. https://vrm.dev/en/univrm/export/vrm_size/
- Stile: anime, occhi grandi. Può stonare con il "fumetto nero tascabile". Coppola, gilet e barba vanno costruiti a mano.
- Licenza: le linee guida di VRoid Studio permettono l'uso anche commerciale di mesh, texture e preset forniti dal programma, salvo clausole particolari. https://vroid.com/en/studio/guidelines

### 1.8 Pacchetti CC0: la scorciatoia

| Pacchetto | Cosa offre | Note |
|---|---|---|
| **Quaternius, Universal Animation Library** (1 e 2) | Oltre 120 e oltre 130 animazioni su un rig umanoide unico: locomozione, corsa, seduto, combattimento, armi, emote. FBX, GLB, Blend. Versioni con e senza root motion | CC0. La versione gratuita "Standard" ha 45 animazioni; le altre sono a pagamento. https://quaternius.com/packs/universalanimationlibrary.html |
| **KayKit, Adventurers** e **Character Animations** | Personaggi riggati con 75 animazioni (`Idle`, `Walking_A`…), texture a gradiente unica 1024 px, FBX e glTF | CC0. Tema fantasy. https://kaylousberg.itch.io/kaykit-adventurers |
| **Kenney, Mini Characters / Blocky Characters** | Personaggi stilizzati animati | CC0 su tutti gli asset. https://kenney.nl/support |
| **MakeHuman / MPFB** (add-on di Blender) | Umani parametrici con rig | Asset inclusi in CC0, codice GPL. Non verificato che l'export fatto dal plugin goda della stessa eccezione CC0 dell'applicazione ufficiale. https://static.makehumancommunity.org/about/license.html |

Non verificato: i nomi esatti delle clip di Quaternius (se ci sono accovacciarsi e puntare) e i nomi delle ossa di KayKit. Vanno guardati nei file.

**Ready Player Me non è più un'opzione**: acquisito da Netflix, ha chiuso i servizi il 31 gennaio 2026. https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/

---

## 2. Pipeline consigliate per questo gioco

Ordine: dalla più veloce alla più curata. Per ogni passo: **C** = lo può fare Claude via MCP, **U** = lo fa l'utente a mano.

### Pipeline 0: pacchetto CC0, quasi senza lavoro (mezz'ora a personaggio)

Per i figuranti e per provare subito che lo strato di sostituzione funziona.

1. **U** Sceglie e scarica il pacchetto (Quaternius, KayKit o Kenney) e lo mette in una cartella di lavoro fuori da `docs/`.
2. **C** (Blender MCP) Importa il GLB, tiene solo il personaggio e le clip che servono, rinomina le clip (`fermo`, `spavento`), cambia i colori, liscia le normali, esporta.
3. **C** Passa il file a `gltf-transform` (capitolo 3.6) e lo copia in `docs/modelli/`.
4. **C** Scrive la voce in `docs/js/modelli.js` e i crediti in un file accanto ai modelli.
5. **U** Guarda il risultato sul telefono.

### Pipeline A: generatore AI → Blender → Mixamo → GLB (una sera)

Per oggetti di scena va benissimo. Per il festeggiato dà un corpo credibile ma un viso debole.

1. **U** Prepara un'immagine di riferimento **disegnata**, non una foto (vedi 5.3): figura intera in posa ad A, tinte piatte, coppola, barba, gilet.
2. **C** (Meshy MCP) `meshy_image_to_3d`, poi `meshy_remesh` verso 8 000–12 000 triangoli. **U** crea prima la chiave API, approva la spesa in crediti e sceglie il risultato migliore.
3. Rig e clip, due strade:
   - **C** (Meshy) `meshy_rig` con `height_meters: 1.8`, poi `meshy_animate` con le azioni scelte da `meshy_list_animations`.
   - **U** (Mixamo, dal sito) carica la mesh senza rig, sistema i marcatori, sceglie le clip, scarica gli FBX. Più scelta e clip migliori, ma tutto a mano.
4. **C** (Blender MCP) Importa, rinomina le azioni con i nomi del contratto, toglie lo spostamento orizzontale delle anche, mette ogni azione su una traccia NLA, liscia le normali, porta i materiali a colore di base più texture, esporta GLB.
5. **C** `gltf-transform` e copia in `docs/modelli/`.
6. **U** Controlla il viso in primissimo piano (`index.html?scena=cameriere`). Se non regge, tiene la pipeline A per gli oggetti e passa alla B per il festeggiato.

### Pipeline B: Character Creator → Blender → toon → GLB (un fine settimana)

La più curata per il festeggiato. Usa quello che l'utente conosce già.

1. **U** (CC) Costruisce il personaggio: proporzioni un po' caricate, barba corta, gilet, camicia con le maniche arrotolate, coppola. Niente capelli a carte sotto la coppola.
2. **U** (CC) Riduce: ActorBUILD (circa 20 000 poligoni) per il festeggiato, perché arriva in primissimo piano. Riduce a parte vestiti e accessori. Unisce i materiali dove può.
3. **U** (CC o iClone) Prepara le clip: attesa col bicchiere, accovacciarsi, rialzarsi, corsetta sul posto, puntare il braccio destro. Durate e regole al capitolo 3.
4. **U** Esporta FBX con il preset per Blender, mesh e movimenti.
5. **C** (Blender MCP, con l'add-on CC/iC Blender Tools installato dall'utente) Importa. Cancella le mesh con trasparenza (occlusione degli occhi, linea lacrimale, ciglia a carte). Unisce le mesh. Riduce a uno o due materiali con colore di base. Limita a 4 pesi per vertice. Tiene solo le ossa che deformano.
6. **C** Espressioni: mette i cursori del profilo facciale nella posa voluta, crea una shape key "dal mix" per ciascuna delle cinque (`sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato`), poi cancella tutte le altre. **U** giudica le cinque facce.
7. **C** Rinomina le azioni, le mette nell'NLA, esporta GLB (opzioni al 3.7), ottimizza, copia in `docs/modelli/bersaglio.glb`, aggiorna `modelli.js`.
8. **U** Verifica la licenza dei contenuti CC usati (5.1) prima di pubblicare.

Variante senza Blender: FBX → Houdini (FBX Character Import) → glTF Character Output con "Multiple Clips", pilotato dal server MCP di Houdini. Possibile sulla carta, non provato.

### Pipeline C: Houdini via MCP per arredi e scenografia (da un'ora a un fine settimana)

1. **U** Avvia Houdini e il server (`import hrpyc; hrpyc.start_server()`). Controlla che la sua licenza permetta l'export glTF.
2. **C** Lavora in una **scena nuova** e salvata a parte, mai in quella dell'utente. Costruisce gli arredi in modo procedurale: tavolo, sedia, vaso con pianta, cipresso, tenda a righe, facciata con persiane, ringhiera, festoni.
3. **C** Per ogni pezzo: unità in metri, origine a terra, normali morbide (Normal SOP con angolo largo), colore nel materiale Principled, attributo `name` o `path` per i nodi che devono avere un nome.
4. **C** Controlla con `render_viewport` o `render_quad_view`, poi esporta con il ROP glTF: formato `.glb`, **Export Cameras e Export Lights spenti**, Draco spento.
5. **C** `gltf-transform` e copia in `docs/modelli/`. Per l'ambiente intero rispetta le misure di `MODELLI.md` e quelle mancanti elencate al 6.4.
6. **U** Guarda e approva. Per la scenografia intera conviene importare prima in Houdini una sagoma di riferimento della scena in codice.

Alternativa più rapida per gli arredi: kit CC0 (KayKit e Kenney hanno cibo, tavoli, sedie) cercati e importati da Blender con `search_assets` / `import_asset`.

### Pipeline D: VRoid (solo se piace lo stile anime)

VRoid Studio → esporta `.vrm` con riduzione di poligoni e materiali → Blender (import VRM) → via le ossa dei capelli e le mesh trasparenti → clip Mixamo con retargeting → GLB. Molto lavoro per togliere peso. Non la consiglio qui.

---

## 3. Vincoli di animazione

### 3.1 Cosa passa in un GLB e cosa no

| Passa | Non passa |
|---|---|
| Rotazione, posizione e scala di ossa e nodi, campionate a fotogrammi | IK, vincoli, driver: vanno **cotti** sulle ossa prima |
| Più clip con un nome nello stesso file | Bendy bones, forme personalizzate delle ossa, modalità speciali di ereditarietà della scala |
| Skinning con 4 pesi per vertice | Più di 4 pesi: lo standard li ammette, Three.js legge solo il primo gruppo (`JOINTS_0`, `WEIGHTS_0`) |
| Morph target (posizione, e se vuoi normali) e animazione dei loro pesi | Simulazioni (stoffa, capelli): solo se cotte su ossa, e pesano |
| Interpolazione lineare, a gradini, cubica | Animazione di materiali, visibilità, camere: serve `KHR_animation_pointer`, che il `GLTFLoader` r170 non legge da solo |
| Vertex color, attributi personalizzati con nome che inizia per `_` | Scala non uniforme su ossa genitore con figli ruotati: produce deformazioni a taglio |

In Blender l'esportatore fa il campionamento da solo ("Sampling Animations"). Con "Export Deformation Bones Only" l'animazione viene cotta sulle ossa che deformano. Fonte: manuale dell'esportatore glTF di Blender, https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html (a me dava 403; ho letto lo stesso testo nel repository: https://github.com/KhronosGroup/glTF-Blender-IO/blob/main/docs/blender_docs/scene_gltf2.rst).

### 3.2 Clip: nomi, più clip, durate

- **Nome della clip** = nome dell'azione in Blender (modalità "Actions") o della traccia NLA (modalità "NLA Tracks"). Il manuale avverte: per esportare più azioni devono essere **parcheggiate** (Stash) o spinte nell'NLA, ognuna sulla sua traccia. Un'azione non collegata all'oggetto non viene esportata.
- Il `GLTFLoader` **non** cambia i nomi delle clip. Cambia invece i nomi dei nodi: spazi in `_`, e toglie `.` `:` `[` `]` `/`. Così `mixamorig:Head` diventa `mixamorigHead` e `hand.R` diventa `handR`. Conserva però il nome originale in `userData.name`. (Letto nel file `docs/vendor/GLTFLoader.js`.)
- Usa direttamente i nomi del contratto: `fermo`, `schiva`, `rialzati`, `cammina`, `punta`, `spavento`. Sono gli unici che il riconoscimento automatico trova senza ambiguità (provato, vedi 6.3).
- In Houdini: "Clip Name" per una clip, oppure più clip con Merge Packed e un attributo con il nome.
- **Durate che il copione si aspetta** (lette in `docs/js/scene/mira.js`):

| Azione | Quando parte | Entro quando deve essere compiuta | Poi |
|---|---|---|---|
| `schiva` | Allo sparo | 0,1–0,3 s (il palloncino scoppia a 0,05 s, "Mancato" a 0,5 s) | Resta giù fino a 1,5 s |
| `rialzati` | 1,5 s dopo lo sparo | Entro 1 s circa (a 3,0 s parte la camminata) | Il gioco lo gira verso la camera |
| `cammina` | 3,0 s | Ciclo | Il gioco lo sposta di 4,7 m in 1,5 s: **3,1 m/s, è una corsetta** |
| `punta` | Nel primissimo piano | Braccio teso entro 0,7 s (il tappo parte a 0,75 s) | Resta lì |
| `spavento` | 0,14 s dopo lo sparo | Sussulto di 0,3–0,6 s | Deve tornare alla posa di attesa |

Una clip di libreria per "accovacciarsi" dura spesso un secondo o più: va tagliata o accelerata nel programma 3D, finché il gioco non adatta da solo la velocità (proposta al 6.5).

### 3.3 Sul posto o con spostamento

- Tutte le clip **sul posto**. Le anche possono salire e scendere (accovacciarsi), ma non spostarsi in orizzontale né ruotare su se stesse: girarsi, andare via e ricomparire sono trasformazioni che il gioco applica alla radice.
- Mixamo: spunta "In Place" dove c'è. Dove non c'è, in Blender si azzerano le curve X e Z della posizione delle anche.
- Quaternius fornisce già le due versioni (con e senza root motion).

### 3.4 Portare le clip di Mixamo su un altro scheletro

| Situazione | Strada |
|---|---|
| Personaggio senza rig (AI, scolpito) | Caricalo su Mixamo: riceve lo scheletro Mixamo e tutte le clip funzionano senza retargeting. È la strada più semplice |
| Personaggio Character Creator | Retargeting in Blender con CC/iC Blender Tools (verificato che lo offre). In alternativa importare il movimento in CC/iClone con il profilo Mixamo (a memoria, non verificato) |
| Rig Rigify o altro in Blender | Add-on di retargeting (Rokoko gratuito, Auto-Rig Pro a pagamento): a memoria, non verificati oggi |
| In Houdini | KineFX: Rig Match Pose, Map Points, Full Body IK, poi cottura. Non provato |
| Nel browser | `SkeletonUtils.retargetClip` è già in `docs/vendor/`. Funziona ma va regolato osso per osso: meglio farlo prima, non sul telefono |
| Meshy con `skeleton_template: mixamo` | In teoria accetta clip Mixamo. Non verificato |

Trappola nota di Mixamo in Blender: l'armatura importata ha scala 0,01. Se "applichi la scala" senza riscalare le curve di posizione delle anche, il personaggio vola via di cento volte. O la lasci com'è (il GLB funziona lo stesso), o correggi anche le curve.

### 3.5 Morph target in Three.js r170

- Three.js r170 usa solo WebGL 2 e mette i morph in una texture a virgola mobile: non c'è più il vecchio limite di 8. Il costo però cresce con **vertici × numero di morph** (raddoppia con le normali dei morph). Su alcuni telefoni sono stati segnalati problemi con molti morph. Fonti (forum): https://discourse.threejs.org/t/having-more-than-8-morph-targets/26859 · https://discourse.threejs.org/t/gltf-morph-animation-retention-limits/41762
- `three-vrm` ha una funzione apposta, `combineMorphs`, descritta come rimedio ai crash per troppi morph sui telefoni: conferma che il rischio è reale.
- Regola pratica: **solo i 5 morph del contratto**, senza normali dei morph ("Shape Key Normals" spento), sulla sola mesh del viso. Un profilo ARKit da 52 o un profilo CC completo non vanno mai esportati interi.
- I nomi dei morph stanno in `extras.targetNames` della mesh: Blender li scrive, `gltfpack` li conserva (verificato sulla sua pagina), il `GLTFLoader` li legge da lì.
- In Blender, "Apply Modifiers" e shape key non vanno d'accordo (l'avviso è nel suggerimento dell'opzione; a memoria). Applica i modificatori a mano prima di creare le shape key.

### 3.6 Budget realistici per un telefono di fascia media

Sono **stime prudenti mie**, non misure. L'unico numero con una fonte è quello delle draw call: PlayCanvas indica 100–200 come obiettivo per i telefoni di fascia bassa (https://developer.playcanvas.com/user-manual/optimization/guidelines/). Per misurare davvero: `renderer.info.render.calls` e `renderer.info.render.triangles`.

| Voce | Festeggiato | Ogni figurante | Oggetto | Ambiente | Totale scena |
|---|---|---|---|---|---|
| Triangoli | fino a 15 000–20 000 | 3 000–6 000 | 200–2 000 | fino a 30 000 | sotto 100 000 nei file (il contorno li raddoppia a schermo) |
| Ossa | 25–65 | 20–30, senza dita | — | — | — |
| Pesi per vertice | 4 | 4 | — | — | — |
| Materiali (ognuno = 2 draw call col contorno) | 1–2 | 1 | 1 | pochi, con atlante | sotto 150 draw call |
| Texture | 1 da 1024 px, meglio 512 | 256–512, o tavolozza | 256 | 1024 | sotto 50–60 MB in memoria video |
| Morph | 5 | 0–2 | — | — | — |
| Peso del file | 600–800 KB | 150–250 KB | 20–80 KB | fino a 500 KB | **2–3 MB**, non 5 |

Note:

- Una texture 1024×1024 occupa circa 5,6 MB di memoria video una volta aperta, qualunque sia il peso del file: senza KTX2 non resta compressa.
- Un personaggio esterno con una mesh sola costa 2 draw call (corpo e contorno). Il pupazzo in codice ne costa decine. I modelli esterni possono quindi **alleggerire** la scena.
- `SPEC.md` (riga 122) dice "peso totale della pagina sotto 1 MB". `three.module.min.js` da solo è 692 KB non compresso. Il limite va riscritto.
- Su rete mobile 3 MB sono qualche secondo: i modelli vanno scaricati mentre l'utente guarda la busta e il dossier.

### 3.7 Esportare da Blender: opzioni

Bozza di chiamata che Claude può eseguire via MCP. I nomi dei parametri vanno controllati sulla versione di Blender installata.

```python
bpy.ops.export_scene.gltf(
    filepath="bersaglio.glb", export_format="GLB", use_selection=True,
    export_yup=True, export_cameras=False, export_lights=False,
    export_apply=False,                 # con le shape key i modificatori si applicano prima, a mano
    export_tangents=False, export_attributes=True,
    export_image_format="WEBP",
    export_skins=True, export_influence_nb=4, export_all_influences=False, export_def_bones=True,
    export_morph=True, export_morph_normal=False, export_morph_tangent=False,
    export_animations=True, export_animation_mode="ACTIONS",
    export_force_sampling=True, export_optimize_animation_size=True,
    export_draco_mesh_compression_enable=False,
)
```

### 3.8 Ottimizzare senza decoder

Il lettore attuale apre senza aggiungere niente: `KHR_mesh_quantization`, `KHR_texture_transform`, `KHR_materials_unlit`, `EXT_texture_webp`, `EXT_texture_avif`, accessor sparsi. (Letto in `docs/vendor/GLTFLoader.js`; la pagina di Three.js conferma: https://threejs.org/docs/pages/GLTFLoader.html)

**Si può usare**

```bash
npm install --global @gltf-transform/cli
gltf-transform inspect bersaglio.glb            # triangoli, pesi, estensioni
gltf-transform resample in.glb a.glb            # toglie i fotogrammi ripetuti, senza perdita
gltf-transform prune a.glb b.glb --keep-leaves true
gltf-transform dedup b.glb c.glb
gltf-transform resize c.glb d.glb --width 1024 --height 1024
gltf-transform webp d.glb e.glb
gltf-transform quantize e.glb bersaglio.glb     # circa metà peso sulla geometria
```

Oppure `gltfpack -i in.glb -o out.glb -kn -km -ke`: quantizza, riordina, ricampiona le animazioni. `-kn` conserva i nodi con un nome (serve per `tappo` e per le ossa), `-km` i materiali, `-ke` gli extra. Fonte: https://meshoptimizer.org/gltf/

**Non usare**

| Cosa | Perché |
|---|---|
| `gltf-transform optimize` con le opzioni predefinite | Di suo comprime con **meshopt**, appiattisce la gerarchia e unisce le mesh: richiede un decoder e cancella il nodo `tappo`. (Verificato nel sorgente della CLI.) Se proprio serve: `--compress quantize --texture-compress webp --texture-size 1024 --flatten false --join false --simplify false --palette false` |
| `gltf-transform draco`, `meshopt`, `etc1s`, `uastc` | Vogliono un decoder |
| `gltfpack -c`, `-cc`, `-cz`, `-tc` | Meshopt e KTX2 |
| In Blender: sezione "Compression" (Draco o Meshopt), immagini KTX | Come sopra |

**Cosa servirebbe aggiungere in `docs/vendor/` per usare la compressione** (pesi letti su unpkg, Three.js 0.170.0)

| Decoder | File | Peso | Vale la pena? |
|---|---|---|---|
| Meshopt | `meshopt_decoder.module.js` | 25 KB | **Sì**, se i modelli superano i 2 MB. Una riga: `loader.setMeshoptDecoder(MeshoptDecoder)`. Comprime anche animazioni e morph. Attenzione: r170 legge solo `EXT_meshopt_compression`, non la variante `KHR_` (quindi niente `gltfpack -cz`) |
| Draco | `DRACOLoader.js` + `draco_decoder.wasm` (192 KB, versione glTF) + `draco_wasm_wrapper.js` (58 KB) | circa 270 KB | No: pesa più di quanto fa risparmiare qui, e non comprime le animazioni |
| KTX2 | `KTX2Loader.js` + `basis_transcoder.wasm` (527 KB) + `basis_transcoder.js` (58 KB) | circa 600 KB | No: con poche texture da 512–1024 px basta WebP |

Fonte dei pesi: https://unpkg.com/three@0.170.0/examples/jsm/libs/?meta

---

## 4. Cel shading su modelli esterni

### 4.1 Cosa rende bene con `MeshToonMaterial`

- **Colori piatti** per materiale, o una **tavolozza** (texture piccola a tasselli o a gradiente, come nei pacchetti KayKit).
- **Texture dipinte senza ombre**: righe, bottoni, barba, sopracciglia.
- **Vertex color**: `toonDa` li conserva.
- Forme arrotondate con normali morbide: le tre fasce di tono cadono pulite.

Rende male:

- Texture con luci e ombre già dipinte (tipiche dei modelli AI e di VRoid): l'ombra dipinta si somma a quella del toon. Per queste è meglio il materiale **unlit** (`KHR_materials_unlit`) con `stile: "originale"`.
- Normali rumorose (mesh AI non ripulite): le fasce di tono diventano macchie. Rimedio: remesh e normali lisciate.
- Normal map, metallo, rugosità: `toonDa` li scarta. Con `stile: "originale"` i materiali PBR metallici vengono quasi neri, perché la scena non ha una mappa d'ambiente.

### 4.2 Il contorno a scafo rovesciato: problemi e rimedi

| Problema | Perché succede | Rimedio |
|---|---|---|
| Il bordo si apre sugli spigoli vivi | Nel GLB uno spigolo vivo ha vertici doppi con normali diverse: lo scafo si separa | Normali morbide nel modello; oppure normali lisciate calcolate dal gioco (sotto) |
| Sagome nere su ciglia, capelli a carte, vetri | Lo scafo non conosce la trasparenza della texture | Niente contorno sui materiali trasparenti o a ritaglio; meglio non usare carte |
| Interno nero di maniche, gonne, colli | Le facce posteriori dello scafo si vedono dentro le mesh aperte | Chiudere le aperture, oppure accettarlo: dentro è scuro comunque |
| Mesh a due facce (foglie, carta, tende) | Scafo e facce posteriori si sovrappongono | Niente contorno sui materiali a due facce; oppure dare spessore alla mesh |
| Occhi, denti, lingua con un bordo pesante | Sono mesh separate dentro la testa | Escluderle dal contorno per nome |
| Bordo troppo spesso su dettagli piccoli (dita, labbra) | Lo spessore è costante in pixel | Uno spessore per vertice (sotto) |

**Normali lisciate calcolate al caricamento.** È il rimedio che toglie più lavoro all'utente: il gioco, per ogni mesh, fa la media delle normali dei vertici che stanno nello stesso punto e la salva in un attributo usato solo dal contorno. Lo scafo resta chiuso anche con spigoli vivi, e la mesh visibile non cambia. Bozza non provata:

```js
function lisciaNormali(geo, passo = 1e-4) {
  const p = geo.attributes.position, n = geo.attributes.normal, somme = new Map();
  const chiave = (i) => `${Math.round(p.getX(i) / passo)},${Math.round(p.getY(i) / passo)},${Math.round(p.getZ(i) / passo)}`;
  for (let i = 0; i < p.count; i++) {
    const s = somme.get(chiave(i)) || somme.set(chiave(i), [0, 0, 0]).get(chiave(i));
    s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
  }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const s = somme.get(chiave(i)), l = Math.hypot(s[0], s[1], s[2]) || 1;
    out.set([s[0] / l, s[1] / l, s[2] / l], i * 3);
  }
  geo.setAttribute("normaleContorno", new THREE.BufferAttribute(out, 3));
}
```

Il `passo` va rapportato alla grandezza della mesh (con la quantizzazione le posizioni sono numeri interi). Negli shader del contorno si legge `normaleContorno` al posto di `normal`.

**Stessa cosa fatta nel programma 3D.** Si può salvare la normale lisciata in un attributo personalizzato: Blender esporta gli attributi il cui nome inizia con `_` (opzione "Attributes"), Houdini lo stesso con "Export Custom Attributes", e il `GLTFLoader` li carica con il nome in minuscolo (`_NORMALE_CONTORNO` → `geometry.attributes._normale_contorno`). Stessa strada per uno **spessore per vertice** (`_SPESSORE`, da 0 a 1) o per usare un canale del vertex color come spessore.

### 4.3 Come fanno VRM e MToon

La specifica `VRMC_materials_mtoon` (verificata) descrive:

- due colori, base e ombra (`shadeColorFactor`, con una sua texture), separati da una soglia regolabile (`shadingShiftFactor`, `shadingToonyFactor`);
- un contorno disegnato in un **passaggio separato**, con larghezza in metri (`worldCoordinates`) o costante sullo schermo (`screenCoordinates`), un fattore di larghezza e una **texture che la modula** (`outlineWidthMultiplyTexture`), un colore del contorno;
- ripieghi dichiarati: se MToon non è supportato si può usare unlit; se il passaggio in più costa troppo, il contorno si può omettere.

In pratica è la stessa tecnica del gioco (scafo lungo le normali), con in più la maschera di spessore. Il gioco fa già la versione "costante sullo schermo". Fonte: https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md

### 4.4 Alternative

- **Unlit con ombre dipinte**: nessun calcolo di luce, aspetto identico su ogni telefono. Buono per sfondi e oggetti lontani, e per modelli AI o VRoid.
- **Toon del gioco più tavolozza**: il compromesso migliore per personaggi e oggetti nuovi.
- **Un terzo stile `"piatto"`** in `vesti` (materiale di base con la sola texture) coprirebbe i file che non dichiarano unlit ma hanno ombre dipinte.

---

## 5. Licenze e privacy per un repository pubblico

Non è un parere legale. Punto di partenza: un `.glb` in `docs/` è scaricabile da chiunque, e in un repository pubblico resta nella cronologia e nei fork anche dopo averlo tolto.

### 5.1 Cosa si può ridistribuire

| Origine | Si può mettere nel repository pubblico? | Fonte |
|---|---|---|
| **CC0** (Quaternius, KayKit, Kenney, Poly Haven) | Sì, senza condizioni. Un file di crediti è comunque buona pratica | Pagine dei pacchetti |
| **CC BY** (Poly Pizza in parte, Sketchfab in parte, Meshy gratuito) | Sì, con attribuzione scritta: autore, titolo, licenza, link | https://docs.meshy.ai/en/webapp/pricing |
| **Meshy a pagamento** | Sì: licenza privata, l'utente è titolare del risultato | idem |
| **Tripo gratuito** | Incerto: le pagine di Tripo si contraddicono | https://www.tripo3d.ai/help/privacy-policy/can-i-use-models-commercially (403) |
| **Hunyuan3D** | No dall'Italia: la licenza esclude l'Unione Europea | https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE |
| **Mixamo** (personaggi e clip) | Zona grigia. Permesso: usarli dentro un progetto, anche commerciale. Vietato: distribuire i file grezzi di personaggi o animazioni, anche gratis, e usarli per addestrare modelli. Un GLB con le clip cotte dentro un sito pubblicato è "dentro un progetto"; lo stesso file in un repository pubblico assomiglia a ridistribuire | FAQ Mixamo del 2022: https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400 |
| **Character Creator** | Zona grigia. La licenza Standard permette di esportare verso altri programmi e di usare i contenuti in giochi e app (un personaggio per licenza, per i componenti CC). Non parla di repository pubblici; vieta gli usi che fanno concorrenza a Reallusion, come i mercati di modelli 3D, e rimanda alla licenza Enterprise per la ridistribuzione. Niente file sorgente CC nel repository; solo il GLB finale, ridotto e fuso | https://www.reallusion.com/license/content.html |
| **VRoid** | Sì per ciò che crei con mesh, texture e preset del programma, salvo clausole particolari degli elementi usati | https://vroid.com/en/studio/guidelines |
| **Modelli scaricati** (Sketchfab, negozi) | Solo se la licenza del singolo modello lo dice | — |

Consigli pratici:

- Tieni in `docs/modelli/` un file `CREDITI.md`: per ogni `.glb` origine, autore, licenza, link.
- I file di lavoro (`.blend`, `.hip`, FBX di Mixamo, progetti CC) stanno **fuori** dal repository.
- Se usi Mixamo o CC e vuoi stare tranquillo: chiedi conferma al fornitore, oppure usa clip CC0 (Quaternius), oppure dopo la festa spegni Pages e rendi privato il repository.
- GitHub Pages: sito fino a 1 GB, 100 GB al mese di banda (limite morbido). Qui non è un problema. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

### 5.2 Modelli generati da AI

- Leggi le condizioni del piano che usi nel giorno in cui generi: cambiano spesso.
- Con i piani gratuiti il risultato può essere pubblico nella galleria del servizio e usato per l'addestramento (Tripo lo dichiara per gli utenti gratuiti).
- Non generare personaggi o marchi riconoscibili. `CLAUDE.md` lo vieta già per 007 e per le serie TV.

### 5.3 Il viso di una persona reale

- **Niente foto reali caricate su un generatore con piano gratuito.** L'immagine e il modello 3D che ne esce possono diventare pubblici e servire all'addestramento. Usa un disegno, oppure un piano che garantisca modelli privati.
- **Somiglianza per segni, non per biometria.** Coppola, barba corta, gilet e spritz bastano agli invitati per riconoscerlo. Un viso ricostruito da foto, con texture fotografica e rig, messo in un repository pubblico, è materiale pronto per chi vuole farne un uso improprio, e non si ritira più.
- `CLAUDE.md` dice già: nome in codice, niente foto reali se il festeggiato non lo chiede. Un modello 3D somigliante ricade nello stesso principio: serve il suo sì esplicito.
- **Gli altri sette non devono assomigliare a invitati veri** senza il loro consenso.
- Pubblicare dati di una persona su una pagina aperta a chiunque di solito non rientra nell'esenzione "uso personale o domestico" delle regole europee sulla protezione dei dati (sentenza Lindqvist; il considerando 18 del GDPR lascia però spazio alle attività online private). Sintesi: https://www.thomashelbing.com/en/wissen/dsgvo-hub/rechtsprechung/1.4.43-eugh-lindqvist · https://dataprotection.ie/en/faqs/general/what-household-exemption . In Italia vale anche il diritto all'immagine (consenso al ritratto): riferimento a memoria, non verificato oggi.
- Aiuta un `<meta name="robots" content="noindex">` nella pagina, se non c'è già.

---

## 6. Critica del contratto

Confronto fra `progetto/MODELLI.md`, `docs/js/modelli.js`, `docs/js/attori.js` (più `tre.js`, `mondo.js`, `scene/mira.js`, `istantanee.js` dove serve) e quello che ho trovato. Le espressioni regolari le ho provate con uno script su elenchi di nomi reali; lo script era temporaneo e non fa parte del repository.

L'impianto è buono: i tre livelli, il ripiego sulla versione in codice, le sole tre ossa richieste, gli oggetti in mano che non dipendono dall'orientamento dell'osso. I punti sotto riguardano quello che succede con file veri.

### 6.1 Errori

| # | Dove | Problema | Correzione proposta |
|---|---|---|---|
| E1 | `attori.js:107` e `:132`; `MODELLI.md:92` | **La testa di Mixamo non viene riconosciuta.** `GLTFLoader` trasforma `mixamorig:Head` in `mixamorigHead`; la regex vuole un carattere non-lettera prima di `head`. Falliscono anche Rigify con sole ossa deform (`DEF-spine.006`), Auto-Rig Pro (`head.x`), Advanced Skeleton (`Head_M`). Il contratto promette Mixamo | Provare la regex su `n.userData.name` (il nome originale, che `GLTFLoader` conserva: `GLTFLoader.js:4278`), dove il `:` c'è ancora. Allargare a `head([._-]?[xm])?$`. Ripiego: l'osso genitore degli occhi, o l'ultimo della catena della spina |
| E2 | `attori.js:132` | **Nome esplicito con spazi mai trovato.** Il codice toglie gli spazi, `GLTFLoader` li cambia in `_` (`GLTFLoader.js:3657`): `"Bip001 R Hand"` non corrisponde. Inoltre non controlla `isBone` (può agganciare una mesh omonima) e non considera i doppioni rinominati `Nome_1` (`GLTFLoader.js:3659-3661`) | Confrontare con `userData.name`, oppure con `THREE.PropertyBinding.sanitizeNodeName(voluto)`; preferire i nodi `isBone` |
| E3 | `attori.js:112` e `:296` | **`fermo` aggancia la clip sbagliata.** `find` prende la prima in ordine di file. `stand` sta dentro "StandUp" e "Stand To Crouch"; `idle` sta dentro "Crouch_Idle_Loop", "2H_Melee_Idle", "Jump_Idle". Nella prova: KayKit → `2H_Melee_Idle`, stile Quaternius → `Crouch_Idle_Loop` | Punteggio: nome uguale > parola intera > contiene; scartare i candidati che contengono parole di un'altra azione; togliere `stand` da `fermo`; avviso in console quando i candidati sono più d'uno |
| E4 | `attori.js:114` | **`rialzati` non trova i nomi più comuni**: "Stand Up", "Standing Up", "Crouch To Stand", "GetUp" (la regex non ammette lo spazio) | `stand(ing)?[\s_-]?up`, `get[\s_-]?up`, `to[\s_-]?stand`, `rise`, `rialza` |
| E5 | `istantanee.js:30-39` e `:43-56`; `attori.js:401-403` | **Un modello con scheletro appare in T-pose** finché nessuno chiama `ciclo()`. Il ritratto del dossier e le due vedute vengono scattati senza chiamarlo. Con "riduci movimento" la versione in codice salta i cicli; quella a modello li suona lo stesso, e se li saltasse resterebbe in T-pose | In `attoreModello`, alla creazione: suonare subito `fermo` e fare `mixer.update(0)`. Con `ridotto()`: `timeScale = 0` sul primo fotogramma |
| E6 | `attori.js:368`, `:305` | **Resta accovacciato.** Se c'è la clip `schiva` ma mancano `rialzati` e `fermo`, `suona("fermo")` non fa niente e la clip `schiva` resta bloccata sull'ultimo fotogramma mentre la scena lo gira e lo fa camminare | Se non c'è niente da suonare: `inCorso.fadeOut(durata)` |
| E7 | `attori.js:304-306`; `mira.js:412-415` | **I figuranti restano congelati dopo lo spavento.** La clip suona una volta e si blocca sull'ultimo fotogramma; `fermo` è stato sfumato a zero | Ascoltare l'evento `finished` del mixer e tornare a `fermo` con dissolvenza. Vale anche per `rialzati` |
| E8 | `attori.js:360` contro `:223`; `mira.js:492` | `impugna` del modello ignora `{ segueBraccio }` | Implementarlo (saltare il raddrizzamento per quella mano) o toglierlo dall'interfaccia |
| E9 | `attori.js:332-338`, `:350-358`; `MODELLI.md:98` | **Un solo morph per espressione.** Con ARKit e Character Creator, che dividono sinistra e destra, viene mosso solo il lato sinistro: sorriso storto, `beato` diventa un occhiolino. `aggrottato` trova `mouthFrown` (la bocca), non le sopracciglia. Con VRoid `sorriso` e `beato` non si trovano. `voce.morph` non accetta elenchi | Accettare un elenco o un oggetto con pesi (`{ sorriso: { Mouth_Smile_L: 1, Mouth_Smile_R: 1 } }`); prendere tutte le corrispondenze L/R; aggiungere `joy`, `fun`, `close`, `brow.?down` |
| E10 | `tre.js:126-150`, `:108-120` | **Contorno su materiali trasparenti, a ritaglio o a due facce**: lo scafo ignora l'alfa, quindi ciglia, capelli a carte, occlusione degli occhi (`CC_Base_EyeOcclusion`, `CC_Base_TearLine`), vetri diventano sagome nere. `toonDa` non copia `depthWrite` (che `GLTFLoader` mette a falso per i materiali sfumati: `GLTFLoader.js:3581`) | Niente contorno se `transparent`, `alphaTest > 0` o `side === DoubleSide`; copiare `depthWrite`; opzione `contorno: { escludi: [nomi] }` |
| E11 | `attori.js:80-84`; `MODELLI.md:50` | **Con `altezza` il modello viene ricentrato sulla scatola.** Contraddice "origine al centro dei piedi": un modello asimmetrico (braccio alzato, visiera, oggetto in mano) si sposta. Su un oggetto in mano cancella il punto di presa | Con `altezza` solo scalare; appoggiare a terra solo personaggi e arredi; mai centrare in x e z, oppure opzione `centra` |
| E12 | `SPEC.md:122` contro `MODELLI.md:52` | Due budget incompatibili: "pagina sotto 1 MB" e "scena sotto 5 MB". Three.js da solo è 692 KB | Un numero solo. Proposta: modelli 2–3 MB in tutto |
| E13 | `MODELLI.md:124` | Cita `strumenti/esporta.html`, che non esiste (non c'è la cartella, né `GLTFExporter` in `docs/vendor/`) | Farlo o togliere il paragrafo |
| E14 | `MODELLI.md:87` | "Applica tutte le trasformazioni" rompe le clip di Mixamo (armatura a scala 0,01: le curve delle anche restano in centimetri) | "Applica scala e rotazione alle mesh. L'armatura importata da FBX lasciala com'è, oppure correggi anche le curve di posizione" |

### 6.2 Dove si rompe o dà un risultato sbagliato con file reali

| # | Dove | Problema | Correzione proposta |
|---|---|---|---|
| R1 | `tre.js:135-137`; `attori.js:70`; `SkeletonUtils.js:371-390` | Dopo `SkeletonUtils.clone` corpo e contorno hanno **due scheletri distinti**: le matrici delle ossa si calcolano due volte per ogni mesh | Dopo il clone: `contorno.bind(genitore.skeleton, genitore.bindMatrix)` |
| R2 | `attori.js:321`; `mira.js:491-492` | **La presa è al polso.** L'origine dell'osso mano è il polso (Mixamo, CC, VRM). In primissimo piano la bottiglia esce dal polso | Spostare la presa verso il palmo: metà strada verso il primo osso del dito medio se c'è; opzione `presa: { dx: [x, y, z], sx: [...] }` |
| R3 | `mira.js:446` | La radice percorre 4,67 m in 1,5 s: **3,1 m/s**. Una camminata sul posto pensata per 1,4 m/s scivola (si vede nel modo cameriere) | `timeScale` = velocità del gioco / velocità della clip (opzione `velocitaClip`), oppure chiedere nel contratto una corsetta |
| R4 | `attori.js:366-372`; `mira.js:409-420`, `:513` | Le clip di libreria sono più lente del copione: `schiva` deve essere giù entro 0,3 s, `punta` entro 0,75 s | L'attore adatta la velocità: `azione.timeScale = clip.duration / durataVoluta` |
| R5 | `attori.js:389`; `mira.js:437`, `:448` | Il `fermo` del festeggiato è "beve". Dopo la camminata il primissimo piano torna su `fermo`: mima il bere con la mano vuota a 1,2 m dalla camera | Due azioni: `attesa` (alla festa) e `fermo` (neutro), con ripiego di `attesa` su `fermo` |
| R6 | `attori.js:409`, `:412` | I punti di mira non seguono le clip: il petto usa solo `corpo.scale.y`, e senza osso testa nemmeno la testa scende. Durante `schiva` il mirino e l'aiuto puntano dove lui non c'è più | Usare un osso del busto se c'è (`spine`, `chest`); documentare il limite |
| R7 | `attori.js:409`; `mira.js:488-490` | Lo scarto fisso di 0,05 × altezza sopra l'osso testa va bene per proporzioni realistiche. Con teste grandi (VRoid, Kenney) il primissimo piano taglia il viso | Opzione `centroTesta` in metri, o usare l'osso finale della testa quando c'è |
| R8 | `tre.js:126` | **Luci e camere dentro il `.glb`** entrano in scena e raddoppiano la luce. Houdini le esporta se non si spengono | Togliere i nodi `isLight` e `isCamera` al caricamento |
| R9 | `attori.js:45`; `mira.js:42`; `istantanee.js:12` | **Nessun tempo massimo.** `caricaModelli()` è attesa prima della scena di mira e prima delle foto del dossier. Con rete lenta l'utente aspetta senza uscita | Scadenza di 6–8 s, poi versione in codice e modelli in ritardo ignorati; avviare lo scarico già dalla prima schermata |
| R10 | `attori.js:353-355` | Per ogni indice di morph si rifanno tutte le ricerche con regex: con un profilo CC da 150 morph su più mesh è uno scatto proprio al momento dello sparo | Calcolare una volta la mappa espressione → indici |
| R11 | `mondo.js:290`, `:303`, `:325`… | Un figurante statico modellato già col bicchiere in mano riceve comunque l'oggetto in codice | Opzione `oggetto: false` nella voce |
| R12 | `attori.js:287`; `MODELLI.md:45` | `sedutoY` abbassa un modello in piedi: le gambe finiscono sotto il pavimento | Dire nel contratto che la nonna va modellata o animata già seduta, con l'origine a terra |
| R13 | `attori.js:401-403` | Se i figuranti condividono la clip `fermo` si muovono all'unisono | Sfasare l'inizio (`azione.time` casuale) e variare la velocità del 10% |
| R14 | `tre.js:133`; `GLTFLoader.js:3406` | Mesh senza normali: `GLTFLoader` usa lo shading piatto, `toonDa` non lo copia e `vesti` salta il contorno | `computeVertexNormals()` al caricamento |
| R15 | `mira.js:76-80` | Se un ottimizzatore fonde le mesh, il nodo `tappo` sparisce: il gioco ne aggiunge uno suo e quello fuso resta nella bottiglia | Scriverlo nel contratto: `gltfpack -kn`, mai `join` o `flatten` |
| R16 | `attori.js:296` | Un nome sbagliato in `voce.clip` non dà nessun avviso | `console.warn` con l'elenco delle clip presenti nel file |
| R17 | `attori.js:405-414` | `punti()` crea 3–4 vettori per attore a ogni fotogramma | Riusare vettori |
| R18 | `mondo.js:454-459` | Con `stile: "originale"` i materiali PBR metallici vengono quasi neri: non c'è una mappa d'ambiente | Scriverlo nel contratto; valutare uno stile `"piatto"` |

### 6.3 Nomi che il riconoscimento automatico non copre

Risultati della prova (nomi come arrivano dopo `GLTFLoader`).

**Ossa**

| Scheletro | `testa` | `manoDx` / `manoSx` |
|---|---|---|
| Mixamo (`mixamorig:Head`) | **No** | Sì |
| Mixamo, variante `mixamorig1:` | Sì, per caso (la cifra fa da separatore) | Sì |
| CC_Base (`CC_Base_Head`, `CC_Base_R_Hand`) | Sì | Sì |
| Rigify, solo ossa deform (`DEF-spine.006`, `DEF-hand.R`) | **No** | Sì |
| Rigify completo | Sì (`head`) | Sì, ma trova prima `ORG-hand` |
| Metarig di Blender (`spine.006`, `hand.R`) | **No** | Sì |
| VRoid / VRM (`J_Bip_C_Head`, `J_Bip_R_Hand`) | Sì | Sì |
| Unreal (`head`, `hand_r`) | Sì | Sì, ma corrisponde anche `ik_hand_r` |
| Unity, HumanIK (`Head`, `RightHand`) | Sì | Sì |
| 3ds Max Biped (`Bip001 R Hand`) | Sì | Sì in automatico; **no** se scritto a mano in `ossa` (E2) |
| Auto-Rig Pro (`head.x`, `hand.r`) | **No** | Sì |
| Daz Genesis 8 e 9 | Sì | Sì |
| Advanced Skeleton di Maya (`Head_M`, `Wrist_R`) | **No** | **No** |
| MakeHuman predefinito (`wrist.R`) | Sì | **No** |
| Kenney mini (`arm-right`) | Sì | **No** |
| Nomi italiani (`testa`, `mano.dx`) | **No** | **No** |
| Houdini KineFX | Nomi liberi: dipende dal rig | idem |

Per VRM c'è una strada più solida dei nomi: l'estensione elenca gli indici dei nodi per `head`, `leftHand`, `rightHand`. Si legge dal JSON del file senza `three-vrm`.

**Clip**

| Insieme di nomi | Risultato |
|---|---|
| Nomi del contratto in italiano | Tutti giusti |
| Mixamo appena scaricato (`mixamo.com`, `Armature|mixamo.com|Layer0`) | Niente: le clip hanno tutte lo stesso nome |
| Titoli Mixamo | `fermo` ha 7 candidati (anche "Stand To Crouch" e "Standing Up"); `rialzati` nessuno; `punta` corrisponde anche a "Disappointed" |
| KayKit | `fermo` → `2H_Melee_Idle`; `schiva` → `Dodge_Backward` (un salto, non un accovacciarsi); `rialzati` → `Sit_Chair_StandUp`; `spavento` → `Jump_Full_Long` |
| Stile Quaternius | `fermo` → `Crouch_Idle_Loop`; `rialzati` nessuno |
| Meshy (`Armature|walking_man|baselayer`) | Solo `cammina` |
| Predefiniti di Blender (`ArmatureAction`, `NlaTrack`) | Niente |

**Morph**

| Insieme | `sorriso` | `sorpreso` | `aggrottato` | `ghigno` | `beato` |
|---|---|---|---|---|---|
| Nomi del contratto | Sì | Sì | Sì | Sì | Sì |
| Preset VRM (`happy`, `angry`, `surprised`, `blink`) | Sì | Sì | Sì | `angry` | Sì |
| ARKit 52 | Solo `mouthSmileLeft` | No | `mouthFrownLeft` (bocca) | No | Solo `eyeBlinkLeft` |
| Character Creator | Solo `Mouth_Smile_L` | No | `Mouth_Frown_L` (bocca) | No | Solo `Eye_Blink_L` |
| VRoid (`Fcl_ALL_…`) | No (`Joy`, `Fun`) | Sì | Sì | `Angry` | No (`Fcl_EYE_Close`) |

### 6.4 Vincoli che mancano in `MODELLI.md`

1. **`fermo` è obbligatorio per ogni modello con scheletro.** La riga 75 dice "resta nella posa del file": per un file riggato quella posa è la T.
2. **Durate delle clip** (tabella al 3.2) e **velocità della camminata** (3,1 m/s).
3. **Morph: solo i cinque**, senza normali, sulla mesh del viso; niente profili ARKit o CC interi.
4. **Un materiale per personaggio, due al massimo.** Niente trasparenze, niente capelli o ciglia a carte.
5. **Niente luci e camere nel file.**
6. **Cosa il lettore accetta**: quantizzazione sì (`KHR_mesh_quantization`), WebP sì, unlit sì; Draco, Meshopt (anche la variante `KHR_`) e KTX2 no.
7. **Ottimizzatori**: conservare i nodi con un nome (`tappo`, ossa), non fondere né appiattire.
8. **Misure nominali degli arredi**, oggi solo nel codice: tavolo raggio 0,5 e alto 0,74 (`mondo.js:83-87`, scalato per raggio); vaso largo 0,4 con pianta larga circa 0,7 e alta circa 1,4 in tutto (scalato solo in altezza, `mondo.js:96-98`); cipresso alto 6 (scalato, `mondo.js:237`); palloncino largo 0,54 e alto 0,64 con la cifra verso +Z, già dipinta nel modello (`mondo.js:107-116`); sedia con seduta a 0,46; griglia larga 1,3; tavolo della torta 1,5 × 0,76 × 0,8 con la torta sopra.
9. **Per l'ambiente intero mancano**: la porta da cui esce (x 2,0; z −6,4: `mira.js:407`); le posizioni dei sette figuranti (`mondo.js:309-434`), perché lì non devono esserci muri o tavoli; la sedia della nonna (8,3; −2,3; girata di −0,8); il tavolo della torta (6,5; −3,5) e il punto dei fili dei palloncini (6,0; 0,78; −3,5); la griglia (−9,2; −3,0). Con l'ambiente esterno il fumo della griglia non viene creato (`mondo.js:464`): va detto.
10. **Scala**: molti FBX convertiti sono in centimetri. Usare `altezza`; il gioco potrebbe avvisare se un personaggio risulta più alto di 3 m o più basso di 0,3 m.
11. **Stile**: per texture con le ombre dipinte, materiale unlit e `stile: "originale"`.
12. **Nonna**: modello già seduto.
13. **Nomi**: senza spazi né accenti; clip con i nomi delle azioni.
14. **Crediti**: un `CREDITI.md` in `docs/modelli/`; niente file sorgente nel repository.

### 6.5 Miglioramenti proposti, in ordine di importanza

1. **Posa di partenza e ritorno a `fermo`** (E5, E6, E7). Senza questo ogni modello riggato mostra una T-pose nel dossier e i figuranti si congelano.
2. **Riconoscimento dei nomi**: usare `userData.name`, regex della testa, scelta delle clip a punteggio, avvisi in console con l'elenco di ciò che c'è nel file (E1–E4, R16).
3. **Tempi**: adattare `timeScale` alla durata che serve al copione e alla velocità della camminata (R3, R4).
4. **Contorno robusto**: normali lisciate calcolate al caricamento, esclusione di trasparenti e due facce, scheletro condiviso fra corpo e contorno (E10, R1, capitolo 4.2).
5. **Presa nel palmo** e `segueBraccio` (R2, E8).
6. **Espressioni**: elenchi con pesi, mappa calcolata una volta (E9, R10).
7. **Scadenza e scarico anticipato** dei modelli (R9).
8. **Pulizia al caricamento**: niente ricentratura, via luci e camere, normali mancanti ricalcolate (E11, R8, R14).
9. **Pagina "provino"**: si apre con il nome di un `.glb` e mostra triangoli, draw call, estensioni richieste, ossa trovate, a quale azione è stata abbinata ogni clip, morph trovati, avvisi. È lo strumento che fa risparmiare più tempo a chi modella, e che Claude può leggere via browser per correggere da solo l'esportazione.
10. **Clip condivise**: un'opzione `clipDa: "animazioni.glb"`. In Three.js le clip si legano alle ossa per nome: personaggi con lo stesso scheletro (Mixamo, Quaternius, KayKit) possono usare un solo file di animazioni invece di ripeterle in ogni modello.
11. **Piccole aggiunte**: azione `attesa` distinta da `fermo` (R5), `oggetto: false` (R11), sfasamento dei cicli (R13), `centroTesta` (R7).
12. **Documenti**: i vincoli del 6.4, il budget unico (E12), il paragrafo su `esporta.html` (E13), la regola sulle trasformazioni (E14).

---

## 7. Cosa farei io

### 7.1 Per il festeggiato

**Character Creator → Blender via MCP → GLB** (pipeline B), livello 3 con cinque shape key.

Perché:

- Il festeggiato arriva a 1,2 m dalla camera con un ghigno. Lì contano viso ed espressione, ed è il punto debole dei generatori AI.
- L'utente conosce già Character Creator e lo scheletro `CC_Base`. Il riconoscimento delle ossa di `attori.js` trova `CC_Base_Head`, `CC_Base_L_Hand` e `CC_Base_R_Hand` senza configurazione.
- La parte noiosa e ripetibile (pulizia, riduzione, shape key, nomi delle azioni, export, ottimizzazione) la fa Claude in Blender via MCP, e si può rifare a ogni modifica.

Come, in pratica:

1. Prima sistemare nel codice almeno i punti 1–3 del 6.5, altrimenti il modello sembra rotto anche se è giusto.
2. Fare un **giro di prova in mezz'ora** con un personaggio CC0 riggato (pipeline 0), per controllare lo strato di sostituzione sul telefono vero prima di investire tempo sul modello bello.
3. In CC: proporzioni un po' caricate, livello ActorBUILD, coppola come accessorio rigido, niente capelli a carte.
4. Clip con i nomi del contratto e le durate del 3.2. Per `cammina` una corsetta. Per `fermo` una posa neutra; il bere, se lo vuoi, in una clip a parte (`attesa`) quando il codice la prevederà.
5. In Blender via MCP: via le mesh trasparenti, un materiale a tinte piatte più una texture piccola per i dettagli del viso, cinque shape key dal mix, ossa deform soltanto, 4 pesi.
6. `gltf-transform` (resample, prune, webp, quantize). Obiettivo: sotto 800 KB.
7. Viso **caricaturale, non fotografico**. Niente Headshot da foto nel repository pubblico.
8. Prima di pubblicare: controllare la licenza dei contenuti CC usati (5.1). Se ci sono dubbi, tenere il modello ma prendere le clip da una libreria CC0, e dopo la festa chiudere il repository.

Piano di riserva, se il tempo stringe: corpo da pacchetto CC0 con clip CC0, e testa, coppola, barba e gilet rifatti in Blender. Zero pensieri di licenza, stile già toon, meno controllo sul viso.

### 7.2 Per figuranti, arredi e scenografia

- **Figuranti**: sono sette, lontani, fermi. Non valgono sette personaggi su misura. O restano in codice, o vengono da un pacchetto CC0 con una clip `fermo` ciascuno (pipeline 0), ricolorati con la tavolozza di `STILE.md`. La nonna già seduta.
- **Oggetti che contano in primo piano** (bottiglia con il nodo `tappo`, spritz, palloncini, torta): sono quelli che danno più resa per meno lavoro. Farli in Houdini via MCP, oppure con un generatore AI e una pulizia in Blender.
- **Scenografia**: tenerla in codice finché il resto non è a posto. Poi, se si vuole, **Houdini via MCP** (pipeline C): è procedurale, si rigenera cambiando un parametro, e il server è già collegato. Esportare prima i singoli arredi (`tavolo`, `sedia`, `vaso`, `cipresso`, `griglia`, `tavoloTorta`); l'ambiente intero per ultimo, perché ha molti più vincoli di posizione (6.4, punto 9).
- **Ordine consigliato**: bottiglia e spritz → festeggiato → palloncini e torta → figuranti → arredi → ambiente.

### 7.3 Server MCP da avere

| Server | Stato | A cosa serve qui |
|---|---|---|
| Houdini (`mcp__houdini__*`) | Già collegato; avviare Houdini e `hrpyc.start_server()` | Arredi e scenografia |
| MCP for Blender | Da installare: `claude mcp add blender uvx mcp-for-blender` | Pulizia, clip, shape key, export GLB. È il più utile |
| Meshy | Facoltativo, a pagamento | Oggetti di scena generati |

L'installazione, la creazione di account e chiavi e l'accettazione delle condizioni le fa l'utente.

---

## 8. Checklist da tenere accanto mentre si modella

**Misure e orientamento**

- [ ] Unità in metri. Asse Y in alto. Il personaggio guarda verso +Z (in Blender: verso −Y).
- [ ] Personaggi e arredi: origine a terra, al centro dei piedi. Oggetti in mano: origine nel punto di presa, asse lungo verso l'alto. Bottiglia: in piedi, origine alla base.
- [ ] Scala applicata alle mesh. Armatura importata da FBX: non applicare la scala senza correggere le curve.

**Mesh**

- [ ] Festeggiato entro 15 000–20 000 triangoli. Figuranti 3 000–6 000. Oggetti poche centinaia.
- [ ] Una mesh e un materiale per personaggio; due al massimo.
- [ ] Niente trasparenze, niente capelli o ciglia a carte, niente mesh a due facce.
- [ ] Normali morbide ovunque. Niente spigoli vivi (finché il gioco non liscia da solo).
- [ ] Superfici chiuse: maniche, collo, orli.
- [ ] Occhi, denti e lingua: fusi nella testa o dipinti, non mesh con contorno proprio.

**Materiali e texture**

- [ ] Solo colore di base, più una texture se serve. Normal map, metallo e rugosità vengono ignorati.
- [ ] Tinte piatte o tavolozza. Niente ombre dipinte, a meno di usare unlit e `stile: "originale"`.
- [ ] Texture fino a 1024 px per il festeggiato, 256–512 per gli altri. PNG, JPEG o WebP dentro il `.glb`.

**Scheletro e pesi**

- [ ] Al massimo 4 ossa per vertice, pesi normalizzati.
- [ ] Solo le ossa che deformano. Festeggiato fino a 65, figuranti 20–30, senza dita.
- [ ] Ossa di testa e mani con nomi riconoscibili (`Head`, `RightHand`, `LeftHand`, o i `CC_Base_…`). Altrimenti scriverli in `ossa`.
- [ ] Niente scala non uniforme sulle ossa genitore.

**Clip**

- [ ] Tutte nello stesso file. Nomi esatti: `fermo`, `schiva`, `rialzati`, `cammina`, `punta`, `spavento`.
- [ ] `fermo` c'è sempre, se il modello ha uno scheletro.
- [ ] Tutto cotto sulle ossa: niente IK, vincoli, driver.
- [ ] Sul posto: la radice non si sposta in orizzontale e non ruota.
- [ ] `schiva`: giù in 0,1–0,3 s, testa sotto 1,2 m, ultimo fotogramma tenuto.
- [ ] `rialzati`: circa 0,4–1 s.
- [ ] `cammina`: ciclo pulito, passo da corsetta (circa 3 m/s).
- [ ] `punta`: braccio destro teso in avanti entro 0,7 s, tenuto.
- [ ] `spavento`: 0,3–0,6 s, finisce nella posa di `fermo`.
- [ ] Cicli: primo e ultimo fotogramma uguali. 24 o 30 fotogrammi al secondo.
- [ ] In Blender: ogni azione parcheggiata o su una traccia NLA propria.

**Espressioni**

- [ ] Cinque shape key: `sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato`. Tutte le altre cancellate.
- [ ] Ognuna già completa (sinistra e destra insieme, sopracciglia comprese).
- [ ] Normali delle shape key non esportate. Modificatori applicati prima di crearle.

**Esportazione**

- [ ] Formato `.glb`. Niente luci, niente camere.
- [ ] Nessuna compressione: Draco no, Meshopt no, KTX2 no.
- [ ] Dopo: `gltf-transform` con `resample`, `prune --keep-leaves`, `dedup`, `resize`, `webp`, `quantize`. Mai `optimize` con le opzioni predefinite.
- [ ] Il nodo `tappo` è ancora lì dopo l'ottimizzazione.
- [ ] `gltf-transform inspect`: peso entro il budget (festeggiato sotto 800 KB, tutto sotto 2–3 MB).

**Prova**

- [ ] `index.html?scena=tetto` e `?scena=cameriere`: nessun errore in console, nessuna T-pose, contorno chiuso.
- [ ] Primissimo piano: viso intero nell'inquadratura, bottiglia in mano e non al polso.
- [ ] Sul telefono vero, dal browser interno di WhatsApp, con rete mobile.

**Prima di pubblicare**

- [ ] Origine e licenza di ogni file scritte in `docs/modelli/CREDITI.md`.
- [ ] Nessun file sorgente (`.blend`, `.hip`, FBX, progetti CC) nel repository.
- [ ] Nessun viso ricostruito da foto. Nessun figurante somigliante a un invitato vero.

---

## 9. Cosa non sono riuscito a verificare

| Argomento | Perché | Cosa fare |
|---|---|---|
| MCP ufficiale di Blender: strumenti, versione minima di Blender, installazione | La pagina di Blender Lab risponde 403; ho solo la scheda del connettore e guide di terzi | Aprire la pagina dal browser |
| Mixamo: pagina di aiuto ufficiale, livelli di scheletro, FAQ aggiornata | 403; la FAQ letta è del 2022, su forum | Rileggere la FAQ ufficiale prima di pubblicare clip Mixamo |
| Tripo: condizioni del piano gratuito | 403, e le pagine trovate si contraddicono | Leggere le condizioni nel giorno d'uso |
| Rodin / Hyper3D: prezzi, licenza, server MCP ospitato | Solo fonti di terzi | Pagina ufficiale |
| Meshy: prezzi mensili; animazioni sul posto o no; compatibilità reale del rig `mixamo` con le clip Mixamo | Non scritto nelle pagine lette | Provare con un modello |
| Character Creator / iClone: export GLB nativo con scheletro e clip | Trovate solo richieste nel tracker e un cenno nel server MCP di iClone | Guardare il menu di esportazione della versione installata |
| Character Creator: profilo Mixamo per importare movimenti; Headshot che lavora in locale | A memoria | Manuale |
| Houdini: export glTF con licenza Apprentice; `Cd` → `COLOR_0`; limite di 4 pesi; tutta la pipeline C e la conversione FBX → GLB | Houdini era spento (`check_connection`: scollegato su 127.0.0.1:18811); le pagine non lo dicono | Prova con Houdini acceso |
| Quaternius: nomi delle clip (accovacciarsi, puntare) e cosa c'è nella versione gratuita. KayKit: nomi delle ossa | Le pagine non li elencano | Aprire i file |
| MPFB: se l'export dal plugin è CC0 come quello dell'applicazione | Le fonti non lo chiariscono | Chiedere ai manutentori |
| Apertura di un `.vrm` con il `GLTFLoader` semplice | Ragionamento sul codice, nessun file provato | Provare con un file |
| Blender: nomi esatti dei parametri di esportazione nella versione 5.x; avviso "Apply Modifiers" e shape key | Manuale ufficiale a 403; letto il testo nel repository dell'add-on | Controllare in Blender |
| Stato attuale dei problemi dei morph su alcuni telefoni | Solo discussioni di forum | Provare su telefoni veri |
| GitHub Pages comprime i `.glb` in transito? | Non trovato | Misurare con gli strumenti di rete del browser |
| Budget del capitolo 3.6 | Sono stime, non misure | Misurare con `renderer.info` |
| Diritto all'immagine in Italia | Riferimento a memoria | Non è un parere legale |
| Le correzioni proposte al capitolo 6 e la bozza `lisciaNormali` | Non ho modificato né eseguito il codice del gioco (regola del compito). Solo le espressioni regolari sono state provate | Provarle applicandole |

---

## 10. Fonti

**MCP e strumenti**

- MCP for Blender (README): https://raw.githubusercontent.com/ahujasid/mcp-for-blender/HEAD/README.md
- Connettore Blender nella directory di Claude: https://claude.com/connectors/blender
- Blender Lab, MCP server (403 durante la ricerca): https://www.blender.org/lab/mcp-server/
- Confronto di terzi fra i due server Blender: https://mcpplaygroundonline.com/blog/blender-mcp-server
- Houdini MCP (oculairmedia): https://github.com/oculairmedia/houdini-mcp
- fxhoudinimcp: https://pypi.org/project/fxhoudinimcp/
- Houdini MCP (capoomgit): https://github.com/capoomgit/houdini-mcp
- Houdini, server RPC `hrpyc`: https://www.sidefx.com/docs/houdini/hom/rpc
- Houdini, ROP glTF: https://www.sidefx.com/docs/houdini/nodes/out/gltf.html
- Houdini, glTF Character Output: https://www.sidefx.com/docs/houdini/nodes/sop/kinefx--rop_gltfcharacteroutput.html
- Houdini Apprentice, restrizioni: https://www.sidefx.com/faq/question/apprentice-restrictions/
- Meshy, MCP: https://docs.meshy.ai/en/api/ai · https://docs.meshy.ai/en/api/local-mcp · https://github.com/meshy-dev/meshy-mcp-server
- Meshy, rig e animazioni: https://docs.meshy.ai/en/api/rigging-and-animation · https://docs.meshy.ai/en/api/animation
- Meshy, prezzi e licenze: https://docs.meshy.ai/en/api/pricing · https://docs.meshy.ai/en/webapp/pricing · https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects
- Tripo MCP: https://github.com/VAST-AI-Research/tripo-mcp
- Tripo, animazioni e retargeting: https://developers.tripo3d.com/en/models/animation · https://developers.tripo3d.com/en/docs/animations-retarget
- Hyper3D, prezzi: https://hyper3d.ai/pricing
- Hunyuan3D, licenza: https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE
- Mixamo, caricare e riggare: https://helpx.adobe.com/creative-cloud/help/mixamo-rigging-animation.html
- Mixamo, FAQ sulle licenze (forum, 2022): https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400
- Reallusion, licenza dei contenuti: https://www.reallusion.com/license/content.html
- Reallusion, livelli del personaggio (CC5): https://manual.reallusion.com/Character-Creator-5/Content/ENU/5.0/09-Character-Scalability/Converting-Character-Levels.htm
- Reallusion, Game Base: https://manual.reallusion.com/Character-Creator-4/Content/ENU/4.0/05_Character/Creating_Game_Base_from_Creation_Base.htm
- Reallusion, richiesta di export glTF: https://www.reallusion.com/FeedBackTracker/Issue/glTF-export-support
- CC/iC Blender Tools: https://github.com/soupday/cc_blender_tools
- MCP per iClone 8 (comunità): https://discussions.reallusion.com/t/mcp-server-for-iclone-8/18003 · https://github.com/gorbabor/mc-iclone8-mcp
- VRoid Studio, linee guida: https://vroid.com/en/studio/guidelines
- three-vrm: https://github.com/pixiv/three-vrm · https://pixiv.github.io/three-vrm/docs/classes/three-vrm.VRMUtils.html · https://unpkg.com/@pixiv/three-vrm@3.5.5/lib/?meta
- MToon, specifica: https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md
- VRM, ridurre il peso: https://vrm.dev/en/univrm/export/vrm_size/

**Pacchetti CC0**

- Quaternius, Universal Animation Library: https://quaternius.com/packs/universalanimationlibrary.html · https://quaternius.itch.io/universal-animation-library · https://quaternius.com/packs/universalanimationlibrary2.html
- KayKit: https://kaylousberg.itch.io/kaykit-adventurers · https://kaylousberg.itch.io/kaykit-character-animations
- Kenney: https://kenney.nl/assets/mini-characters · https://kenney.nl/support
- MakeHuman, licenza: https://static.makehumancommunity.org/about/license.html · MPFB: https://extensions.blender.org/add-ons/mpfb/
- Ready Player Me, chiusura: https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/

**glTF, Three.js, ottimizzazione**

- Three.js, GLTFLoader: https://threejs.org/docs/pages/GLTFLoader.html
- Esportatore glTF di Blender: https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html · https://github.com/KhronosGroup/glTF-Blender-IO/blob/main/docs/blender_docs/scene_gltf2.rst
- glTF Transform, CLI: https://gltf-transform.dev/cli · sorgente: https://github.com/donmccurdy/glTF-Transform/blob/main/packages/cli/src/cli.ts
- gltfpack: https://meshoptimizer.org/gltf/
- Pesi dei decoder (Three.js 0.170.0): https://unpkg.com/three@0.170.0/examples/jsm/libs/?meta
- Morph target oltre il limite di 8 (forum): https://discourse.threejs.org/t/having-more-than-8-morph-targets/26859 · https://discourse.threejs.org/t/gltf-morph-animation-retention-limits/41762
- PlayCanvas, linee guida di ottimizzazione: https://developer.playcanvas.com/user-manual/optimization/guidelines/
- GitHub Pages, limiti: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

**Privacy**

- Sentenza Lindqvist, sintesi: https://www.thomashelbing.com/en/wissen/dsgvo-hub/rechtsprechung/1.4.43-eugh-lindqvist
- Esenzione per uso domestico, autorità irlandese: https://dataprotection.ie/en/faqs/general/what-household-exemption
