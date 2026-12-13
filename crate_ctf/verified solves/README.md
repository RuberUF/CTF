# Comprobación de Solves — Crate CTF 2026

## Revisión contra la plataforma (2026-11-21)

Todo revisado en modo solo lectura contra `https://ctf.crate.foi.se` (API de CTFd — **2.º puesto en categoría Gymnasium**, **8.792 puntos**, **32 de 32 retos resueltos**).

- La plataforma tiene **32 retos**; **los 32 están marcados como resueltos**, y aquí hay exactamente **32 carpetas**, una por reto.
- **Todas las candidatas están verificadas** — las que tenían dudas entre varios logs se re-comprobaron contra la plataforma o el oráculo de Discord de la organización.
- Las flags siguen censuradas (`cratectf{...}`) porque la gracia es seguir los pasos y sacarlas uno mismo.

## Reproducción local offline contra `challenges/` (2026-11-21)

Cada método se volvió a correr en local contra los archivos descargables cuando se podía. Resultado:

**Re-ejecutados offline sacando exactamente la flag confirmada (7):**
- `komprimeringsalgoritm` — decodificado `out.bitzip` tirando fuerza bruta a las 24 permutaciones de prefijos; sale la flag dentro de la cajita ASCII.
- `kubnyckeln` — Trifid sobre `QEBAWJEAHE` con `nyckel.txt` → `TRIFIDKLAR`; re-encriptando vuelve al texto cifrado exacto.
- `litet-instruktionsspråk` — el propio validador incluido escupe `correct flag` con el input sacado.
- `förhäxande-konst` — leer el centro RGB de cada tile → Base64 → decimales → `255 - n`; sale clavado.
- `dolt-budskap` — sacar el ZIP pegado en el offset `363267` del MP3 y extraer `flag.txt` con la pass del espectrograma.
- `ex-eller-android` — sacar `ENCRYPTED_FLAG` (30 bytes) y la clave `XOR_KEY_STR` del smali/dex, correr el XOR y listo.
- `owls-and-dragons-i` — encadenado completo (6 chunks `zTXt` → SVG de 5,7 MB → PNG embebido + PDF en el offset `1488564`). El banner del PDF trae la flag.

**Re-ejecutados offline tras instalar herramientas extra (2):**
- `klappkaos` — metiendo `lzop`, `rzip`, `lzip`, `brotli`, `lz4`, `zstd` y `cramjam` (snappy), un script recursivo por magic bytes pela los 7 paquetes (60–120 capas con extensiones falsas) hasta sacar los 7 trozos `klapp`.
- `triqode` — con `zxing-cpp`, las tres proyecciones 22×22 de los puntos 3D decodifican en: `yz` → DataMatrix, `xz` → QR, `xy` → Aztec. Juntando todo (sin los puntos de relleno) sale la flag.

**Visual / a ojo (1):**
- `concentric` — reto visual puro: leer cada anillo de dentro hacia fuera con la tabla de arcos/trazos. Confirmado por los organizadores (frase de Malebolge).

**OSINT / visual confirmados en plataforma u oráculo (5):**
- `det-finns-ett-hus-i` (`ARENSOL`), `vad-heter-den` (`bohus_fästning`), `tidpunkt` (`peab`), `frame`, `vandraren` (`Lida_Värdshus`).

**Servicios remotos — sin flag en local (17):**
- `bakom-lås-och-orm`, `bytedb`, `celldelning` (`libflag.so` local solo trae `cratectf{fakeflag}`), `den-dolda-kammaren`, `hemglass`, `nygammal-uppladdning`, `prometheus-iv`, `sidan-av-kanalen`, `skrottippen` (log de 1 GiB en URL remota), `tabadabort`, `tjugo-ett`, `tre-i-rad`, `valvet`, `xml-kontroll-2`, `owls-and-dragons-ii` (hace falta `steghide` sobre el JPEG oculto), `frame` (archivo `.rdc` de 299 MB en remoto).

### Estado por reto en plataforma

