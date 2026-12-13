# Litet Instruktionsspråk

**Categoría:** Reversing · **Archivos:** `LitetInstruktionssprak.py`, `program.txt`

Una mini máquina virtual en Python (`LitetInstruktionssprak.py`) que lee `program.txt` para validar tu entrada. Básicamente desensamblas o trazas la VM y miras qué bytes comprueba realmente.

## 1. Lo que de verdad comprueba la VM

Al trazar las instrucciones de `program.txt`, resulta que la VM solo valida **24 caracteres**:
- Los 4 primeros: `crat`
- Los últimos 20: `ar_opererar_med_sig}`

Las posiciones `4..11` (8 caracteres en medio) **no tienen ninguna comprobación en el bytecode**, les da igual lo que pongas mientras encaje la longitud.

## 2. Completar los huecos por sentido común

Como sabemos que el prefijo estándar es `cratectf{`, ya tenemos ocupados los primeros 9 caracteres (`crat` + `ectf{`). Eso deja exactamente **3 letras libres** justo antes de `ar_opererar_med_sig}`:

`cratectf{___ar_opererar_med_sig}`

Como la VM va entera de operaciones a nivel de bits y la frase dice `...opererar med sig` ("opera consigo mismo"), la palabra sueca de 5 letras acabada en `ar` es **`bitar`** ("bits"). Si dejas `@@@@@@@@` en los bytes libres el validador dice que OK pero obviamente en la plataforma no cuela.

![Terminal transparente (fondo waifu): validación local contra la VM](/capturas/waifu_rainy.jpg)

```console
~/ctf/litet-instruktionssprak $ printf 'cratectf{bitar_..._sig}\n' | python3 LitetInstruktionssprak.py
correct flag
```

## Comprobación

Confirmado tanto por el validador local (exit 0, `correct flag`) como en la plataforma.
