# 04 — Lista de Materiales (BOM)

Estimación de componentes para el prototipo completo (**v1**). Los precios son aproximados en dólares estadounidenses (USD) para compra unitaria en distribuidores electrónicos habituales (AliExpress, Mouser, LCSC o tiendas locales).

| Categoría | Componente / Referencia | Cantidad | Función | Especificaciones Clave | Precio Unit. Est. (USD) |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **Cómputo** | ESP32-S3-DevKitC-1 (N16R8) | 1 | MCU principal y motor DSP | 16 MB Flash, 8 MB Octal PSRAM, USB-OTG nativo | $8.50 |
| **Audio** | Módulo Códec WM8960 | 1 | ADC/DAC I2S full-duplex y preamplificador | 94 dB SNR ADC, 98 dB SNR DAC, `MICBIAS`, I2C `0x1A` | $6.00 |
| **Conectores Audio** | Jack 3.5 mm TRS hembra (panel) | 2 | Entrada `MIC IN` (electret) y salida `PHONES` | Estéreo 3 contactos, montaje en chasis/PCB | $0.80 |
| **Conectores Audio** | Jack 6.35 mm TS hembra (panel) | 2 | Salida `LINE OUT` L/Mono y R | Mono 2 contactos (1/4"), montaje en chasis | $1.20 |
| **Controles** | Fader deslizante 45 mm (B10K) | 4 | Controles `PITCH`, `FORMANT`, `BALANCE`, `REVERB` | 10 kΩ lineal (curva B), recorrido 45 mm | $1.80 |
| **Controles** | Potenciómetro rotativo (B10K) | 3 | Controles `VOLUME`, `MIC SENS`, `AUTO PITCH` | 10 kΩ lineal (curva B), eje estriado o D-shaft | $0.90 |
| **Controles** | Encoder rotativo EC11 con pulsador | 1 | Selector `KEY` (12 semitonos) | 20–24 detents, 5 pines (CLK, DT, GND, SW×2) | $1.20 |
| **Controles** | Botón táctil (tact switch) + cap | 11 | Botones de efectos, escenas `1–4`, `MANUAL`, `BYPASS` | Normalmente abierto (NO), montaje panel/PCB | $0.35 |
| **Controles** | Switch deslizante/palanca SPDT | 1 | Selector `STEREO` / `MONO` | 2 posiciones ON-ON | $0.80 |
| **Indicadores** | LED 3 mm o 5 mm (varios colores) | 11 | Estado de efectos, escenas y modos | 20 mA máx., baja corriente (2–5 mA con 330 Ω) | $0.10 |
| **Indicadores** | LED 3 mm o 5 mm Rojo | 1 | Indicador `PEAK` (clipping y batería baja) | Alta eficiencia, conectado a `GPIO 2` | $0.10 |
| **Expansión I/O** | Multiplexor analógico CD74HC4067 | 1 | Lectura de faders, pots y batería | Módulo breakout o IC 16 canales, 2–6 V | $1.50 |
| **Expansión I/O** | Expansor I2C MCP23017 | 2 | Entradas botones (`0x20`) y salidas LEDs (`0x21`) | 16 GPIOs por chip, bus I2C hasta 1.7 MHz | $2.20 |
| **MIDI** | Conector DIN-5 hembra | 1 | Puerto `MIDI IN` | 5 pines 180°, montaje en panel | $1.00 |
| **MIDI** | Optoacoplador 6N138 | 1 | Aislamiento galvánico `MIDI IN` | Alta velocidad, compatible con 3.3 V | $0.80 |
| **MIDI** | Diodo rápido 1N4148 | 1 | Protección inversa en entrada MIDI | Switching diode 100 V / 200 mA | $0.05 |
| **Alimentación** | Diodo Schottky 1N5819 | 2 | ORing entre USB-C 5 V y batería portátil | 40 V / 1 A, baja caída directa (~0.3–0.4 V) | $0.15 |
| **Alimentación** | Portapilas 4× AA o módulo 18650 + Boost 5 V | 1 | Alimentación portátil en campo | Salida regulada 5 V (si es Li-Ion) o ~4.8–6 V (4× AA) | $4.00 |
| **Pasivos** | Kit resistencias (220 Ω, 330 Ω, 1 kΩ, 2.2 kΩ, 4.7 kΩ, 10 kΩ) | 1 | Limitación LEDs, `MICBIAS`, MIDI y divisores | 1/4 W o SMD 0805, tolerancia 1 % | $2.00 |
| **Pasivos** | Kit condensadores (100 nF, 4.7 µF, 10 µF, 47 µF) | 1 | Desacoplo de alimentación y acople de audio | Cerámicos X7R (100 nF) + electrolíticos/tántalo | $2.50 |
| **Prototipado / Chasis** | Placa perforada / cables / perillas / gabinete | 1 | Ensamblaje mecánico y cableado | Protoboard, dupont/JST, perillas de fader/pot | $12.00 |

---

## Resumen de Presupuesto Estimado

- **Electrónica pura (sin gabinete ni perillas)**: ~$41 – $48 USD.
- **Prototipo completo (con perillas, cables, protoboard y caja básica)**: **$45 – $80 USD** (dependiendo del proveedor y tipo de gabinete).
