# Owls and Dragons II

**Categoría:** Forense · **Archivo:** `owl_king.png` (mismo archivo de la Parte I, no hay descarga nueva)

La Parte II recicla exactamente el mismo `owl_king.png` de la Parte I. Todo lo que parecía pista falsa en la Parte I (el `7z` oculto, el bloque al final del SVG y la rejilla de Cardano) era en realidad la cadena de montaje para abrir un contenedor `steghide`.

## 1. Sacar la rejilla y el JPEG oculto del SVG

Del `full.svg` reconstruido en la Parte I sacas dos cosas más:
- El `<g id="huh" display="none">` trae un `archive.7z` en Base64. Su contraseña sale del texto del `nested.pdf` sacado con `gs` (`YHSAFNBTE`), y dentro está `thing.png` (una **rejilla de Cardano** de `1024×768`).
- Después de `</svg>` hay un bloque extra XOReado con `0x13`. Si lo pasas por `^ 0x13` (ojo que `file` al principio lo confunde con una clave PGP, ignóralo) sale `grid.jpg`, un JPEG de `5333×4000`.

## 2. Alinear la rejilla y abrir `steghide`

Recortas la rejilla tenue en `grid.jpg` (`(4400, 1800, 5200, 2400)`), subes contraste (`autocontrast cutoff=1`), rotas unos **`-29°` a `-29.5°`** y colocas encima los agujeros de `thing.png` (filas `292..450`, cols `237..817`). Leyendo por los huecos sale **`TOYS FOR THE DRAGONS`**.

Quitas los espacios y usas `TOYSFORTHEDRAGONS` como passphrase en `steghide` sobre `grid.jpg`:

![Terminal transparente (fondo waifu): extracción con Ghostscript, 7z y steghide](/capturas/waifu_cyber.jpg)

```console
~/ctf/owls-and-dragons-ii $ gs -q -dSAFER -dBATCH -dNOPAUSE -sDEVICE=txtwrite -sOutputFile=- nested.pdf | head -n 1
YHSAFNBTE

~/ctf/owls-and-dragons-ii $ 7z x -pYHSAFNBTE archive.7z
Extracting  thing.png

~/ctf/owls-and-dragons-ii $ steghide extract -sf grid.jpg -p TOYSFORTHEDRAGONS -xf steg_out.png
wrote extracted data to "steg_out.png".

~/ctf/owls-and-dragons-ii $ file steg_out.png
steg_out.png: PNG image data, 274 x 272, 8-bit/color RGBA, non-interlaced
```

Abriendo `steg_out.png` (una imagen de gatitos/juguetes) se ve escrita la flag `cratectf{...}` directamente en la imagen.

## Comprobación

Confirmado en plataforma (los logs de organización confirman la frase de los juguetes favoritos de los dragones).
