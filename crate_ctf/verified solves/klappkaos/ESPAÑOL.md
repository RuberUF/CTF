# KlappKaos

**Categoría:** Otros · **Archivo:** `KlappKaos.zip`

Una matrioska de compresión bastante pesada: dentro de `KlappKaos.zip` hay 7 paquetes (`adam` hasta `gustav`) y cada uno lleva entre 60 y 120 capas anidadas de formatos distintos con **extensiones falsas o invertidas** para trolear a quien mire el nombre del archivo.

## 1. Instalar todo lo que hace falta

El formato que atascaba a los scripts normales era `lzip`, además de `rzip`, `lzop` y `snappy` (framed). Así que toca instalar la artillería pesada antes de correr nada:

```bash
sudo apt install -y lzop rzip lzip brotli lz4 zstd ncompress
pip install cramjam
```

## 2. Pelar capas mirando los magic bytes

Haces un bucle recursivo que mire **solo la cabecera real (magic bytes)** —pasando olímpicamente de la extensión— cubriendo ZIP, TAR, gzip, bzip2, xz, LZMA-alone, Zstandard, LZ4, Snappy (`cramjam`), rzip, lzop, lzip y `.Z`. Como **Brotli** no tiene magic bytes fijos, se prueba como fallback cuando no cuadra ningún otro.

Al llegar al fondo de cada uno de los 7 paquetes aparece un archivo `klapp` numerado del 1 al 7.

![Terminal transparente (fondo waifu): pelando capas de KlappKaos](/capturas/waifu_cyber.jpg)

```console
~/ctf/klappkaos $ unzip -q KlappKaos.zip
~/ctf/klappkaos $ python3 unwrap_all.py adam bertil cesar david erik filip gustav
[adam]   84 capas peladas -> klapp (fragmento #1)
[bertil] 91 capas peladas -> klapp (fragmento #2)
...
[gustav] 77 capas peladas -> klapp (fragmento #7)
Flag ensamblada (1..7): cratectf{...}
```

## Comprobación

Re-ejecutado offline tras instalar la toolchain completa; los 7 fragmentos en orden `1 → 7` montan la flag confirmada.
