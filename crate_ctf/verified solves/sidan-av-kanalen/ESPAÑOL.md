# Sidan Av Kanalen

**Categoría:** Otros (Side-channel de tiempo) · **Servicio:** `nc challs.crate.nu 31598`

Te pide `Enter the combination for the lock` y lee una línea. El fallo clásico: compara el PIN **dígito a dígito desde el principio** y mete una pausa fija (~`0.40 s`) por cada dígito inicial correcto antes de rechazarlo. Así que midiendo cuánto tarda en contestar sacas el PIN entero dígito a dígito.

## 1. Parámetros del ataque

- Alfabeto: dígitos `0`–`9`.
- Longitud real: **16 dígitos** (el script para solo cuando la diferencia entre el mejor candidato y el segundo cae por debajo de `0.15 s`).
- Muestras por dígito: 3 pruebas cogiendo el **mínimo** tiempo para limpiar picos de latencia de red.

## 2. Sacando el PIN en terminal

Cada dígito correcto suma ~0.40 s claros frente al resto. Al llegar al dígito 16, el salto se desploma a `0.00084 s`, señal de que el PIN ya está completo (`1936480632978469`).

![Terminal transparente (fondo waifu): ataque de canal lateral por tiempo](/capturas/waifu_rainy.jpg)

```console
~/ctf/sidan-av-kanalen $ python3 solve_timing.py
pos 0: best=1 gap=0.401 prefix=1
pos 1: best=9 gap=0.398 prefix=19
...
pos 15: best=9 gap=0.400 prefix=1936480632978469
pos 16: best=8 gap=0.00084 -> Sin separación clara, PIN completo!

~/ctf/sidan-av-kanalen $ printf "1936480632978469\n" | nc challs.crate.nu 31598
Enter the combination for the lock
cratectf{...}
```

## Comprobación

Confirmado en plataforma: mandando el PIN `1936480632978469` al socket devuelve directamente `cratectf{...}`.
