# Voice Transformer · VT-Web

Proyecto independiente inspirado en el Roland VT-4. No contiene firmware, logotipos
ni muestras del fabricante. El diseño reproduce la distribución de la máquina y el
DSP es una implementación propia: no garantiza igualdad sonora con el original.

## Probar en Linux
Ejecuta `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` desde esta carpeta.
Abre http://localhost:8000 en Chrome/Chromium de escritorio. No abras con file://.
Conecta audífonos, pulsa Activar micrófono y selecciona tu entrada. La salida empieza
silenciada: activa Monitoreo para escuchar. Sube MIC SENS hasta que PEAK se prenda
solo ocasionalmente. En su defecto, Probar voz demo usa una frase sintetizada con
Flite; no solicita micrófono. Esta app no graba ni envía audio a un servidor.

## Operación
- Pitch ±12 semitonos, control de envolvente de formantes, Auto Pitch monofónico y KEY.
- Robot, Megaphone, Vocoder de 12 bandas y Harmony; cada grupo tiene cuatro variantes.
  Distorsión, filtro radio, chorus y strobe. Reverb, eco, delay a tempo y eco dub.
- Cambia las variaciones en Ajustes. También puedes usar Alt y pulsar una memoria
  para cambiar la variación del efecto seleccionado. El gesto de dos controles puede
  depender del dispositivo; los selectores funcionan sin ese gesto.
- Ocho memorias locales: banco 1–4 y 5–8. Pulsa Guardar en memoria y una posición;
  pulsa esa posición de nuevo para recuperar la escena. Los ajustes de sensibilidad
  y volumen de escucha quedan fuera de la recuperación de escenas.
- Conectar MIDI permite usar notas de un teclado con los efectos: selecciona la SMK‑37 Pro.
  El motor recibe hasta cuatro notas; no se ha probado con hardware conectado.

## Código y verificación
- Sin dependencias para ejecutar la app. AudioWorklet mantiene el DSP fuera del hilo
  de interfaz. getUserMedia toma una entrada mono y la salida va a la salida predeterminada.
- El binario está incluido. Para reconstruirlo: Clang con destino wasm32 y wasm-ld
  en PATH, después `sh build.sh`. En Fedora suelen instalarse como clang y lld.
- `node --test test.mjs` ejecuta pruebas sobre el binario: detección de altura,
  efectos y bypass, entrada silenciosa y nivel de salida.
- El motor de tono usa dos cabezales con fundido; la envolvente se aproxima mediante
  banco de filtros. No es el DSP de Roland ni es idéntico bit a bit.
- No emula la interfaz USB física, alimentación phantom, AIRA Link, dispositivo
  virtual del sistema, loopback de driver ni salidas físicas estéreo por separado.
  El navegador usa las entradas y salida que le entrega el sistema operativo.
- Falta comparación A/B con el hardware, pruebas de latencia real con interfaz/USB
  y validación de todos los gestos y combinaciones del original.
- Referencia: https://static.roland.com/assets/media/pdf/VT-4_eng04_W.pdf

Para desplegar en Temps, consulta TEMPS.md.
