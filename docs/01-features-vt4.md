# 01 — Especificación Funcional (Inspirada en Roland VT-4)

Este documento define el comportamiento funcional objetivo del transformador de voz DIY tomando como referencia la arquitectura de control y efectos del **Roland VT-4**.

---

## 1. Superficie de Controles Físicos

### Faders lineales (4 canales)
| Control | Rango funcional | Descripción |
| :--- | :--- | :--- |
| `PITCH` | ±1 octava (-12 a +12 semitonos) | Desplazamiento de tono en tiempo real (centro = 0 st). |
| `FORMANT` | -10 a +10 (escala relativa) | Modificación del timbre/tracto vocal independiente del pitch. |
| `BALANCE` | 0 % (Dry) a 100 % (Wet) | Mezcla entre la señal limpia (procesada por dinámica básica) y la señal con efectos. |
| `REVERB` | 0 % a 100 % | Nivel de envío/mezcla hacia el motor espacial (Reverb / Delay / Echo). |

### Potenciómetros rotativos (3 canales)
| Control | Función |
| :--- | :--- |
| `VOLUME` | Nivel de salida maestro (`PHONES` y `LINE OUT`). |
| `MIC SENS` | Ganancia de entrada del preamplificador del micrófono (PGA del WM8960). |
| `AUTO PITCH` | Intensidad de corrección/cuantización de tono hacia la escala seleccionada en `KEY` (0 = apagado, máximo = efecto hard-tune). |

