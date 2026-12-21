# 05 — Arquitectura de Software y DSP

El firmware se diseñará sobre **ESP-IDF (C/C++)** aprovechando la biblioteca oficial **`esp-dsp`** (optimizada con instrucciones vectoriales del ESP32-S3) y **FreeRTOS** para garantizar determinismo temporal.

---

## 1. Reparto Dual-Core en FreeRTOS

Para evitar que el escaneo de interfaz de usuario, el almacenamiento o el bus USB provoquen cortes (*glitches* / *underruns*) en el audio, las tareas se fijan por núcleo:

### Core 1 — Motor de Audio y DSP (Prioridad Máxima)
- **Driver I2S DMA**: Configuración full-duplex con doble buffer a **32 kHz o 48 kHz** (16 o 24 bits por muestra).
- **Tamaño de bloque**: **64 o 128 muestras** por buffer:
  - A 48 kHz con 64 muestras: `1.33 ms` por bloque → latencia ida y vuelta total **< 12 ms** (incluyendo códec y buffers DMA).
- **Formato interno**: Conversión inmediata de `int16_t`/`int32_t` a `float32` normalizado `[-1.0, 1.0]` para toda la cadena DSP, y reconversión al finalizar.
- **Restricciones**: Cero llamadas bloqueantes (`printf`, acceso a Flash/NVS, `malloc` dinámico o mutex largos) dentro del hilo de audio. Los parámetros de control se leen de forma atómica o mediante *lock-free double buffering*.

### Core 0 — Superficie de Control, MIDI, Persistencia y USB
- **Lectura analógica (`CD74HC4067`)**: Barrido periódico de `C0–C7` (p. ej. cada 5–10 ms) con **filtro de media móvil** e **histéresis** para eliminar fluctuaciones (*jitter*) en faders y potenciómetros.
- **Expansores I2C (`MCP23017`)**:
  - Lectura de botones (`0x20`) por interrupción (`INTA`) o polling rápido con **debounce por software (20–30 ms)** y detección de **pulsaciones largas / combos** (`MANUAL` + efecto, `ROBOT` al arranque).
  - Actualización de los 11 LEDs (`0x21`) y parpadeo del LED `PEAK` (`GPIO 2`).
- **Encoder `KEY` (`EC11`)**: Decodificación de cuadratura por interrupción GPIO para cambios de tonalidad sin pérdida de pasos.
- **Parser MIDI (`UART1_RX`)**: Máquina de estados a 31.250 bps soportando *Running Status*, Note On/Off, Pitch Bend y CC, alimentando un asignador de **hasta 4 voces polifónicas** para Vocoder y Harmony.
- **Persistencia (`NVS` / `LittleFS`)**: Guardado y carga de las 8 escenas y parámetros de sistema sin bloquear el Core 1.
- **USB Nativo (`TinyUSB`)**: Dispositivo compuesto USB MIDI + USB MSC (para exponer respaldo `BACKUP`/`RESTORE`).

---

## 2. Orden Exacto de la Cadena DSP (`float32`)

Cada bloque de 64–128 muestras atraviesa las siguientes etapas en orden estricto:

```text
[I2S RX (ADC)]
      │
      ▼
1. Medidor Peak (detección de clipping → LED PEAK)
      │
      ▼
2. Low Cut Filter (Biquad paso alto, 4 niveles: MANUAL + HARMONY)
      │
      ▼
3. Noise Gate (envolvente RMS con ataque/relajación, 4 niveles: MANUAL + VOCODER)
      │
      ▼
4. Detección de Tono (YIN o Autocorrelación optimizada en esp-dsp)
      │
      ▼
5. Auto-Pitch (cuantización hacia la escala de KEY, profundidad según pot AUTO PITCH)
      │
      ▼
6. Motor Principal de Efecto (mutuamente excluyente o según modo activo):
   ├── Bypass: pasa señal limpia (o hacia etapa espacial)
   ├── Pitch / Formant Shifting (PSOLA en tiempo o Phase Vocoder)
   ├── Robot (oscilador/resonador fijo, Oct-1, Oct+1, Feedback)
   ├── Harmony (generación de hasta 3-4 voces según escala KEY o notas MIDI)
   ├── Vocoder (banco de filtros IIR/FFT de 12–16 bandas análisis/síntesis)
   └── Megaphone (pasabanda, waveshaper saturado, BBD Chorus o Strobo)
      │
      ▼
7. Enhancer (realce dinámico de presencia/brillo, 4 niveles: MANUAL + MEGAPHONE)
      │
      ▼
8. Balance Dry / Wet (mezcla entre señal post-dinámica y señal procesada)
      │
      ▼
9. Efectos Espaciales en PSRAM (Reverb Schroeder/Freeverb o Echo/Delay/Dub Echo)
      │
      ▼
10. Control de Volumen Maestro + Modo STEREO/MONO → [I2S TX (DAC)]
```

---

## 3. Uso de Memoria (SRAM vs. Octal PSRAM)

| Tipo de Memoria | Uso Asignado |
| :--- | :--- |
| **SRAM Interna (rápida)** | Buffers DMA I2S, estado de filtros biquad, tablas de senos/ventanas, pilas de tareas FreeRTOS y frames de análisis YIN/PSOLA. |
| **Octal PSRAM (8 MB)** | Líneas de retardo largas para `Reverb`, `Echo`, `Tempo Delay` y `Dub Echo` (buffers circulares de varios segundos a 48 kHz sin agotar la SRAM). |
| **Flash (NVS / LittleFS)** | Almacenamiento persistente de las 8 escenas, calibración de ADC y parámetros del menú de sistema. |
