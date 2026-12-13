# Ex Eller Android

**Categoría:** Reversing · **Archivo:** `app.apk` (`com.example.exellervad`)

Una app Android bastante directa que esconde una comprobación XOR en el código Smali. Hay señuelos en `FakeFlags.smali`, así que ni te molestes en mirar esos: la lógica buena vive en `AuthManager.smali`.

## 1. Descompilar y buscar `AuthManager`

Descompilando con `apktool` y abriendo `app_decompiled/smali_classes2/com/example/exellervad/AuthManager.smali`, encuentras:
- `ENCRYPTED_FLAG`: array de exactamente **30 bytes**.
- `XOR_KEY_STR`: clave fija metida a fuego (`<XOR_KEY>`).

## 2. Cómo se deriva la clave y se descifra

Por cada carácter `i` de `XOR_KEY_STR`:

```text
derived[i] = ((ord(c) + i) ^ 0x5a) & 0xff
```

Ojo con el `& 0xff`, porque en Smali los bytes llevan signo y si lo pasas a Python sin máscara puedes liarla. Luego simplemente haces XOR cíclico (`derived[i % len(derived)]`) contra los 30 bytes de `ENCRYPTED_FLAG` y lo decodificas en UTF-8.

![Terminal transparente (fondo waifu): descompilando el APK y sacando XOR](/capturas/waifu_cyber.jpg)

```console
~/ctf/ex-eller-android $ apktool d -f app.apk -o app_decompiled
I: Using Apktool 2.9.3 on app.apk
I: Baksmaling classes.dex...
I: Baksmaling classes2.dex...

~/ctf/ex-eller-android $ python3 - << 'EOF'
encrypted = bytes([...]) # 30 bytes de ENCRYPTED_FLAG en AuthManager.smali
xor_key_str = "<XOR_KEY>"
derived = bytes([((ord(c) + i) ^ 0x5a) & 0xff for i, c in enumerate(xor_key_str)])
flag = bytes([encrypted[i] ^ derived[i % len(derived)] for i in range(len(encrypted))])
print(flag.decode("utf-8"))
EOF
cratectf{...}
```

## Comprobación

Reproducido offline sacando exactamente los 30 bytes del DEX/smali; la flag coincide al 100% con la aceptada en plataforma.
