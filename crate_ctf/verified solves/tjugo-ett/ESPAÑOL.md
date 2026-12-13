# Tjugo Ett

**Categoría:** Otros · **Servicio:** `nc challs.crate.nu 30178`

Un juego de Blackjack por consola donde te piden llegar a **$100.000** de saldo para darte la flag. El detalle vago que lo rompe por completo es la opción **`2` ("Show next card")**: cada vez que la pides te dice la carta siguiente (gastando una posición) y el mazo es un **ciclo fijo de 52 cartas** idéntico en todas las conexiones.

## 1. Sacar el ciclo y sincronizar la mano

1. Al conectar, pides 52 veces `Show next card` (opción `2`) para grabar el ciclo completo de 52 cartas únicas con palo y valor.
2. En cada mano, miras las cartas visibles iniciales (`Dealer: ( d1,XX )`, `Player: ( p1,p2 )`) y buscas el índice `i` donde `seq[i] == p1`, `seq[i+1] == d1` y `seq[i+2] == p2`.
3. A partir de ahí sabes **exactamente qué carta viene después**. Simulas el árbol de **Hit** (`1`), **Stand** (`2`) y **Double down** (`3`) sabiendo que el crupier se planta en `17` (con ases contando como 11 o 1 según convenga).
4. Apuestas fuerte (por ejemplo el 50% en las manos ganadoras seguras y `Double down` cuando ya sabes de antemano que ganas) hasta pasar de `$100.000`.

![Terminal transparente (fondo waifu): bot determinista sobre el mazo cíclico](/capturas/waifu_cyber.jpg)

```console
~/ctf/tjugo-ett $ python3 play_blackjack.py
[+] Ciclo de 52 cartas capturado (52 únicas)
[+] Mano 1 sync @ idx=14 -> Double down (gana 23 vs 18) -> Saldo: $1,500
...
[+] Mano 19 -> Saldo: $115,200
[!] Flag: cratectf{...}
```

## Comprobación

Confirmado en plataforma; al superar los `$100.000` (en la ejecución llegó a `$115.200`) el servidor suelta directamente la flag.
