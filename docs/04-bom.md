# 04 — Lista de Materiales (BOM)

Estimación de componentes para el prototipo completo (**v1**). Los precios son aproximados en dólares estadounidenses (USD) para compra unitaria en distribuidores electrónicos habituales (AliExpress, Mouser, LCSC o tiendas locales).

| Categoría | Componente / Referencia | Cantidad | Función | Especificaciones Clave | Precio Unit. Est. (USD) | Referencia / Datasheet |
| :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **Cómputo** | ESP32-S3-DevKitC-1 (N16R8) | 1 | MCU principal y motor DSP | 16 MB Flash, 8 MB Octal PSRAM, USB-OTG nativo | $8.50 | [Guía Oficial Espressif](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/user_guide-esp32-s3-devkitc-1.html) |
| **Audio** | Módulo Códec WM8960 | 1 | ADC/DAC I2S full-duplex y preamplificador | 94 dB SNR ADC, 98 dB SNR DAC, `MICBIAS`, I2C `0x1A` | $6.00 | [Datasheet WM8960 (PDF)](https://www.waveshare.com/wiki/File:WM8960_v4.2.pdf) |
| **Conectores Audio** | Jack 3.5 mm TRS hembra (panel) | 2 | Entrada `MIC IN` (electret) y salida `PHONES` | Estéreo 3 contactos, montaje en chasis/PCB | $0.80 | Estándar PJ-320A / TRS 3.5 mm |
| **Conectores Audio** | Jack 6.35 mm TS hembra (panel) | 2 | Salida `LINE OUT` L/Mono y R | Mono 2 contactos (1/4"), montaje en chasis | $1.20 | Estándar 6.35 mm TS mono |
| **Controles** | Fader deslizante 45 mm (B10K) | 4 | Controles `PITCH`, `FORMANT`, `BALANCE`, `REVERB` | 10 kΩ lineal (curva B), recorrido 45 mm | $1.80 | Serie PTA / B10K 45 mm |
| **Controles** | Potenciómetro rotativo (B10K) | 3 | Controles `VOLUME`, `MIC SENS`, `AUTO PITCH` | 10 kΩ lineal (curva B), eje estriado o D-shaft | $0.90 | Estándar WH148 B10K |
| **Controles** | Encoder rotativo EC11 con pulsador | 1 | Selector `KEY` (12 semitonos) | 20–24 detents, 5 pines (CLK, DT, GND, SW×2) | $1.20 | [Serie Alps EC11 (Mouser)](https://www.mouser.com/c/electromechanical/encoders/?m=Alps%20Alpine&series=EC11) |
| **Controles** | Botón táctil (tact switch) + cap | 11 | Botones de efectos, escenas `1–4`, `MANUAL`, `BYPASS` | Normalmente abierto (NO), montaje panel/PCB | $0.35 | Estándar 6×6 mm / 12×12 mm |
| **Controles** | Switch deslizante/palanca SPDT | 1 | Selector `STEREO` / `MONO` | 2 posiciones ON-ON | $0.80 | Estándar MTS-102 / SPDT |
| **Indicadores** | LED 3 mm o 5 mm (varios colores) | 11 | Estado de efectos, escenas y modos | 20 mA máx., baja corriente (2–5 mA con 330 Ω) | $0.10 | Estándar difuso 3/5 mm |
| **Indicadores** | LED 3 mm o 5 mm Rojo | 1 | Indicador `PEAK` (clipping y batería baja) | Alta eficiencia, conectado a `GPIO 2` | $0.10 | Estándar difuso rojo |
| **Expansión I/O** | Multiplexor analógico CD74HC4067 | 1 | Lectura de faders, pots y batería | Módulo breakout o IC 16 canales, 2–6 V | $1.50 | [Datasheet TI CD74HC4067](https://www.ti.com/lit/ds/symlink/cd74hc4067.pdf) |
| **Expansión I/O** | Expansor I2C MCP23017 | 2 | Entradas botones (`0x20`) y salidas LEDs (`0x21`) | 16 GPIOs por chip, bus I2C hasta 1.7 MHz | $2.20 | [Datasheet Microchip MCP23017](https://ww1.microchip.com/downloads/a5/Documents/20001952C.pdf) |
| **MIDI** | Conector DIN-5 hembra | 1 | Puerto `MIDI IN` | 5 pines 180°, montaje en panel | $1.00 | Estándar DIN 41524 (5 pines 180°) |
| **MIDI** | Optoacoplador 6N138 | 1 | Aislamiento galvánico `MIDI IN` | Alta velocidad, compatible con 3.3 V | $0.80 | [Datasheet Vishay 6N138](https://www.vishay.com/docs/83605/6n138.pdf) |
| **MIDI** | Diodo rápido 1N4148 | 1 | Protección inversa en entrada MIDI | Switching diode 100 V / 200 mA | $0.05 | [Ficha Vishay 1N4148](https://www.vishay.com/ppg?85133) |
| **Alimentación** | Diodo Schottky 1N5819 | 2 | ORing entre USB-C 5 V y batería portátil | 40 V / 1 A, baja caída directa (~0.3–0.4 V) | $0.15 | [Ficha Vishay 1N5819](https://www.vishay.com/ppg?88525) |
| **Alimentación** | Portapilas 4× AA o módulo 18650 + Boost 5 V | 1 | Alimentación portátil en campo | Salida regulada 5 V (si es Li-Ion) o ~4.8–6 V (4× AA) | $4.00 | Genérico 4×AA / TP4056 + Boost 5V |
| **Pasivos** | Kit resistencias (220 Ω, 330 Ω, 1 kΩ, 2.2 kΩ, 4.7 kΩ, 10 kΩ) | 1 | Limitación LEDs, `MICBIAS`, MIDI y divisores | 1/4 W o SMD 0805, tolerancia 1 % | $2.00 | Estándar película metálica 1/4 W |
| **Pasivos** | Kit condensadores (100 nF, 4.7 µF, 10 µF, 47 µF) | 1 | Desacoplo de alimentación y acople de audio | Cerámicos X7R (100 nF) + electrolíticos/tántalo | $2.50 | Estándar cerámico / electrolítico |
| **Prototipado / Chasis** | Placa perforada / cables / perillas / gabinete | 1 | Ensamblaje mecánico y cableado | Protoboard, dupont/JST, perillas de fader/pot | $12.00 | Protoboard 830 pts + cable apantallado |

---

## Resumen de Presupuesto Estimado

- **Electrónica pura (sin gabinete ni perillas)**: ~$41 – $48 USD.
- **Prototipo completo (con perillas, cables, protoboard y caja básica)**: **$45 – $80 USD** (dependiendo del proveedor y tipo de gabinete).

---

## Lista Exacta para Ir a la Tienda de Electrónica (Valores Individuales)

Si vas a comprar en tienda física (en lugar de pedir kits en línea), pide exactamente estas referencias y cantidades (se sugiere pedir 2–3 pasivos extra por valor):

### 1. Módulos e Integrados
- **1×** `ESP32-S3-DevKitC-1 N16R8` *(verificar en la etiqueta que sea **N16R8**: 16 MB Flash / 8 MB PSRAM)*.
- **1×** Módulo códec de audio `WM8960` *(I2S + I2C)*.
- **1×** Módulo multiplexor `CD74HC4067` (16 canales analógicos).
- **2×** `MCP23017` en formato **DIP-28** (o módulos I2C) + **2×** bases/zócalos DIP-28.
- **1×** Optoacoplador `6N138` (DIP-8) + **1×** base DIP-8.

### 2. Controles y Conectores
- **4×** Faders deslizantes `B10K` (10 kΩ lineal, 45 mm) + **4×** capuchones.
- **3×** Potenciómetros rotativos `B10K` (10 kΩ lineal) + **3×** perillas.
- **1×** Encoder rotativo `EC11` con pulsador (5 pines) + **1×** perilla.
- **11×** Pulsadores táctiles (*tact switch* 4 pines) + capuchones.
- **1×** Switch `SPDT` 2 posiciones ON-ON (`STEREO/MONO`).
- **2×** Jacks hembra `3.5 mm TRS` estéreo de panel (`MIC IN` y `PHONES`).
- **2×** Jacks hembra `6.35 mm TS` mono de panel (`LINE OUT L/MONO` y `R`).
- **1×** Conector `DIN-5` hembra 180° de panel (`MIDI IN`).
- **1×** Micrófono electret `3.5 mm TRS` (compatible *plug-in power*; **no** TRRS de celular sin adaptador).

### 3. Diodos y LEDs
- **1×** Diodo `1N4148` (protección MIDI).
- **2×** Diodos Schottky `1N5819` (ORing USB / batería).
- **11×** LEDs 3 mm o 5 mm (efectos, escenas y modos).
- **1×** LED **Rojo** 3 mm o 5 mm (`PEAK`).

### 4. Resistencias (1/4 W — pedir valores exactos)
- **4×** `220 Ω` (MIDI IN pin 4 + repuesto).
- **15×** `330 Ω` (11 LEDs + 1 LED `PEAK` + repuesto).
- **4×** `1 kΩ` (pull-up `6N138` pin 6 a 3.3 V + filtro RF entrada mic).
- **3×** `2.2 kΩ` (polarización `MICBIAS` del micrófono electret).
- **5×** `4.7 kΩ` (`6N138` pin 7 a GND + pull-ups I2C opcionales si el WM8960 no los trae).
- **5×** `10 kΩ` (divisor opcional de batería en `C7` / pull-ups encoder).

### 5. Condensadores
- **10×** `100 nF` (`104`) cerámicos (desacoplo de chips + filtro `SIG` en `GPIO 1`).
- **3×** `4.7 µF` (≥ 10 V, acople AC micrófono a `LINPUT1`).
- **5×** `10 µF` (≥ 16 V, desacoplo `MICBIAS` y alimentación).
- **3×** `47 µF` (≥ 16 V, filtro principal de 5 V / 3.3 V).

### 6. Alimentación y Prototipado
- **1×** Portapilas `4× AA` (o módulo `18650 + Boost 5 V`) + switch `POWER`.
- **2×** Protoboards de 830 puntos *(el ESP32-S3 DevKitC-1 es ancho y requiere espacio a ambos lados)*.
- Cables Dupont (`M-M`, `M-H`, `H-H`), **1–2 m de cable apantallado de audio** para los jacks y baquelita perforada para el montaje definitivo.

