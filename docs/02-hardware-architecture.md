# 02 — Arquitectura de Hardware

Este documento describe el diseño electrónico por bloques para el transformador de voz DIY, priorizando **bajo ruido en la etapa analógica**, **latencia mínima** y **cero conflictos de pines**.

---

## 1. Justificación del Microcontrolador: ESP32-S3-DevKitC-1 (N16R8)

Se selecciona la variante **N16R8** por las siguientes capacidades críticas para audio en tiempo real:
- **CPU Dual-Core Xtensa LX7 @ 240 MHz**: Permite aislar la captura/síntesis DSP en el Core 1 y el escaneo de controles/MIDI/USB en el Core 0.
- **Instrucciones vectoriales SIMD (`esp-dsp`)**: Aceleración por hardware para filtros biquad, FFT, autocorrelación y operaciones en punto flotante (`float32`).
- **16 MB Flash + 8 MB Octal PSRAM**: Espacio amplio para buffers de líneas de retardo (Reverb, Echo, Dub Echo) y almacenamiento de escenas en NVS/LittleFS.
- **USB OTG nativo (`GPIO 19/20`)**: Soporta TinyUSB para USB MIDI y USB MSC (`BACKUP`/`RESTORE`) sin hardware adicional.

---

## 2. Etapa de Audio Full-Duplex (WM8960)

El códec **WM8960** opera como interfaz I2S full-duplex controlada por I2C (dirección `0x1A`):
- **Rendimiento**: ADC con **94 dB SNR** y DAC con **98 dB SNR**, operando a 32 kHz o 48 kHz (16/24 bits) con reloj maestro (`MCLK`) generado por el ESP32-S3.

### Entrada de Micrófono Electret (Jack 3.5 mm TRS)
Para alimentar cápsulas electret estándar (*plug-in power*) de forma limpia desde el pin `MICBIAS` del WM8960:
1. **Desacoplo de `MICBIAS`**: Condensador electrolítico/cerámico de **10 µF** desde `MICBIAS` hacia `AGND` para filtrar ruido de fuente.
2. **Polarización**: Resistencia de **2.2 kΩ** entre `MICBIAS` y el nodo de señal del jack 3.5 mm TRS (Tip/Ring según cableado de micrófono mono/estéreo electret).
3. **Filtro RF opcional**: Resistencia serie de **1 kΩ** (y opcionalmente un condensador de pocos pF a masa) para rechazar interferencias de RF del Wi-Fi/BLE o móviles.
4. **Acople AC**: Condensador de **4.7 µF** (no polarizado o polarizado con el positivo hacia el lado de mayor potencial DC) en serie hacia `LINPUT1` del WM8960, bloqueando la componente DC de `MICBIAS`.

### Salidas de Audio
- **`PHONES` (3.5 mm TRS)**: Amplificador de auriculares integrado en el WM8960.
- **`LINE OUT` (2× 6.35 mm TS — L/Mono y R)**: Salida de línea estéreo controlada por el switch físico `STEREO`/`MONO` (en `MONO`, el firmware suma L+R en ambos canales o envía la mezcla por `L`).

---

## 3. Superficie de Control

### Entradas Analógicas (Multiplexor `CD74HC4067`)
- **Configuración**: Pin `EN` conectado fijamente a `GND` (siempre habilitado). Dirección seleccionada mediante `S0–S3` (`GPIO 10–13`). Salida `SIG` conectada a `GPIO 1` (`ADC1_CH0`) con un condensador de **100 nF** a `GND` para suavizar ruido de conmutación.
- **Asignación de canales**:
  - `C0–C3`: 4 faders lineales de **10 kΩ curva B** (`PITCH`, `FORMANT`, `BALANCE`, `REVERB`).
  - `C4–C6`: 3 potenciómetros lineales de **10 kΩ curva B** (`VOLUME`, `MIC SENS`, `AUTO PITCH`).
  - `C7`: Divisor resistivo opcional para **monitor de voltaje de batería** (alerta en LED `PEAK`).
  - `C8–C15`: Reservados para expansión (v2).

