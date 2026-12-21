# VT4-DIY-ESP32S3 — Transformador de Voz DIY

Proyecto de hardware y firmware abierto para construir un **transformador de voz en tiempo real** inspirado en el **Roland VT-4**, basado en un **ESP32-S3-DevKitC-1 (N16R8)**, códec de audio **WM8960** con entrada electret **3.5 mm TRS**, superficie de control analógica/digital completa e interfaz **MIDI IN** optoaislada.

> **Estado actual:** `Fase 0 — Documentación, Arquitectura y Diseño de Hardware`
> Actualmente el repositorio contiene la especificación funcional, arquitectura electrónica, mapeo de pines, lista de materiales (BOM), arquitectura DSP/FreeRTOS y hoja de ruta. No incluye firmware compilable todavía.

---

## Objetivos del proyecto

1. **Baja latencia (< 12 ms)**: Procesamiento full-duplex en tiempo real sobre FreeRTOS (Core 1 dedicado a DSP/I2S DMA).
2. **Fidelidad funcional al Roland VT-4 (v1)**: Replicar los 4 faders, 3 potenciómetros, selector de tonalidad `KEY`, 11 botones, LED `PEAK`, las 20 variaciones de efecto, las 3 funciones ocultas y las 8 escenas en memoria no volátil.
3. **Hardware accesible y reproducible**: Basado en módulos comerciales (`ESP32-S3 N16R8`, `WM8960`, `CD74HC4067`, `MCP23017`, `6N138`) con presupuesto estimado de **$45–$80 USD**.
4. **Escalabilidad (v2)**: Dejar preparado el diseño para futuras expansiones como preamplificador XLR con Phantom +48 V y USB Audio multicanal 6×6.

---

## Comparativa: Roland VT-4 Original vs. Versión DIY (v1)

| Característica | Roland VT-4 Original | VT4-DIY-ESP32S3 (v1) |
| :--- | :--- | :--- |
| **Procesador / DSP** | Chip propietario Roland | ESP32-S3 N16R8 (Dual-Core LX7 @ 240 MHz + `esp-dsp` SIMD) |
| **Códec de Audio** | ADC/DAC 24-bit dedicado | WM8960 I2S Full-Duplex (ADC 94 dB SNR / DAC 98 dB SNR) |
| **Entrada de Micrófono** | Combo XLR/TRS (+48 V Phantom) + 3.5 mm TRS (plug-in power) | Jack 3.5 mm TRS electret con `MICBIAS` (XLR +48 V planeado en v2) |
| **Salidas de Audio** | `PHONES` 3.5 mm + `LINE OUT` L/R 6.35 mm TS | `PHONES` 3.5 mm + `LINE OUT` 2× 6.35 mm TS (`STEREO`/`MONO`) |
| **Controles Físicos** | 4 faders, 3 pots, encoder `KEY`, 11 botones, LEDs | 4 faders B10K, 3 pots B10K, EC11, 11 botones, 11 LEDs + LED `PEAK` |
| **Efectos y Variaciones** | 20 variaciones (Robot, Megaphone, Vocoder, Harmony, Bypass) | 20 variaciones equivalentes + 3 funciones ocultas (Gate, Low Cut, Enhancer) |
| **Escenas / Memoria** | 8 escenas (4 directas + 4 con `MANUAL`) | 8 escenas persistentes en NVS / LittleFS + respaldo USB MSC |
| **MIDI** | DIN-5 MIDI IN + USB MIDI | DIN-5 MIDI IN optoaislado (`6N138`) + USB MIDI nativo (TinyUSB) |
| **USB Audio** | Interfaz USB Audio 6×6 | Planeado para v2 (v1 usa USB nativo para MIDI y respaldo MSC) |
| **Alimentación** | USB Bus Power o 4× AA | Dual: USB-C 5 V o batería (4× AA / Li-Ion 18650) vía Schottky |

---

## Guía rápida de navegación

| Documento | Contenido |
| :--- | :--- |
| [01 — Especificación Funcional VT-4](docs/01-features-vt4.md) | Controles físicos, 20 variaciones, funciones ocultas, 8 escenas, menú de sistema y alcance v1/v2. |
| [02 — Arquitectura de Hardware](docs/02-hardware-architecture.md) | Bloques electrónicos: ESP32-S3, WM8960 (3.5 mm TRS), CD74HC4067, MCP23017, MIDI 6N138 y alimentación. |
| [03 — Mapeo de Pines (Pinout)](docs/03-pinout.md) | Asignación completa de GPIOs libre de conflictos y pines reservados/prohibidos. |
| [04 — Lista de Materiales (BOM)](docs/04-bom.md) | Componentes, cantidades, especificaciones clave y costos estimados en USD. |
| [05 — Arquitectura Software y DSP](docs/05-software-dsp-architecture.md) | Reparto FreeRTOS dual-core, I2S DMA, cadena DSP exacta y gestión de memoria PSRAM/NVS. |
| [06 — Hoja de Ruta (Roadmap)](docs/06-roadmap.md) | Plan de implementación en 5 fases con criterios de aceptación verificables. |

### Estructura de carpetas

```text
vt4-diy-esp32s3/
├── README.md
├── .gitignore
├── docs/
│   ├── 01-features-vt4.md
│   ├── 02-hardware-architecture.md
│   ├── 03-pinout.md
│   ├── 04-bom.md
│   ├── 05-software-dsp-architecture.md
│   └── 06-roadmap.md
├── firmware/              # Futuro código fuente ESP-IDF (C/C++)
└── hardware/
    ├── schematics/        # Futuros esquemáticos y PCBs (KiCad)
    └── enclosure/         # Futuros diseños de gabinete 3D / panel frontal
```
