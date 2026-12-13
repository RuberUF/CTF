# Kubnyckeln

**Categoría:** Criptografía · **Archivos:** `nyckel.txt`, `chiffertext.txt`

Cifrado **Trifid** de libro con un cubo de `3×3×3` (27 símbolos: `A-Z` + `@`) y periodo igual al largo total del texto (`n = 10`). El texto cifrado en `chiffertext.txt` es `QEBAWJEAHE`.

## 1. El cubo clave (`nyckel.txt`)

- **BOX 1:** `B O X / R A D / K L U`
- **BOX 2:** `M N C / E F G / H I J`
- **BOX 3:** `P Q S / T V W / Z Y @`

Y el cubo estándar para descifrar va en orden alfabético normal (`A-Z` + `@`).

## 2. Descifrar con periodo 10

Para cada letra de `QEBAWJEAHE` sacas su coordenada `(capa, fila, columna)` en el cubo clave y las pones todas seguidas en una lista plana de 30 números. Luego cortas esa lista en tres trozos de 10 (`a = flat[:10]`, `b = flat[10:20]`, `c = flat[20:30]`), tomas cada terna `(a[i], b[i], c[i])` y buscas qué letra cae ahí en el cubo.

![Terminal transparente (fondo waifu): descifrado Trifid y comprobación ida y vuelta](/capturas/waifu_rooftop.jpg)

```console
~/ctf/kubnyckeln $ python3 - << 'EOF'
key_boxes = ["BOXRADKLU", "MNCEFGHJI", "PQSTVWZY@"]
key_cube = [
    list("BOXRADKLU"),
    list("MNCEFGHIJ"),
    list("PQSTVWZY@"),
]
# Mapeo directo desde nyckel.txt:
pos = {}
for b, chars in enumerate(key_cube, 1):
    for idx, ch in enumerate(chars):
        r, c = divmod(idx, 3)
        pos[ch] = (b, r + 1, c + 1)
rev = {v: k for k, v in pos.items()}

ct = "QEBAWJEAHE"
flat = [x for ch in ct for x in pos[ch]]
a, b, c = flat[:10], flat[10:20], flat[20:30]
pt = "".join(rev[(a[i], b[i], c[i])] for i in range(10))
print("Plaintext:", pt)
EOF
Plaintext: TRIFIDKLAR
```

*(Nota: re-encriptando `TRIFIDKLAR` con el mismo cubo vuelve a salir `QEBAWJEAHE` clavado).*

## Comprobación

`TRIFIDKLAR` (en mayúsculas) está confirmado como correcto en la plataforma.
