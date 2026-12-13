# Hemglass

**Categoría:** Web / Reversing · **Endpoint:** `http://hemglass.challs.crate.nu/verify`

La web simula la caja de música clásica de los camiones de helados Hemglass (un chip de sonido SID MOS 6581 controlado por un Z80). Si le mandas un `POST /verify` con la melodía exacta en formato `<duración><nota><octava>`, te suelta la flag.

## 1. Sacar el desensamblado real (OSINT rápido)

En lugar de intentar sacar las notas de oído, miramos el historial reciente de Wikipedia en sueco sobre *Hemglass* (noviembre de 2026), donde aparece enlazada la reconstrucción del Commodore Club sueco (`commodore.se/hemglassmelodin-en-rekonstruktion/`) con el archivo `hemglass_mjukvara_z80.zip`.

Dentro viene `hemglass.asm`, que tiene exactamente **16 notas** usando tres constantes de retardo con proporción `1 : 2 : 3`:

| # | Nota | Duración |
|---|---|---|
| 01–04 | D4, B4, D5, B4 | SHORT (`8`) |
| 05 | G4 | LONG (`4`) |
| 06–09 | D4, B4, D5, B4 | SHORT (`8`) |
| 10 | G4 | LONG (`4`) |
| 11 | D4 | SHORT (`8`) |
| 12 | C5 | LONG (`4`) |
| 13 | C5 | SHORT (`8`) |
| 14 | A4 | LONG (`4`) |
| 15 | A4 | SHORT (`8`) |
| 16 | G4 | VLONG (`4.`) |

## 2. Mandarlo a `/verify`

En la web `SHORT` = corchea (`8`), `LONG` = negra (`4`) y `VLONG` = negra con puntillo (`4.`). Así que la melodía queda:

`8D4 8B4 8D5 8B4 4G4 8D4 8B4 8D5 8B4 4G4 8D4 4C5 8C5 4A4 8A4 4.G4`

![Terminal transparente (fondo waifu): POST de verificación a Hemglass](/capturas/waifu_rooftop.jpg)

```console
~/ctf/hemglass $ curl -s -X POST http://hemglass.challs.crate.nu/verify \
  -H 'Content-Type: application/json' \
  -d '{"melody":"8D4 8B4 8D5 8B4 4G4 8D4 8B4 8D5 8B4 4G4 8D4 4C5 8C5 4A4 8A4 4.G4"}'
{"ok": true, "flag": "cratectf{...}"}
```

## Comprobación

Confirmado en plataforma: el `curl` devuelve directamente `{"ok": true, "flag": "cratectf{...}"}`.
