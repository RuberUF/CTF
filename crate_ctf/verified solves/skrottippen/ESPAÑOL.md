# Skrottippen

**Categoría:** Otros · **Archivo:** `skrottippen.zip` (170 MB comprimido → `skrottippen.txt` de **1 GiB**)

Nos dan un log gigante de un desguace con formato `ts | station | action | id | item | kg | material | op | note`. La descripción del reto menciona explícitamente una *"gammal hårddisk med lapp"* (disco duro viejo con una nota).

## 1. Buscar al vuelo sin descomprimir 1 GiB

Por pura pereza (y para no llenar el disco), mejor pasar `unzip -p` directo por tubería a `grep -a -n` con `LC_ALL=C` para que vaya rápido y trate todo como texto aunque haya bytes raros. Ojo con buscar solo `flag`, porque hay señuelos rollo `ingen flagga här` ("aquí no hay flag").

El registro bueno cae en la línea `5107584`: estación `KRAN-2`, acción `KASSERAD`, ID `SKROT-0FE4E78D`, `0.6 kg`, `elektronik`, operador `kjell`.

![Terminal transparente (fondo waifu): grep en streaming sin descomprimir](/capturas/waifu_cafe.jpg)

```console
~/ctf/skrottippen $ curl -s -o skrottippen.zip 'https://ctf.crate.foi.se/files/e62a8dc3058e177a462894e342d58f94/skrottippen.zip'
~/ctf/skrottippen $ unzip -p skrottippen.zip | LC_ALL=C grep -a -n 'hårddisk'
5107584:2022-04-26 18:56:39 | KRAN-2 | KASSERAD | id=SKROT-0FE4E78D | gammal hårddisk med lapp: cratectf{...} | 0.6 kg | elektronik | op=kjell
```

## Comprobación

La línea `5107584` contiene la flag literal; confirmado en la plataforma.
