# Crate CTF 2026 — Writeups (2.º puesto · Categoría Gymnasium)

Aquí están los writeups de **los 32 retos que saqué** en el Crate CTF 2026 — **32 solves**, quedando **2.º puesto en la categoría Gymnasium** con **8.792 puntos**.

Cada reto tiene su carpeta en [`verified solves/`](./verified%20solves) con su `ESPAÑOL.md`. Las flags están censuradas (`cratectf{...}`) a propósito; si sigues los pasos o tiras los scripts contra los archivos, las sacas tú mismo sin drama.

## Cómo salió esto (sin complicarse la vida)

La idea era no perder tiempo haciendo todo a mano cuando se podía automatizar:

- Varios scripts y agentes en paralelo atacando web, pwn, reversing, cripto, forense, OSINT y misc mientras uno se toma un café.
- Todo coordinado por un canal compartido en NFS: cada proceso iba soltando hipótesis y candidatas de flag como eventos inmutables para no pisarse el trabajo.
- Nada se daba por bueno hasta que otro proceso lo reproducía de cero siguiendo los pasos, y al final siempre se revisaba a mano antes de meter la flag en la plataforma (sobre todo en estego visual, audio y OSINT donde las máquinas a veces alucinan entre una `ä` y una `a`).

Después del evento se volvió a comprobar todo: las 32 flags están confirmadas en la plataforma y los retos deterministas se re-ejecutaron offline para asegurar que los writeups reproducen de verdad.

## Retos resueltos (32 / 32)

| Reto | Categoría | Valor | Hora (2026-11-21) |
|---|---|---:|---|
| [Celldelning](https://ctf.crate.foi.se/challenges#Celldelning-304) | Explotación | 834 | 16:22 |
| [Owls and Dragons II](https://ctf.crate.foi.se/challenges#Owls%20and%20Dragons%20II-290) | Forense | 676 | 15:40 |
| [Vandraren](https://ctf.crate.foi.se/challenges#Vandraren-302) | OSINT | 100 | 15:39 |
| [Owls and Dragons I](https://ctf.crate.foi.se/challenges#Owls%20and%20Dragons%20I-289) | Forense | 100 | 15:21 |
| [ByteDB](https://ctf.crate.foi.se/challenges#ByteDB-273) | Explotación | 784 | 15:18 |
| [Concentric](https://ctf.crate.foi.se/challenges#Concentric-274) | Criptografía | 467 | 15:15 |
| [Frame](https://ctf.crate.foi.se/challenges#Frame-281) | Forense | 0 | 15:07 |
| [Sidan Av Kanalen](https://ctf.crate.foi.se/challenges#Sidan%20Av%20Kanalen-292) | Otros | 100 | 15:04 |
| [Hemglass](https://ctf.crate.foi.se/challenges#Hemglass-282) | Web | 100 | 14:57 |
| [Triqode](https://ctf.crate.foi.se/challenges#Triqode-299) | Otros | 100 | 14:55 |
| [Litet Instruktionsspråk](https://ctf.crate.foi.se/challenges#Litet%20Instruktionsspr%C3%A5k-287) | Reversing | 304 | 14:55 |
| [Tidpunkt](https://ctf.crate.foi.se/challenges#Tidpunkt-296) | OSINT | 100 | 14:53 |
| [KlappKaos](https://ctf.crate.foi.se/challenges#KlappKaos-284) | Otros | 100 | 14:42 |
| [Identitetskris](https://ctf.crate.foi.se/challenges#Identitetskris-283) | Web | 100 | 14:42 |
| [Det Finns Ett Hus I](https://ctf.crate.foi.se/challenges#Det%20Finns%20Ett%20Hus%20I-276) | OSINT | 100 | 14:37 |
| [PROMETHEUS-IV](https://ctf.crate.foi.se/challenges#PROMETHEUS-IV-291) | Reversing | 288 | 14:35 |
| [Tjugo Ett](https://ctf.crate.foi.se/challenges#Tjugo%20Ett-297) | Otros | 222 | 14:32 |
| [XML-kontroll 2](https://ctf.crate.foi.se/challenges#XML-kontroll%202-303) | Web | 100 | 14:30 |
| [Den dolda kammaren](https://ctf.crate.foi.se/challenges#Den%20dolda%20kammaren-275) | Web | 100 | 14:29 |
| [Valvet](https://ctf.crate.foi.se/challenges#Valvet-301) | Explotación | 100 | 14:29 |
| [Tabadabort](https://ctf.crate.foi.se/challenges#Tabadabort-295) | Web | 100 | 14:28 |
| [Komprimeringsalgoritm](https://ctf.crate.foi.se/challenges#Komprimeringsalgoritm-285) | Reversing | 100 | 14:28 |
| [Tre I Rad](https://ctf.crate.foi.se/challenges#Tre%20I%20Rad-298) | Web | 100 | 14:27 |
| [Emojiffer](https://ctf.crate.foi.se/challenges#Emojiffer-278) | Criptografía | 100 | 14:26 |
| [NyGammal Uppladdning](https://ctf.crate.foi.se/challenges#NyGammal%20Uppladdning-288) | Otros | 239 | 14:26 |
| [Skrottippen](https://ctf.crate.foi.se/challenges#Skrottippen-293) | Otros | 100 | 14:25 |
| [Dolt Budskap](https://ctf.crate.foi.se/challenges#Dolt%20Budskap-277) | Forense | 100 | 14:24 |
| [Ex Eller Android](https://ctf.crate.foi.se/challenges#Ex%20Eller%20Android-279) | Reversing | 100 | 14:24 |
| [Förhäxande Konst](https://ctf.crate.foi.se/challenges#F%C3%B6rh%C3%A4xande%20Konst-280) | Criptografía | 100 | 14:23 |
| [Kubnyckeln](https://ctf.crate.foi.se/challenges#Kubnyckeln-286) | Criptografía | 100 | 14:18 |
| [Bakom Lås Och Orm](https://ctf.crate.foi.se/challenges#Bakom%20L%C3%A5s%20Och%20Orm-272) | Explotación | 100 | 14:16 |
| [Vad heter den?](https://ctf.crate.foi.se/challenges#Vad%20heter%20den?-300) | OSINT | 100 | 14:02 |

---

*Writeups de un CTF terminado y autorizado. Las flags están censuradas y no hay credenciales ni secretos de infraestructura.*
