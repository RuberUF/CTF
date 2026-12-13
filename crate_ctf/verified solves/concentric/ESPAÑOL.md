# Concentric

**Categoría:** Criptografía · **Consigna:** *"What do the circles say?"*

La imagen `challenge.png` trae seis símbolos circulares que a primera vista parecen laberintos de broma. No hay que resolver ningún laberinto: cada anillo negro es una letra y se leen **de dentro hacia fuera** (de ahí el nombre "Concentric").

## 1. Descartando callejones sin salida

- **Estego en bytes:** el PNG solo tiene 3 colores (blanco, gris claro, gris oscuro) y cero metadatos raros.
- **Leer 8 bits por anillo:** aunque los arcos empiezan y terminan en múltiplos de 45°, pasarlos a ASCII da pura basura.
- **Centros:** las guías gris claro marcan los 6 centros en `x = 162, 487, 782, 1032, 1312, 1622` con `y = 177`, y los anillos van cada 15 px (`10, 25, 40, 55...`).

## 2. Alfabeto (forma del anillo + trazos hacia el centro)

Cada letra mezcla un arco en el anillo y unos palitos radiales hacia adentro (a las 12, 3, 6 o 9 del reloj). Desenrollando o mirando anillo a anillo sale la tabla entera:

| Forma del anillo | Trazo hacia dentro | Letra |
|---|---|---|
| mitad izquierda `(` | — | C |
| mitad izquierda `(` | a las 9 | E |
| mitad derecha `)` | — | D |
| mitad derecha `)` | a las 3 | F |
| mitad derecha `)` | a las 12 y 6 | B |
| `∩` (abierta abajo) | a las 3 y 9 | A |
| `∩` con trazo desde el centro | a las 12 | M |
| abierta abajo-derecha | a las 3 y 6 | R |
| abierta arriba-derecha | — | L |
| abierta arriba-derecha | a las 3 | G |
| arco arriba + abajo | — | T |
| arco arriba + abajo | a las 12 y 6 | I |
| arco izquierda + derecha | a las 3 y 9 | H |
| mitad inferior `∪` | — | U |
| anillo completo | — | O |
| dos cuartos opuestos | a las 3 y 9 | S |
| cuerda horizontal recta | — | `_` |
| cuerda vertical recta (izq/der) | — | `{` / `}` |

## 3. Lectura de dentro hacia fuera

| Símbolo | Anillos | Texto |
|---|---|---|
| 1 | C R A T E C T F + cuerda vertical | `cratectf{` |
| 2 | M A L E B O L G E + cuerda | `malebolge_` |
| 3 | E I G H T H + cuerda | `eighth_` |
| 4 | C I R C L E + cuerda | `circle_` |
| 5 | F R A U D + cuerda + T H E | `fraud_the` |
| 6 | cuerda + B O L G I A S + cuerda vertical | `_bolgias}` |

En el *Infierno* de Dante, Malebolge es el octavo círculo donde se castiga el fraude. Como los anillos no distinguen mayúsculas, todo va en minúsculas (`cratectf{malebolge_...bolgias}`).

## Comprobación

Confirmado y aceptado en la plataforma (frase de Malebolge en minúsculas, censurada aquí).
