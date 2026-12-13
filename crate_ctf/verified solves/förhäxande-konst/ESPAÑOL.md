# Förhäxande Konst

**Categoría:** Criptografía · **Archivo:** imagen PNG de `1602×322` píxeles

Te sueltan un PNG lleno de cuadraditos de colores (`80×80` píxeles cada tile, 20 columnas por fila, 63 tiles en total). No hay que comerse la cabeza buscando esteganografía rara: los propios colores RGB esconden el texto.

## 1. Leer el píxel central de cada baldosa

En orden de filas (de izquierda a derecha y arriba a abajo), para cada columna `c` y fila `r` muestreamos el centro `(c*80 + 40, r*80 + 40)` y metemos los bytes `R, G, B` seguidos.

Al pasarlo a ASCII sale una cadena **Base64** acabada en `==` (más un byte nulo al final).

## 2. Decodificar Base64 e invertir bytes

Al decodificar el Base64 salen 35 valores decimales entre `130` y `160`. Para sacar cada carácter ASCII real solo hay que restarle el valor a `255` (`chr(255 - n)`): por ejemplo, el último valor es `130` → `255 - 130 = 125`, que es `}`.

![Terminal transparente (fondo waifu): muestreo RGB de tiles en Python](/capturas/waifu_cafe.jpg)

```console
~/ctf/forhaxande-konst $ python3 - << 'EOF'
from PIL import Image
import base64

img = Image.open("art.png").convert("RGB")
raw = bytearray()
for idx in range(63):
    r, c = divmod(idx, 20)
    raw.extend(img.getpixel((c * 80 + 40, r * 80 + 40)))

b64_str = raw.split(b"\x00", 1)[0].decode("ascii")
decoded = base64.b64decode(b64_str)
print("".join(chr(255 - b) for b in decoded))
EOF
cratectf{...}
```

## Comprobación

Reproducido offline al 100% contra el PNG original; devuelve la flag exacta.
