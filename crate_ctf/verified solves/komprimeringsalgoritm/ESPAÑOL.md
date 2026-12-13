# Komprimeringsalgoritm

**Categoría:** Reversing · **Archivos:** `bitzip.py`, `out.bitzip`

Te dan un compresor casero en Python (`bitzip.py`) y su salida `out.bitzip`. El compresor parte cada byte en cuatro bloques de 2 bits (`00`, `01`, `10`, `11`), ordena los 4 símbolos por frecuencia y les asigna códigos prefijo `0`, `10`, `110`, `111`. El truco de vago: **no guarda la tabla de frecuencias ni la longitud original** en el archivo comprimido.

## 1. Fuerza bruta a las 24 permutaciones

Como solo hay 4 símbolos de 2 bits, solo existen `4! = 24` tablas posibles. No hace falta deducir nada: pruebas las 24 permutaciones, lees el bitstream de izquierda a derecha probando códigos de longitud 1, 2 y 3, agrupas cada 4 símbolos de 2 bits en 1 byte (`(v0<<6)|(v1<<4)|(v2<<2)|v3`) y te quedas con la única que saca ASCII legible con `cratectf{`.

La permutación ganadora asigna a los códigos `0`, `10`, `110`, `111` los valores `01`, `00`, `11`, `10` (es decir, permutación `(1, 0, 3, 2)`). Al final puede sobrar algún byte de relleno (`U`, `T` o `\x00`) por el padding a múltiplos de 8 bits, pero la flag viene limpísima dentro de una caja ASCII.

![Terminal transparente (fondo waifu): fuerza bruta de 24 permutaciones](/capturas/waifu_cafe.jpg)

```console
~/ctf/komprimeringsalgoritm $ python3 - << 'EOF'
from itertools import permutations
data = open("out.bitzip", "rb").read()
bits = "".join(f"{b:08b}" for b in data)

for perm in permutations([0, 1, 2, 3]):
    codes = {"0": perm[0], "10": perm[1], "110": perm[2], "111": perm[3]}
    i, syms, ok = 0, [], True
    while i < len(bits):
        for c in ("0", "10", "110", "111"):
            if bits.startswith(c, i):
                syms.append(codes[c]); i += len(c); break
        else:
            ok = False; break
    if ok:
        out = bytes((syms[j]<<6)|(syms[j+1]<<4)|(syms[j+2]<<2)|syms[j+3] for j in range(0, len(syms)-3, 4))
        if b"cratectf{" in out:
            print("Perm:", perm, "\n", out.decode("latin-1", "replace"))
EOF
Perm: (1, 0, 3, 2)
+-------------------------+
| FLAG: cratectf{...}     |
+-------------------------+
```

## Comprobación

Re-ejecutado offline directamente contra `out.bitzip`; reproduce la flag exacta dentro de la caja ASCII.
