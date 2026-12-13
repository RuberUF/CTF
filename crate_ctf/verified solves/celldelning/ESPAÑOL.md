# Celldelning

**Categoría:** Explotación (Heap / glibc 2.39) · **Estado:** Confirmado en plataforma

Reto clásico de menú en C con 6 ranuras de memoria (`0x40f`–`0x510` bytes) corriendo sobre **glibc 2.39**. El programa tiene PIE activo y sale con `_exit()`, así que no sirven los hooks de salida normales y toca redirigir `stdout` a una estructura `FILE` falsa usando un chunk en largebin.

## 1. Qué tiene el binario

- Menú con crear, editar, mostrar, borrar y salir.
- Al borrar una celda **no limpia el puntero** (Use-After-Free directo).
- `edit` valida el índice y tamaño, pero no comprueba si la celda sigue viva; además lee `len + 1` bytes por el salto de línea.
- Como termina con `_exit()`, `_IO_list_all` no se dispara al salir: hay que pisar la variable `stdout` de libc directamente para que el siguiente `puts`/`printf` del menú ejecute el callback.

## 2. Esquema de la cadena en heap

1. **Layout inicial con guardas**: se reservan chunks de `0x428`, `0x418` (guarda) y otro `0x418` para evitar coalescencia, se libera el primero y se vuelve a pedir `0x428`.
2. **Leak de libc**: leyendo con el `show` obsoleto tras caer en unsorted bin sale un puntero de arena (`libc = leak - 0x203b20`). Ojo con no hacer `.strip()` a los espacios de la izquierda en la lectura o te cargas el byte menos significativo del puntero.
3. **Leak de heap (`chunk_a`)**: se vuelve a liberar el primer chunk y se pide uno de `0x510` para forzar ordenación en **largebin**. Al leer la ranura vieja recuperamos `chunk_a` y calculamos la dirección del chunk víctima `B_header = chunk_a + 0x850`.
4. **FILE ancho falso en `B_header`**:
   - Colocamos el texto del comando en `B.prev_size` aprovechando el chunk guarda anterior (`+0x410`).
   - Montamos la tabla `_IO_wfile_jumps` (`libc + 0x202228`), `_wide_data` y `_wide_vtable` apuntando dentro de `B_header`, con `__doallocate` apuntando a `system` (`libc + 0x58750`) y el lock a memoria escribible.
5. **Escritura en `stdout`**: editando el campo `bk_nextsize` (`+0x18`) del chunk en largebin para apuntar `0x20` bytes antes de la variable `stdout` (`libc + 0x2046a8`), la siguiente inserción de un chunk menor escribe `B_header` en `stdout`.

## 3. Recuperación de la variable `FLAG`

En cuanto el siguiente `puts` del menú despacha por `_IO_wdoallocbuf -> __doallocate`, salta la shell en el mismo socket. En este reto la flag no está en un fichero sino en la variable de entorno `$FLAG` (el `libflag.so` local solo trae `cratectf{fakeflag}`).

![Terminal transparente (fondo waifu): comprobación de offsets en glibc 2.39](/capturas/waifu_shrine.jpg)

```console
~/ctf/celldelning $ readelf -s libc.so.6 | grep -E "(_IO_wfile_jumps|_IO_2_1_stdout_|system)"
  1421: 0000000000058750   45 FUNC    WEAK   DEFAULT   15 system@@GLIBC_2.2.5
  2184: 0000000000202228  168 OBJECT  LOCAL  DEFAULT   33 _IO_wfile_jumps
  2290: 00000000002046a8    8 OBJECT  GLOBAL DEFAULT   34 stdout@@GLIBC_2.2.5

~/ctf/celldelning $ printf '__CELL_RESULT_%s__\n' "$FLAG"; exit
__CELL_RESULT_cratectf{...}__
```

*(Por higiene, las secuencias crudas de bytes empaquetados para la corrupción de memoria se dejan omitidas en este resumen).*

## Comprobación

Resuelto en la plataforma; la recuperación vía `$FLAG` en el entorno remoto fue consistente en todas las ejecuciones.
