# Vad Heter Den?

**Categoría:** OSINT · **Archivo:** `image.png` (`1887×1220`) · **Formato:** `cratectf{xxxxx_xxxxxxxx}`

Te dan una foto de una fortaleza de piedra (torre redonda, tejado verde de cobre, murallas, un río al lado y un pueblo detrás) y piden su nombre: 5 letras, guion bajo, 8 letras.

## 1. Identificación visual rápida

- `exiftool image.png` no trae nada útil.
- Mirando la foto: torre redonda con cúpula de cobre verde junto al río Göta/Nordre älv y la ciudad de Kungälv al fondo, en la isla de Bagaholmen. Es **Bohus fästning** (la fortaleza de Bohus, construida en 1308 al norte de Gotemburgo).

Contando letras: `bohus` (5) + `_` + `fästning` (8). **Ojo con mantener la `ä` sueca** en UTF-8 y todo en minúsculas (`bohus_fästning`), nada de cambiarla por `a`.

![Terminal transparente (fondo waifu): comprobando exiftool y longitud](/capturas/waifu_cafe.jpg)

```console
~/ctf/vad-heter-den $ exiftool image.png | grep -E "(Image Size|GPS|Comment)"
Image Size                      : 1887x1220
~/ctf/vad-heter-den $ python3 -c "w='bohus_fästning'; print(len('bohus'), len('fästning'), w)"
5 8 bohus_fästning
```

## Comprobación

`bohus_fästning` (con `ä`, en minúsculas) está confirmado como correcto en la plataforma.
