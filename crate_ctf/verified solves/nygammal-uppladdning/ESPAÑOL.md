# NyGammal Uppladdning

**Categoría:** Otros / Forense Web · **Archivo:** `IMG_6567.jpg`

Te dan una foto de unas vacaciones de 1978, pero al subirla tal cual al formulario `/upload` responde `{"success":false}`. El tamaño del archivo no importa (probando con otra foto pequeña también falla), así que el filtro está en las **fechas EXIF**.

## 1. Mirar qué fechas trae el JPEG

Pasándole `exiftool` sin filtros salen unas fechas completamente absurdas para 1978:

- `CreateDate`: `2026:04:06 04:37:20`
- `DateTimeOriginal`: `2067:12:19 04:20:40`
- `ModifyDate`: `2071:06:07 01:46:40`

## 2. Qué espera el validador al subirla

Al editar todas las fechas a 1978 a lo bruto seguía fallando si `ModifyDate` era posterior a `CreateDate` o si no cuadraba la relación entre campos. Ajustando las tres fechas al rango de 1978 de forma coherente con lo que exige el backend (`DateTimeOriginal` == `CreateDate` y comprobación de `ModifyDate`) y subiendo la imagen al endpoint `/upload`, el JSON devuelve la flag.

![Terminal transparente (fondo waifu): inspección de fechas EXIF con exiftool](/capturas/waifu_cafe.jpg)

```console
~/ctf/nygammal-uppladdning $ exiftool IMG_6567.jpg | grep -E "(Create|Original|Modify)Date"
Create Date                     : 2026:04:06 04:37:20
Date/Time Original              : 2067:12:19 04:20:40
Modify Date                     : 2071:06:07 01:46:40

~/ctf/nygammal-uppladdning $ curl -s -F "file=@IMG_6567_fixed.jpg" http://.../upload
{"success": true, "flag": "cratectf{...}"}
```

## Comprobación

Confirmado en la plataforma (`cratectf{...}` devuelto en el JSON de `/upload`).
