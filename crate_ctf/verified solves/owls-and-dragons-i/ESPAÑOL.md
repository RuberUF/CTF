# Owls and Dragons I

**Categoría:** Forense · **Archivo:** `owl_king.png` (~6,1 MB)

Un PNG gigantesco con capas metidas una dentro de otra. Aquí es fácil distraerse con el archivo 7z y la rejilla de Cardano que trae dentro —pero ojo: **todo ese lío pertenece a la Parte II**, la flag de la Parte I está mucho más arriba en la cadena.

## 1. Sacar el SVG de los chunks `zTXt`

Después del `IDAT` hay seis chunks `zTXt` enormes llamados `SVG0`..`SVG5`. Saltando la firma PNG de 8 bytes, recorres los chunks (`len + 12`), quitas el nombre terminado en `\x00` y el byte de compresión, descomprimes con `zlib` y los concatenas en orden. Te queda un `full.svg` de ~5,7 MB.

## 2. Extraer el PNG embebido y el PDF pegado

Dentro de `full.svg` hay un `data:image/png;base64,...`. Si lo decodificas sale un PNG de `1024×768` (`nested.png`), y justo después de su `IEND` (offset `1488564`) hay un **PDF entero pegado** (`%PDF...`).

En el banner superior del PDF renderizado aparece directamente:
`Flag for OwlsAndDragons I:` seguido de la frase sobre el erizo asombroso (ojo al *mixed casing* de `hEdGehog`, que si lo pones todo en minúsculas no entra).

![Terminal transparente (fondo waifu): extrayendo SVG y PDF de owl_king.png](/capturas/waifu_shrine.jpg)

```console
~/ctf/owls-and-dragons-i $ python3 extract_svg_pdf.py owl_king.png
[+] Reconstruidos 6 chunks zTXt -> full.svg (5.7 MB)
[+] PNG embebido: 1024x768, IEND en offset 1488564
[+] PDF extraído -> nested.pdf (338 KB)
```

## Comprobación

Confirmado por los logs de la organización y aceptado en plataforma (la frase del banner del erizo, no la de los dragones de la Parte II).
