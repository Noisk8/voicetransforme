# VT-WEB en Temps

## Opción rápida: ZIP estático (sin Git ni contenedor)
Sube **vt-web-temps-estatico.zip** a **New service → Drop files**. El ZIP tiene
`index.html` en la raíz. Confirma que Temps detecte **Static files**, nombra el
servicio y despliega. No hay comandos de build, variables ni dependencias.
Si tu versión no ofrece esa pestaña o no reconoce archivos estáticos, usa Docker.

## Opción reproducible: repositorio con Dockerfile
Descomprime **vt-web-temps-codigo.zip** en un repositorio de tu propiedad. El
`Dockerfile` debe quedar en su raíz. Conéctalo en Temps y despliega con Dockerfile.
El contenedor usa el `PORT` de Temps y declara 8080. Si debes fijar el puerto
interno en el panel, usa 8080. No agregues variables obligatorias ni comandos de build.
El WASM ya está compilado. El contenedor sirve solamente `dist/`.

Para probar sin contenedor: `PORT=8080 python3 serve.py` y abre
http://localhost:8080. Para construir y probar con Docker:
```sh
docker build -t vt-web .
docker run --rm -p 127.0.0.1:8080:8080 vt-web
```

## Verificación después de publicar
1. Abre la URL **HTTPS** en una pestaña directa, no dentro de un iframe.
2. Pulsa **Probar voz demo**. Prueba VOCODER y BYPASS.
3. Con audífonos, pulsa **Activar micrófono**, concede permiso y enciende monitoreo.
4. Si falla la demo, comprueba en Red que `app.js`, `voice-worklet.js`,
   `voice.wasm` y `demo.wav` respondan con HTTP 200. Si falta un archivo o el
   proxy entrega HTML en su lugar, corrige cuál carpeta estás sirviendo.
5. Si necesitas MIME explícito para WASM, usa el Dockerfile: entrega
   `application/wasm` y `text/javascript` para el worklet.

Documentación: https://temps.sh/docs/deploy-from-local-files y
https://temps.sh/docs/docker-containers.
