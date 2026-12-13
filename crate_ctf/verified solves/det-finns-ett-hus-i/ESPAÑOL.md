# Det Finns Ett Hus I

**Categoría:** OSINT · **Archivo:** `strand.jpg` · **Formato:** `cratectf{XXXXXXX}` (7 letras en mayúsculas)

Nos dan la foto de una playa mediterránea con casetas de colores, palmeras, un paseo marítimo y un cabo al fondo, pidiendo el nombre del edificio en primera línea (exactamente 7 letras).

## 1. No caer en la trampa de Valencia

Al principio es muy tentador pensar en la playa de las Arenas / Malvarrosa en Valencia (Hotel Neptuno), pero si miras la curva de la bahía y el cabo construido del fondo, no encaja. El sitio real es **Platja de Sant Antoni, en Cullera (Valencia)**.

## 2. Sacar el nombre exacto por OpenStreetMap

Para no ir leyendo cartelitos borrosos a ojo, lo más rápido fue bajar el mapa de esa zona exacta con la API de OpenStreetMap (`bbox=-0.2432,39.1605,-0.239,39.1627`, alrededor de la vía `238656596`) y filtrar edificios (`tags.get("building")`) cuyo nombre tuviera justo 7 letras:

![Terminal transparente (fondo waifu): consulta XML a OpenStreetMap](/capturas/waifu_rooftop.jpg)

```console
~/ctf/det-finns-ett-hus-i $ python3 - << 'EOF'
import urllib.request, xml.etree.ElementTree as ET
url = "https://api.openstreetmap.org/api/0.6/map?bbox=-0.2432,39.1605,-0.239,39.1627"
xml_data = urllib.request.urlopen(url).read()
root = ET.fromstring(xml_data)
names = set()
for w in root.findall("way"):
    tags = {t.attrib["k"]: t.attrib["v"] for t in w.findall("tag")}
    name = tags.get("name", "")
    if len(name) == 7 and tags.get("building"):
        names.add(name.upper())
for n in sorted(names):
    print(f"cratectf{{{n}}}")
EOF
cratectf{ARENSOL}
```

También se confirmó visualmente con las imágenes aéreas de ArcGIS World Imagery (`bbox=-0.2418,39.157,-0.239,39.165`) mirando las casetas y las palmeras justo delante del edificio **Arensol**.

## Comprobación

`ARENSOL` en mayúsculas está confirmado en la plataforma (`HOTEL NEPTUNO` en Valencia era falso positivo y además tenía 13 letras).
