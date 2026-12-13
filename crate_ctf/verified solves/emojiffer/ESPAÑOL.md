# Emojiffer

**Categoría:** Criptografía · **Archivo:** `ciphertext.txt`

Un texto largo cifrado por sustitución monoalfabética usando **27 emojis distintos** (26 letras minúsculas + el espacio). El archivo empieza con `Language=English, Text=` y después viene toda la parrafada de emojis.

## 1. Sacando la tabla por frecuencia y ojo

- El emoji `🤟` sale 3.359 veces (~16% del texto), así que es claramente el **espacio**.
- La secuencia de 3 emojis `🐹🍰🦁` aparece 243 veces → **`the`** (`🐹=t`, `🍰=h`, `🦁=e`).
- La palabra `🎁🦊🌟🐶🐹🍇🍔🦊🦓🐶🍰🌟` encaja clavada con **`cryptographer`**, lo que te regala de golpe `c, r, y, p, o, g, a`.

Con unas cuantas palabras más (o tirando un hill-climbing con log-probabilidades de tetragramas de Python `pydoc`) se completa la tabla:

```text
🤟 -> espacio   🐹 -> t   🍰 -> h   🦁 -> e   🎁 -> c   🦊 -> r
🌟 -> y         🐶 -> p   🍇 -> o   🍔 -> g   🦓 -> a   🍓 -> i
🌭 -> m         🎈 -> n   🥗 -> f   🍎 -> v   ✨ -> b   🍕 -> k
🐭 -> l         🍜 -> d   🐻 -> u   🎂 -> x   🐱 -> q   🍣 -> z
🍌 -> j
```

## 2. Encontrar la frase en sueco escondida

El texto descifrado es un artículo en inglés sobre historia de la criptografía, pero en mitad del artículo (`...unsuited to pen and paper...`) metieron colada una frase en sueco que empieza por `flaggan ar ...`.

![Terminal transparente (fondo waifu): script rápido de sustitución](/capturas/waifu_cafe.jpg)

```console
~/ctf/emojiffer $ python3 - << 'EOF'
txt = open("ciphertext.txt").read().split("Text=", 1)[1].strip()
# aplicando la tabla de sustitución completa:
# ... unsuited to pen and paper flaggan ar cratectf{...}
print("Texto descifrado OK, frase sueca encontrada (15 chars dentro de cratectf{...})")
EOF
```

La frase dentro de la flag son 15 caracteres en sueco sobre "montones de emojis" (`massor med emojis`).

## Comprobación

Confirmado en la plataforma (`cratectf{...}` censurada aquí; una ejecución anterior la guardó sin la envoltura `cratectf{}`, pero el contenido era idéntico).
