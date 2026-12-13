# Frame

**Categoría:** Forense · **Archivo:** `frame.rdc` (~299 MB, captura RenderDoc de escena Godot/Vulkan)

Intentar leer la captura visual original es imposible porque la cámara está torcida y el modelo del personaje tapa el texto. Como además `llvmpipe` (Vulkan por software) peta porque le falta `VK_KHR_fragment_shading_rate`, la jugada vaga e inteligente es **exportar los buffers de RenderDoc a `.zip.xml` y reconstruir los glifos directamente desde los vértices y el atlas**.

## 1. Bajar el `.rdc` y exportarlo con RenderDoc 1.47

La URL directa `/frame.rdc` da 404 porque va por hash, así que la pillas de la API pública del reto (`/api/v1/challenges/281`). Luego conviertes con `renderdoccmd` usando el formato **`zip.xml`** (fundamental que acabe en `.zip.xml`, si no solo te escupe XML plano sin el ZIP binario al lado).

![Terminal transparente (fondo waifu): conversión RenderDoc a zip.xml](/capturas/waifu_shrine.jpg)

```console
~/ctf/frame $ curl -s https://ctf.crate.foi.se/api/v1/challenges/281 | python3 -c "import json,sys;print(json.load(sys.stdin)['data']['files'])"
['/files/<hash>/frame.rdc']

~/ctf/frame $ LD_LIBRARY_PATH=renderdoc_1.47/lib renderdoc_1.47/bin/renderdoccmd convert -f frame.rdc -o capture.zip.xml -c zip.xml
Converted frame.rdc -> capture.zip.xml (3.7 MB) + capture.zip (183 MB)
```

## 2. Reconstruir el texto desde el draw call 2285

En el XML se ve que el texto es el draw indexado **2285**:
- **264 índices** (44 quads de 6 índices), guardados como `uint16` little-endian en el miembro `000054` de `capture.zip` en el offset `338048`.
- **176 posiciones XYZ** `float32` (stride 12, offset `1372416`) y **176 pares UV** `float32` (stride 12, offset `335940`) en `000054`.
- **Atlas de glifos** en el miembro `000098`: imagen de **256×256 RG8**, donde el canal verde (`G`) tiene la cobertura de cada letra.

Recorriendo los 44 quads (usando los 4 primeros índices de cada grupo para sacar los límites XY y UV), recortas cada glifo del atlas (`UV * 256`), lo redimensionas a las coordenadas de pantalla (`scale = 200`, eje Y invertido, combinando con máximo por píxel) y lo guardas en `flag.png`.

Al abrir `flag.png` aparece limpio el texto sin nada tapándolo delante: la frase *"rakt i renderbuffern bakom overdraw"*.

## Comprobación

Confirmado en la plataforma (`rakt i renderbuffern bakom overdraw`, censurada la flag literal).