### Entradas y Salidas Digitales (2× `MCP23017` en bus I2C)
- **MCP23017 #1 (`0x20`) — Entradas**:
  - 11 botones táctiles con **resistencias pull-up internas activadas** (lógica activa en bajo al cerrar a `GND`).
  - Switch físico `STEREO`/`MONO`.
  - Salida `INTA` conectada opcionalmente a `GPIO 21` para lectura por interrupción sin polling constante.
- **MCP23017 #2 (`0x21`) — Salidas**:
  - Control de los **11 LEDs** indicadores de efectos, escenas y modos, cada uno con su resistencia limitadora de **330 Ω** en serie.

### Selector `KEY`
- **Encoder rotativo `EC11`** conectado directamente a `GPIO 16` (`CLK`), `GPIO 17` (`DT`) y `GPIO 18` (`SW`) para respuesta instantánea por interrupciones.

---

## 4. Interfaz MIDI IN Optoaislada

Circuito estándar conforme a la especificación MIDI para 3.3 V usando un optoacoplador **6N138**:
- **Conector DIN-5 hembra**:
  - Pin 4 → Resistencia de **220 Ω** → Ánodo del LED interno del `6N138` (pin 2).
  - Pin 5 → Cátodo del LED interno del `6N138` (pin 3).
  - **Diodo de protección `1N4148`** en antiparalelo entre los pines 2 y 3 del `6N138` (cátodo al pin 2, ánodo al pin 3) para proteger contra polaridad inversa.
  - **Pin 2 del DIN-5 sin conectar a `GND`** en el receptor: evita bucles de masa (*ground loops*) y zumbidos de audio entre equipos.
- **Lado receptor (3.3 V ESP32-S3)**:
  - Pin 8 (`VCC`) → `3.3 V` (con condensador de desacoplo de 100 nF a `GND`).
  - Pin 5 (`GND`) → `GND`.
  - Pin 6 (`VO`) → `GPIO 14` (`UART1_RX`, configurado a **31.250 bps, 8N1**) + resistencia **pull-up de 1 kΩ** a `3.3 V`.
  - Pin 7 (`VB`) → Resistencia de **4.7 kΩ** a `GND` para acelerar el tiempo de apagado del fototransistor.

---

## 5. Alimentación Dual y Buenas Prácticas de Masa

- **Fuentes**:
  1. Puerto **USB-C (5 V)** del DevKit o conector externo.
  2. Paquete portátil (**4× AA** o **Li-Ion 18650** con módulo elevador/regulador a 5 V).
- **Aislamiento ORing**: Diodos Schottky **`1N5819`** (baja caída de tensión) en ambas ramas hacia el riel principal de `5 V` para evitar retorno de corriente hacia la batería o el puerto USB.
- **Reglas de desacoplo y masa estrella (`AGND`)**:
  - Separar físicamente el retorno de masa analógica del WM8960 y los jacks de audio (**`AGND`**) de la masa digital de los LEDs y el ESP32-S3 (**`DGND`**), uniéndolos en un **único punto estrella** cerca de la fuente de alimentación.
  - Colocar condensadores de **100 nF** cerámicos lo más cerca posible de los pines `VCC`/`VDD` de cada integrado (`WM8960`, `CD74HC4067`, `MCP23017`, `6N138`) acompañados de un electrolítico de **10–47 µF** por módulo.

> [!WARNING]
> **Advertencia sobre Pull-ups I2C en el módulo WM8960:**
> Muchas placas breakout comerciales del WM8960 ya incluyen resistencias pull-up (usualmente de 4.7 kΩ o 10 kΩ) en las líneas `SDA` y `SCL`. **Verifica con un multímetro o inspecciona el esquemático de tu módulo antes de añadir resistencias pull-up externas de 4.7 kΩ**, ya que duplicar pull-ups en paralelo reduce la resistencia equivalente y puede deformar los flancos I2C o sobrecargar los drivers.
