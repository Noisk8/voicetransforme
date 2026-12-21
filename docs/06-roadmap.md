# 06 — Hoja de Ruta (Roadmap de Desarrollo)

El proyecto se divide en **5 fases incrementales**, cada una con criterios de aceptación verificables antes de avanzar a la siguiente.

---

## Fase 1 — Audio Full-Duplex Limpio (Hardware + I2S)
**Objetivo**: Validar la etapa analógica de entrada/salida y la comunicación I2C/I2S entre el ESP32-S3 y el WM8960.
- **Tareas**:
  - Montar alimentación dual (`1N5819`), `ESP32-S3 N16R8` y `WM8960`.
  - Cablear el jack 3.5 mm TRS con la red `MICBIAS` (R 2.2 kΩ, C 10 µF, C 4.7 µF, R 1 kΩ RF).
  - Configurar `I2C` (`0x1A`) e `I2S DMA` full-duplex en Core 1 (pass-through limpio `ADC → DAC`).
  - Verificar salidas `PHONES` y `LINE OUT` + indicador `LED PEAK` (`GPIO 2`).
- **Criterios de aceptación**:
  - [ ] Audio *pass-through* sin *glitches*, chasquidos ni zumbido de masa audible.
  - [ ] Latencia medida entrada-salida menor a 12 ms.
  - [ ] El LED `PEAK` se enciende al saturar la entrada del micrófono.

---

## Fase 2 — Cadena DSP Base por Consola Serie
**Objetivo**: Implementar el núcleo de procesamiento `float32` y probar los efectos básicos controlados por comandos UART0.
- **Tareas**:
  - Implementar medidor Peak, `Low Cut` (biquad), `Noise Gate` (RMS) y `Enhancer`.
  - Implementar `Pitch Shifting` y `Formant Shifting` (PSOLA / Phase Vocoder).
  - Implementar `Megaphone` (4 variaciones) y motor espacial en PSRAM (`Reverb`, `Echo`, `Tempo Delay`, `Dub Echo`).
- **Criterios de aceptación**:
  - [ ] Cambio de parámetros en tiempo real vía consola serie sin cortes de audio.
  - [ ] Uso de CPU en Core 1 por debajo del 75 % con todos los bloques base activos a 48 kHz.
  - [ ] Sin desbordamientos de pila ni *underruns* de DMA.

---

## Fase 3 — Motor Avanzado: Robot, Auto-Pitch, Vocoder y Harmony
**Objetivo**: Completar las 20 variaciones de efecto del VT-4 y la detección/cuantización de tono.
- **Tareas**:
  - Implementar detector de tono (YIN / autocorrelación con `esp-dsp`).
  - Implementar cuantizador `Auto-Pitch` para los 12 semitonos (`KEY`).
  - Implementar `Robot` (4 variaciones), `Vocoder` de 12–16 bandas (4 variaciones) y `Harmony` (4 variaciones).
- **Criterios de aceptación**:
  - [ ] `Auto-Pitch` corrige afinación hacia la escala seleccionada sin artefactos severos.
  - [ ] Las 20 variaciones de efecto son funcionales y conmutables en vivo.
  - [ ] El Vocoder mantiene inteligibilidad vocal clara.

---

## Fase 4 — Superficie de Control Física y 8 Escenas en NVS
**Objetivo**: Integrar todos los controles físicos y la persistencia de escenas.
- **Tareas**:
  - Integrar lectura del `CD74HC4067` (4 faders, 3 pots, monitor de batería) con media móvil e histéresis.
  - Integrar `2× MCP23017` (`0x20` botones + switch `STEREO`/`MONO`, `0x21` 11 LEDs) y encoder `EC11`.
  - Implementar combos (`MANUAL` + efecto para funciones ocultas y escenas `5–8`), arranque con `ROBOT` (menú sistema) y guardado en NVS/LittleFS.
  - Habilitar TinyUSB MSC para respaldo `BACKUP`/`RESTORE`.
- **Criterios de aceptación**:
  - [ ] Cero *jitter* audible en faders y potenciómetros.
  - [ ] Las 8 escenas se guardan, copian y recuperan tras reiniciar el equipo.
  - [ ] El switch `STEREO`/`MONO` conmuta correctamente la salida `LINE OUT`.

---

## Fase 5 — MIDI IN, Blindaje y Gabinete Final
**Objetivo**: Completar la conectividad MIDI externa, optimizar la inmunidad al ruido y ensamblar la unidad final.
- **Tareas**:
  - Montar y probar la etapa `MIDI IN` optoaislada (`6N138` en `GPIO 14` a 31.250 bps) y USB MIDI.
  - Implementar asignador de 4 voces polifónicas MIDI para `Vocoder` y `Harmony`.
  - Aplicar blindaje, masa estrella (`AGND`/`DGND`) y montar en gabinete definitivo.
- **Criterios de aceptación**:
  - [ ] Recepción MIDI DIN-5 y USB MIDI sin notas colgadas (*stuck notes*) ni bucles de masa.
  - [ ] Acordes de hasta 4 voces controlan correctamente el Vocoder y Harmony.
  - [ ] Unidad portátil funcional tanto por USB-C como con batería.
