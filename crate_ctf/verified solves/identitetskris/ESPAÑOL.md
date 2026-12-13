# Identitetskris

**Categoría:** Web · **Objetivo:** `http://identitetskris.challs.crate.nu`

Aquí la flag está partida en **5 trozos** repartidos por cinco tipos de archivos distintos en la web, en este orden exacto: CSS → PNG → JSON → TXT → MP3.

## Los 5 trozos paso a paso

1. **`/flag.css`**: comentario en el CSS marcado como `Part 1 of the flag: "..."`.
2. **`/flag.png`** (`1542×920`): texto manuscrito sobre fondo blanco. Recortando la zona donde `(R+G+B)/3 < 200` (con 50 px de margen) y sacándolo en ASCII art ya se lee sin tener ni que abrir visor gráfico.
3. **`/flag.json`**: un array de 6 entradas donde una lleva la clave extra `Part_3`.
4. **`/flag.txt`**: texto plano con `Part 4:` y el aviso de escuchar el último trozo.
5. **`/flag.mp3`**: audio de 7,61 s (24 kHz mono) donde se dice la quinta palabra en sueco (la palabra sueca para "archivos", pegando con el tema de tantos formatos de archivo).

![Terminal transparente (fondo waifu): recopilando los archivos de Identitetskris](/capturas/waifu_rainy.jpg)

```console
~/ctf/identitetskris $ curl -s http://identitetskris.challs.crate.nu/flag.css | grep -i "Part 1"
/* Part 1 of the flag: "<PART 1>" */

~/ctf/identitetskris $ curl -s http://identitetskris.challs.crate.nu/flag.json | python3 -c "import json,sys; print([x['Part_3'] for x in json.load(sys.stdin) if 'Part_3' in x][0])"
<PART 3>

~/ctf/identitetskris $ curl -s http://identitetskris.challs.crate.nu/flag.txt
Part 4: <PART 4> (listen to /flag.mp3 for the last part!)
```

Juntando `part1 + part2 + part3 + part4 + part5` en orden sale la flag completa.

## Comprobación

Resuelto en la plataforma; un intento previo adivinó mal la última palabra del audio, pero escuchando el MP3 y juntando las 5 partes en orden cuadra perfecto.
