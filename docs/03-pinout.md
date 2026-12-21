# 03 — Mapeo de Pines (Pinout) — ESP32-S3-DevKitC-1 (N16R8)

Esta asignación está diseñada para evitar conflictos con la memoria Flash/PSRAM Octal, los pines de *strapping* de arranque y las interfaces USB/UART.

---

## Tabla Maestra de Pines

| GPIO | Señal / Función | Dirección | Periférico Destino | Notas Técnicas |
| :--- | :--- | :--- | :--- | :--- |
| `GPIO 1` | `MUX_SIG` | Entrada (`ADC1_CH0`) | `CD74HC4067` pin `SIG` | Añadir condensador de **100 nF** a `GND` para filtrado RC. |
| `GPIO 2` | `LED_PEAK` | Salida | LED `PEAK` (rojo) | Conectar con resistencia serie de **330 Ω**. |
| `GPIO 4` | `I2S_MCLK` | Salida | `WM8960` `MCLK` | Reloj maestro I2S (256×Fs o 384×Fs). |
| `GPIO 5` | `I2S_BCLK` | Salida | `WM8960` `BCLK` | Reloj de bits I2S. |
| `GPIO 6` | `I2S_LRCLK` / `WS` | Salida | `WM8960` `LRCLK` | Reloj de palabra (Left/Right). |
| `GPIO 7` | `I2S_DOUT` | Salida | `WM8960` `DACDAT` | Datos de audio procesado hacia el DAC. |
| `GPIO 8` | `I2C_SDA` | Bidireccional | `WM8960` (`0x1A`), `MCP23017` (`0x20`, `0x21`) | Revisar si el módulo WM8960 ya tiene pull-up antes de agregar 4.7 kΩ. |
| `GPIO 9` | `I2C_SCL` | Salida / Clock | `WM8960` (`0x1A`), `MCP23017` (`0x20`, `0x21`) | Bus I2C compartido a 400 kHz (Fast Mode). |
| `GPIO 10` | `MUX_S0` | Salida | `CD74HC4067` `S0` | Bit 0 de dirección del multiplexor. |
| `GPIO 11` | `MUX_S1` | Salida | `CD74HC4067` `S1` | Bit 1 de dirección del multiplexor. |
| `GPIO 12` | `MUX_S2` | Salida | `CD74HC4067` `S2` | Bit 2 de dirección del multiplexor. |
| `GPIO 13` | `MUX_S3` | Salida | `CD74HC4067` `S3` | Bit 3 de dirección del multiplexor. |
| `GPIO 14` | `UART1_RX` (`MIDI_RX`) | Entrada | `6N138` pin 6 (`VO`) | UART1 configurado a **31.250 bps, 8N1**. |
| `GPIO 15` | `I2S_DIN` | Entrada | `WM8960` `ADCDAT` | Datos de audio crudo desde el ADC del micrófono. |
| `GPIO 16` | `ENC_CLK` | Entrada | Encoder `EC11` (`A`/`CLK`) | Lectura por interrupción (pull-up interno o externo 10 kΩ). |
| `GPIO 17` | `ENC_DT` | Entrada | Encoder `EC11` (`B`/`DT`) | Canal B de cuadratura. |
| `GPIO 18` | `ENC_SW` | Entrada | Encoder `EC11` (`SW`) | Pulsador integrado del encoder `KEY`. |
| `GPIO 19` | `USB_D-` | Bidireccional | Conector USB nativo | Reservado para **TinyUSB** (USB MIDI / USB MSC). |
| `GPIO 20` | `USB_D+` | Bidireccional | Conector USB nativo | Reservado para **TinyUSB** (USB MIDI / USB MSC). |
| `GPIO 21` | `MCP_INTA` | Entrada (opcional) | `MCP23017` #1 (`0x20`) `INTA` | Interrupción ante cambio de estado en botones o switch. |
| `GPIO 43` | `UART0_TX` | Salida | Consola / Flasheo | Libre para logs de depuración serie. |
| `GPIO 44` | `UART0_RX` | Entrada | Consola / Flasheo | Libre para consola serie. |

---

## Pines Prohibidos y Reservados

> [!CAUTION]
> **No conectar periféricos a los siguientes pines en el ESP32-S3-DevKitC-1 (N16R8):**
> - **`GPIO 26 – GPIO 37`**: Reservados internamente para la comunicación SPI/OPI con la **Flash de 16 MB** y la **Octal PSRAM de 8 MB**. Usarlos provocará fallos de arranque, corrupción de memoria o reinicios (*Guru Meditation Error*).
> - **`GPIO 0, GPIO 3, GPIO 45, GPIO 46`** (*Strapping Pins*): Evitar su uso para no alterar el modo de arranque (*boot mode*), el voltaje de la Flash (`VDD_SPI`) o la configuración JTAG durante el encendido.

---

## Direcciones I2C del Sistema

| Dispositivo | Dirección I2C (7-bit) | Función |
| :--- | :---: | :--- |
| **WM8960** | `0x1A` | Códec de audio I2S (ADC, DAC, PGA, `MICBIAS`, `PHONES`, `LINE OUT`) |
| **MCP23017 #1** | `0x20` (`A2=0, A1=0, A0=0`) | Lectura de 11 botones + switch `STEREO`/`MONO` |
| **MCP23017 #2** | `0x21` (`A2=0, A1=0, A0=1`) | Control de los 11 LEDs indicadores |
