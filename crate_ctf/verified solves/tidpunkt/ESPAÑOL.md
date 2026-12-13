# Tidpunkt

**Categoría:** OSINT · **Archivo:** `image.jpg` · **Formato:** `cratectf{<empresa>_<yyyy-mm-dd>_<hh>}`

Una foto de un edificio en construcción pidiendo la constructora, el día y la hora exacta a la que se sacó.

## 1. Fecha por EXIF y ubicación visual

Con `exiftool -DateTimeOriginal image.jpg` sale la fecha exacta: **`2026:07:30`** (la hora estaba borrada).

En la foto se ven los carteles de **JYSK** y **Nordic Wellness**. Buscando esas dos tiendas juntas aparecen en `Åsmestadsgatan 2 / 6`, en el barrio de Djurgården en **Linköping**, justo al lado del proyecto de viviendas y centro de salud de Stångåstaden construido por **Peab** (`58.3859044, 15.5888956`).

## 2. Sacar la hora por la posición del sol

La acera entre Nordic Wellness y JYSK mira hacia ~`155°` y la luz del sol entra ligeramente a la derecha de ese pasillo. Comprobando el azimut solar de NOAA para Linköping el 30 de julio de 2026:

```text
12:00 CEST -> 156.7°
12:30 CEST -> 167.4°
13:00 CEST -> 178.4°
```

Encaja perfecto con las **`12`** en punto. Detalle clave: el nombre de la empresa va en minúsculas (`peab`, no `Peab`).

![Terminal transparente (fondo waifu): fecha EXIF en image.jpg](/capturas/waifu_rooftop.jpg)

```console
~/ctf/tidpunkt $ exiftool -DateTimeOriginal image.jpg
Date/Time Original              : 2026:07:30 xx:xx:xx
```

## Comprobación

Confirmado por plataforma (`peab` en minúsculas, fecha `2026-07-30`, hora `12`; la hipótesis de Villa Österlen / Note Design Studio era falsa).
