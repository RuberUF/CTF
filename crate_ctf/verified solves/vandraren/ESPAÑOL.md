# Vandraren

**Categoría:** OSINT · **Archivo:** `vandraren.mp4` (~20 segundos) · **Consigna:** *"Vandraren är hungrig, var är han påväg?"*

Un vídeo corto donde al final (alrededor del segundo 17) la persona levanta una hoja plastificada con un mapa satélite y una ruta marcada en azul.

## 1. Sacar el fotograma limpio y cruzar terreno

Con `ffmpeg` recortamos justo ese momento (`-ss 17.5`) para ver la ruta sin tener que pausar a ojo:
- Campos de cultivo al principio, bosque, un lago alargado, una línea recta de tendido eléctrico paralela al lago y unos edificios en la orilla.
- Conociendo el patrón de longitud (4 letras + 8 letras) o filtrando establecimientos de comida en OpenStreetMap (`sweden-latest.osm.pbf` con `pyosmium`), sale clavado **`Lida Värdshus`** (`59.16292, 17.87958`, en Botkyrka, junto al lago Getaren y Lida friluftsområde).

Igual que en otros retos suecos, **se conserva la `ä` y el guion bajo** (`Lida_Värdshus`).

![Terminal transparente (fondo waifu): sacando el fotograma del mapa con ffmpeg](/capturas/waifu_cafe.jpg)

```console
~/ctf/vandraren $ ffmpeg -ss 17.5 -i vandraren.mp4 -vf 'crop=850:850:430:190' -frames:v 1 kort.png
frame=    1 fps=0.0 q=-0.0 Lsize=N/A time=00:00:00.04 bitrate=N/A speed=0.82x
```

## Comprobación

Confirmado por los logs de la organización: `Lida_Värdshus` (con `ä` y guion bajo); intentos tipo `Café_...` fueron descartados.
