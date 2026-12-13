# Den Dolda Kammaren

**Categoría:** Web (warmup) · **Objetivo:** `http://dendoldakammaren.challs.crate.nu`

El clásico reto de calentamiento donde la flag está metida en el JavaScript del navegador. Hay un `<div style="display:none">` con un botón de "Visa flaggan" y un `<script>` inline con un chorizo en Base64 más cuatro constantes matemáticas.

## 1. Sacar los datos de la página

Haciendo un `curl` rápido y filtrando un poco ya salen los valores fijos del script:

```text
OBFUSCATED = "J//3S4FKYLVHIMJkDsCBnwtv+jCrfBZMapDs8612bQCikuKvtn/zvF4THiUdM48="
KEY        = 0x2A   (42)
MUL        = 31
MUL_INV    = 223    (inverso modular de 31 mod 256)
STEP       = 7
```

## 2. Cómo se decodifica

Para cada byte `b` en la posición `i` del Base64 decodificado:
1. Resta la clave y el paso por índice: `c = (b - KEY - STEP * i) % 256`.
2. Multiplica por el inverso modular: `out[i] = (c * MUL_INV) % 256`.

Ojo al pasarlo a texto: la flag tiene letras suecas (`ö`, `ä`, etc.), así que hay que decodificar en **latin-1**, no en ASCII estricto.

![Terminal transparente (fondo waifu): decodificando en Python](/capturas/waifu_cafe.jpg)

```console
~/ctf/den-dolda-kammaren $ curl -s http://dendoldakammaren.challs.crate.nu/ | grep -nE 'OBFUS|KEY|STEP|MUL'
42:  const OBFUSCATED = "J//3S4FKYLVHIMJkDsCBnwtv+jCrfBZMapDs8612bQCikuKvtn/zvF4THiUdM48=";
43:  const KEY = 0x2A, MUL = 31, MUL_INV = 223, STEP = 7;

~/ctf/den-dolda-kammaren $ python3 - << 'EOF'
import base64
raw = base64.b64decode("J//3S4FKYLVHIMJkDsCBnwtv+jCrfBZMapDs8612bQCikuKvtn/zvF4THiUdM48=")
out = [(((b - 0x2A - 7 * i) % 256) * 223) % 256 for i, b in enumerate(raw)]
print(bytes(out).decode("latin-1"))
EOF
cratectf{...}
```

## Comprobación

Confirmado en la plataforma; el snippet en Python saca la misma cadena en `cratectf{...}` que muestra el botón oculto en la web.