| ID | Reto | Puntos | Hora (UTC) | Carpeta |
|---|---|---|---|---|
| 272 | Bakom Lås Och Orm | 100 | 13:16 | `bakom-lås-och-orm` |
| 273 | ByteDB | 864 | 14:18 | `bytedb` |
| 274 | Concentric | 584 | 14:15 | `concentric` |
| 275 | Den dolda kammaren | 100 | 13:29 | `den-dolda-kammaren` |
| 276 | Det Finns Ett Hus I | 100 | 13:37 | `det-finns-ett-hus-i` |
| 277 | Dolt Budskap | 100 | 13:24 | `dolt-budskap` |
| 278 | Emojiffer | 100 | 13:26 | `emojiffer` |
| 279 | Ex Eller Android | 100 | 13:24 | `ex-eller-android` |
| 280 | Förhäxande Konst | 100 | 13:23 | `förhäxande-konst` |
| 281 | Frame | 596 | 14:07 | `frame` |
| 282 | Hemglass | 100 | 13:57 | `hemglass` |
| 283 | Identitetskris | 100 | 13:42 | `identitetskris` |
| 284 | KlappKaos | 188 | 13:42 | `klappkaos` |
| 285 | Komprimeringsalgoritm | 100 | 13:28 | `komprimeringsalgoritm` |
| 286 | Kubnyckeln | 100 | 13:18 | `kubnyckeln` |
| 287 | Litet Instruktionsspråk | 481 | 13:55 | `litet-instruktionsspråk` |
| 288 | NyGammal Uppladdning | 608 | 13:26 | `nygammal-uppladdning` |
| 289 | Owls and Dragons I | 100 | 14:21 | `owls-and-dragons-i` |
| 290 | Owls and Dragons II | 784 | 14:40 | `owls-and-dragons-ii` |
| 291 | PROMETHEUS-IV | 494 | 13:35 | `prometheus-iv` |
| 292 | Sidan Av Kanalen | 508 | 14:04 | `sidan-av-kanalen` |
| 293 | Skrottippen | 100 | 13:25 | `skrottippen` |
| 295 | Tabadabort | 100 | 13:28 | `tabadabort` |
| 296 | Tidpunkt | 100 | 13:53 | `tidpunkt` |
| 297 | Tjugo Ett | 572 | 13:32 | `tjugo-ett` |
| 298 | Tre I Rad | 100 | 13:27 | `tre-i-rad` |
| 299 | Triqode | 205 | 13:55 | `triqode` |
| 300 | Vad heter den? | 100 | 13:02 | `vad-heter-den` |
| 301 | Valvet | 100 | 13:29 | `valvet` |
| 302 | Vandraren | 100 | 14:39 | `vandraren` |
| 303 | XML-kontroll 2 | 100 | 13:30 | `xml-kontroll-2` |
| 304 | Celldelning | 908 | 15:22 | `celldelning` |

## Conflictos entre candidatas y resolución real

De los 32 retos, 22 salieron con una única candidata unánime a la primera. En los 12 donde hubo dudas o falsos positivos entre distintas ejecuciones, se contrastó con el validador local o con las confirmaciones del organizador:

| Reto | Candidatas distintas | Cómo se resolvió | Estado |
|---|---|---|---|
| `tidpunkt` | 3 | Confirmado: `peab` en minúsculas (Linköping, 2026-07-30, hora 12) | **RESUELTO** |
| `vandraren` | 4 | Confirmado por el log de organización: `Lida_Värdshus` (con `ä`) | **RESUELTO** |
| `det-finns-ett-hus-i` | 2 | `ARENSOL` confirmado en plataforma | **RESUELTO** |
| `frame` | 2 | Confirmado en plataforma ("rakt i renderbuffern bakom overdraw") | **RESUELTO** |
| `kubnyckeln` | 2 | `TRIFIDKLAR` confirmado en plataforma | **RESUELTO** |
| `vad-heter-den` | 2 | `bohus_fästning` (con `ä`) confirmado en plataforma | **RESUELTO** |
| `owls-and-dragons-i` | 3 | La buena era la del banner del PDF (erizo), no la rejilla | **RESUELTO** |
| `owls-and-dragons-ii` | 5 | Confirmado en log: frase "dragons' favorite toys" del steghide | **RESUELTO** |
| `concentric` | 6 | Lectura de anillos de dentro hacia fuera (frase Malebolge) | **RESUELTO** |
| `emojiffer` | 2 | Falso conflicto: misma frase, una ejecución olvidó el `cratectf{}` | **RESUELTO** |
| `identitetskris` | 2 | Las 5 partes en orden (CSS→PNG→JSON→TXT→MP3) dan la buena | **RESUELTO** |
| `litet-instruktionsspråk` | 2 | Confirmada por el validador local `LitetInstruktionssprak.py` | **RESUELTO** |
