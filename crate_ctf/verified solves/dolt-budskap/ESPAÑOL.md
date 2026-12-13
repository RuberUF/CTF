# Dolt Budskap

**Categoría:** Forense · **Archivo:** `file.mp3`

Nos dan un MP3 inocente. En lugar de escuchar el audio como tal, lo primero siempre es pasar `exiftool` y `binwalk` para ver qué basura dejaron pegada.

## 1. Metadatos y espectrograma

`exiftool file.mp3` suelta dos comentarios clarísimos:

```text
The waveform isn't the whole picture
compressed in the end under pressure
```

"La onda no es todo" = espectrograma de manual; "comprimido al final bajo presión" = hay un archivo pegado al final del MP3.

Sacamos el espectrograma en logarítmico con `ffmpeg`:

```bash
ffmpeg -i file.mp3 -lavfi showspectrumpic=s=1600x800:legend=0:scale=log spec.png
```

Al abrir `spec.png` se lee dibujado en las frecuencias `password:<ZIP_PASSWORD>`.

## 2. Sacar el ZIP oculto del final

`binwalk file.mp3` marca un ZIP cifrado con AES exactamente en el offset `363267`. Para cortarlo limpiamente con `tail -c +N` hay que sumar 1 porque `tail` empieza a contar en el byte 1 (`363267 + 1 = 363268`). Además `unzip` normal falla con AES, así que toca tirar de `7z`.

![Terminal transparente (fondo waifu): extracción de MP3 y 7z](/capturas/waifu_rainy.jpg)

```console
~/ctf/dolt-budskap $ binwalk file.mp3
DECIMAL       HEXADECIMAL     DESCRIPTION
--------------------------------------------------------------------------------
363267        0x58B03         Zip archive data, encrypted at least v2.0 to extract

~/ctf/dolt-budskap $ tail -c +363268 file.mp3 > h.zip
~/ctf/dolt-budskap $ 7z x -p<ZIP_PASSWORD> h.zip
Extracting archive: h.zip
Everything is Ok

~/ctf/dolt-budskap $ cat flag.txt
cratectf{...}
```

## Comprobación

Reproducido offline de principio a fin contra `file.mp3`; `flag.txt` contiene la flag literal (censurada aquí junto con la contraseña del espectrograma).
