# PROMETHEUS-IV

**Categoría:** Reversing · **Servicio:** `nc challs.crate.nu 32557` · **Binario:** `main.elf` (sin strip)

Una consola de control satelital con menús de texto. Como `main.elf` viene sin strip, `objdump` y `strings` te regalan todos los nombres de función: `apply()`, `valid_telemetry_state()`, `panic_mode()`, `compute_calibration()`, `read_flag()` y `quit()`.

## 1. La lógica de victoria

- `quit()` solo llama a `read_flag()` (`/home/ctf/flag.txt`) si la calibración se aplicó **y** el valor guardado en `STATE+0x20` es **negativo**.
- `apply()` entra en `panic_mode()` cuando `valid_telemetry_state()` falla (desajuste de secuencia entre órbita `STATE+0x18` y actitud `STATE+0x1c`) **y** además el sensor está marcado como no saludable (`STATE+0x9 == 0`).
- Dentro de `panic_mode()`, `compute_calibration()` tiene un fallo de extensión de signo de 32 a 64 bits sobre una deriva negativa constante (`99-12-31` vs `0000-01-02`), desborda la comprobación `0x7fffffff` y acaba guardando **`-1`** en `STATE+0x20`.

## 2. Secuencia exacta de menús

No hay fuerza bruta, es solo pulsar opciones en orden para cumplir las dos condiciones:
1. Apagar y encender el sensor **3 veces** en `Status` (`1,1`, `1,2` ×3) para que el contador de degradación pase de 2 y acabe ONLINE.
2. En `Navigation`, fijar órbita (`3,1,3` → secuencia 0).
3. En `Diagnostics → Sensor Diagnostics` (`2,2,3`), marcar sensor como `UNHEALTHY`.
4. En `Diagnostics → Memory Diagnostics → Clean data? Yes` (`2,1,1,3`), incrementar el byte de secuencia en vivo.
5. En `Navigation → Update Attitude` (`3,2,3`), fijar la nueva secuencia para provocar el desajuste.
6. `Calibration → Apply and update? Yes` (`4,1`) → salta `panic_mode()` y al acabar la cuenta atrás imprime la flag.

![Terminal transparente (fondo waifu): secuencia determinista en PROMETHEUS-IV](/capturas/waifu_rooftop.jpg)

```console
~/ctf/prometheus-iv $ printf "1\n1\n1\n2\n1\n1\n1\n2\n1\n1\n1\n2\n3\n1\n3\n2\n2\n3\n2\n1\n1\n3\n3\n2\n3\n4\n1\n" | nc challs.crate.nu 32557
[!] CRITICAL ERROR: PROMETHEUS-IV drifting...
[!] Entering PANIC MODE -> satellite_failure_sequence()
cratectf{...}
```

## Comprobación

Confirmado en plataforma y reproducido de forma idéntica contra el puerto `32557`.