### Selector de tonalidad (`KEY`)
- **Hardware**: Encoder rotativo `EC11` con pulsador integrado.
- **Comportamiento**: Selecciona la tónica entre los **12 semitonos (C, C#, D, D#, E, F, F#, G, G#, A, A#, B)**.
- **Escala menor relativa**: Al girar **+3 clics (semitonos) a la derecha** desde la tonalidad mayor deseada (o mediante indicación de modo menor equivalente), se ajusta la cuantización a la escala menor correspondiente.

### Indicadores y Botones (11 botones + 1 switch + LED PEAK)
- **LED `PEAK`** (Rojo):
  - Parpadeo/encendido al detectar saturación (*clipping*) en el ADC de entrada o en el bus DSP.
  - Patrón de parpadeo lento como alerta de **batería baja** cuando opera en modo portátil.
- **Botones de efecto principal (4)**: `ROBOT`, `MEGAPHONE`, `VOCODER`, `HARMONY`.
- **Botones de escena (4)**: `1`, `2`, `3`, `4`.
- **Botones de modo (2)**: `MANUAL` (lectura directa de controles físicos y modificador de funciones), `BYPASS` (omite la cadena de transformación vocal manteniendo Reverb/Delay).
- **Nota sobre conteo**: Los 10 botones frontales principales + el pulsador integrado del encoder `EC11` (`SW`) o botón dedicado de función suman los **11 pulsadores** gestionados en el expansor I2C `0x20` (junto con sus 11 LEDs en `0x21`).
- **Switch `STEREO` / `MONO`**: Conmutador físico de 2 posiciones para configurar la salida `LINE OUT` en modo estéreo real o suma monoaural.

---

## 2. Las 20 Variaciones de Efecto (`EFECTO` + Botón `1–4`)

Manteniendo presionado un botón de efecto (o seleccionando el efecto activo y pulsando `1–4`), se eligen 4 variaciones por categoría:

| Categoría | Variación `1` | Variación `2` | Variación `3` | Variación `4` |
| :--- | :--- | :--- | :--- | :--- |
| **ROBOT** | `Normal` (tono fijo robótico) | `Octave -1` (robot + suboctava) | `Octave +1` (robot + octava alta) | `Feedback` (robot con realimentación metálica) |
| **MEGAPHONE** | `Megaphone` (pasabanda + saturación) | `Radio` (filtro estrecho tipo AM/walkie) | `BBD Chorus` (modulación analógica) | `Strobo` (trémolo/chopper rítmico) |
| **VOCODER** | `Advanced` (alta inteligibilidad) | `VP` (estilo clásico Roland VP-330) | `Talk Box` (resonancia vocal pronunciada) | `Spell Toy` (carácter sintético lo-fi) |
| **HARMONY** | `+5` (quinta justa arriba) | `+3` (tercera arriba según `KEY`) | `+3 / -4` (armonía doble arriba/abajo) | `+3 / +5` (tríada superior) |
| **BYPASS (Espacial)** | `Reverb` (reverberación de sala) | `Echo` (eco simple) | `Tempo Delay` (retardo sincronizable) | `Dub Echo` (retardo con filtro y feedback) |

---

## 3. Funciones DSP Ocultas (4 niveles cada una)

Se acceden manteniendo presionado `MANUAL` y pulsando el botón de efecto correspondiente para ciclar entre los niveles `0` (apagado) a `3` (máximo):

| Combinación | Función | Propósito |
| :--- | :--- | :--- |
| `MANUAL` + `VOCODER` | **Noise Gate** | Atenúa el ruido ambiente cuando el nivel de entrada cae bajo el umbral. |
| `MANUAL` + `HARMONY` | **Low Cut Filter** | Filtro paso alto para eliminar retumbes graves, golpes de manejo y viento. |
| `MANUAL` + `MEGAPHONE` | **Enhancer** | Realce dinámico de presencia y claridad vocal en medios-agudos. |

---

## 4. Gestión de Escenas y Respaldo USB

- **8 Escenas totales**:
  - **Escenas 1–4**: Acceso directo pulsando los botones `1`, `2`, `3` o `4`.
  - **Escenas 5–8**: Acceso manteniendo `MANUAL` + botón `1–4`.
- **Guardado / Copia de escenas**:
  - Mantener presionado el botón de la escena destino hasta que el LED confirme el almacenamiento en memoria no volátil (NVS/LittleFS).
  - Permite copiar la configuración activa hacia cualquier ranura `1–8`.
- **Respaldo USB (`BACKUP` / `RESTORE`)**:
  - Al conectar el puerto USB nativo del ESP32-S3 en modo almacenamiento masivo (TinyUSB MSC), el sistema expone un archivo de configuración con las 8 escenas y ajustes globales para respaldo o restauración directa.

---

## 5. Parámetros de Sistema (Arranque con `ROBOT` presionado)

Al encender la unidad manteniendo presionado el botón `ROBOT`, se entra al menú de configuración de sistema para ajustar:

1. **MIDI Channel**: Canal de recepción MIDI (1–16 u Omni).
2. **Pitch & Formant Routing**: Determina si los faders afectan al motor interno, al MIDI o a ambos.
3. **Saver Time**: Tiempo de inactividad antes de activar el modo ahorro de energía / animación de LEDs.
4. **Mute Mode**: Comportamiento del silenciamiento al usar `BYPASS` o desconectar entrada.
5. **External Carrier**: Selección de fuente portadora externa para el Vocoder (vía MIDI / entrada auxiliar en futuras revisiones).
6. **Formant Depth**: Rango/sensibilidad del fader `FORMANT`.
7. **Monitor Mode**: Controla el monitoreo directo de la voz en `PHONES` / `LINE OUT`.
8. **Playback Level**: Nivel de retorno de audio externo/USB.
9. **MIDI In Mode**: Comportamiento de las notas MIDI entrantes (disparo de Vocoder, cuantización de Harmony o control de Robot).

---

## 6. Alcance v1 vs. v2

| Funcionalidad | Versión 1 (Actual) | Versión 2 (Expansión futura) |
| :--- | :---: | :---: |
| Entrada micrófono electret 3.5 mm TRS (`MICBIAS`) | Incluida | Incluida |
| Salidas `PHONES` 3.5 mm y `LINE OUT` 2× 6.35 mm TS | Incluida | Incluida |
| 20 variaciones de efecto + 3 funciones ocultas | Incluida | Incluida |
| 8 escenas persistentes + Backup/Restore USB MSC | Incluida | Incluida |
| MIDI IN DIN-5 optoaislado + USB MIDI | Incluida | Incluida |
| Preamplificador XLR balanceado con Phantom +48 V | No | Planeada |
| Interfaz USB Audio multicanal 6×6 (UAC2) | No | Planeada |
