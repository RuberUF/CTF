# Triqode

**Categoría:** Otros · **Archivo:** `data.csv` (1.343 puntos 3D normalizados en `[0, 1]`)

Un CSV con puntos `(x, y, z)` entre 0 y 1. Si los cuantizas multiplicando por `21` y redondeando (`round(21 * coord)`), todos caen en una rejilla de **`22 × 22 × 22`**. Al proyectar esa nube de puntos sobre los tres planos ortogonales salen **tres códigos 2D distintos**: un Data Matrix (`yz`), un QR (`xz`) y un Aztec (`xy`).

## 1. Generar las 3 proyecciones y leerlas con `zxing-cpp`

Como `opencv` suele fallar con Aztec/DataMatrix o se pone exquisito con el quiet zone, lo mejor es meterle 4–6 píxeles de borde blanco, escalar 8× (`nearest-neighbor`), probar inversión blanco/negro y rotaciones (`np.rot90`, sobre todo en `xz`), y pasárselo directo a `zxingcpp.read_barcodes()`.

## 2. Juntar los trozos en orden

Los códigos traen puntitos `.` de relleno al principio/final que quitas con `.replace('.', '')` tras concatenar `yz + xz + xy`:

![Terminal transparente (fondo waifu): decodificando proyecciones 3D con zxingcpp](/capturas/waifu_shrine.jpg)

```console
~/ctf/triqode $ python3 decode_triqode.py data.csv
[yz] DataMatrix -> ....cratectf{<trozo_1>
[xz] QR (rot90) -> <trozo_2>
[xy] Aztec      -> <trozo_3>}....
Flag: cratectf{...}
```

## Comprobación

Re-ejecutado offline con `zxing-cpp`; las tres proyecciones decodifican limpio y juntas forman la flag confirmada.
