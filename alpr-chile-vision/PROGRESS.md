# Progreso

## 2026-11-14 — Inspección inicial

Inspección realizada sin instalar software, cambiar configuraciones, escanear dispositivos de la LAN ni ejecutar pruebas contra la cámara.

### Sistema comprobado

- Windows 10 Pro de 64 bits, versión `10.0.19045`, compilación `19045`.
- CPU AMD Ryzen 9 5950X: 16 núcleos y 32 procesadores lógicos.
- Memoria física aproximada: 32 GiB.
- GPU AMD Radeon RX 5500 XT, con aproximadamente 4 GiB reportados.
- Virtualización de firmware activa y un hipervisor presente.
- PowerShell `7.6.9`.

### Herramientas comprobadas

- Docker Desktop `4.55.0`: instalado, iniciado y respondiendo.
- Docker Engine `29.1.3`, Linux/amd64 sobre WSL2.
- Docker Compose `v2.40.3-desktop.1`.
- WSL `3.0.5.0`, kernel `6.18.58.1-1`, versión predeterminada WSL2.
- Distribución `docker-desktop` activa.
- Git `2.52.0.windows.1`.

### Herramientas ausentes o no utilizables desde PATH

- Python: el comando encontrado es el alias de Microsoft Store; no hay una instalación funcional comprobada.
- Lanzador `py`: no encontrado.
- VLC: no encontrado en PATH ni en las rutas habituales de instalación.
- FFmpeg y ffprobe: no encontrados.
- go2rtc: no encontrado.
- NVIDIA CLI: no encontrada, coherente con la GPU AMD detectada.

### Red

- La interfaz física activa usa la red local `192.168.1.x`, con enlace de 1 Gbps.
- El perfil de la conexión está configurado como `Public`.
- Windows Firewall está habilitado para perfiles Domain, Private y Public.
- No se cambió el perfil ni se añadieron reglas.

El perfil Público puede impedir o dificultar descubrimiento y conexiones entrantes desde dispositivos locales. Esto no demuestra ningún problema con la cámara y no debe cambiarse hasta confirmar el alcance de la prueba.

### Docker existente

El motor reportó 44 contenedores, 22 de ellos en ejecución, y 278 imágenes. Son cargas preexistentes y no fueron modificadas. Las futuras pruebas deberán evitar colisiones de puertos, redes, volúmenes y nombres.

### Conclusión inicial

El equipo tiene recursos suficientes y una base Docker/WSL2 funcional para una prueba aislada. No hace falta instalar Docker ni WSL2. Faltan datos de la cámara y la investigación específica de compatibilidad antes de ejecutar go2rtc.

### Estado de la cámara

Información proporcionada por el usuario:

- Modelo: Xiaomi Outdoor Camera CW300.
- Firmware: `5.3.2_0018`.
- Región de Xiaomi Home: Chile.
- Sin tarjeta microSD instalada.
- Sin suscripción de almacenamiento en nube.
- IP local identificada mediante el mapa del router: `192.168.1.85`.
- El computador de laboratorio usa `192.168.1.134`; ambos están en la subred `192.168.1.0/24`.
- El router muestra `Puertos abiertos: no` para la cámara. Esto indica que no hay publicación configurada desde el router; no constituye un inventario de los servicios locales de la cámara.

La documentación oficial de Xiaomi consultada el 2026-11-14 indica que la CW300 no soporta NAS y no soporta conexión con NVR. La ficha oficial enumera microSD y nube como almacenamiento. No se encontró en esa documentación una opción oficial RTSP u ONVIF para la CW300. Esto reduce la probabilidad de una integración local directa, pero la compatibilidad concreta de este firmware con go2rtc aún no ha sido probada.

La ausencia de microSD y de suscripción de nube no bloquea la visualización en vivo en Xiaomi Home ni, por sí sola, una eventual prueba de transmisión local. Sí significa que no se puede usar reproducción histórica como fuente y que la ruta NAS no es aplicable.

## 2026-11-14 — Comprobación local acotada

Con autorización del usuario se comprobó únicamente la cámara `192.168.1.85`:

- Respondió 3 de 3 solicitudes ICMP, con latencias observadas de 3 a 33 ms.
- La ruta es directa por la interfaz física `Ethernet 2`; no atraviesa un gateway.
- No aceptaron conexión TCP los puertos habituales probados: `80`, `443`, `554`, `1935`, `5000`, `8000`, `8080`, `8081`, `8443`, `8554`, `8899`, `9000`, `34567` y `37777`.
- No se intentó autenticación, explotación, captura de tráfico ni exploración de otros equipos.

El resultado es coherente con la documentación oficial: no hay un servicio RTSP, HTTP u ONVIF evidente expuesto localmente. `closed/filtered` significa que la prueba no recibió una conexión TCP aceptada; no permite distinguir de manera absoluta entre puerto cerrado y filtrado.

## Investigación de go2rtc

- go2rtc incorporó una fuente Xiaomi en la versión `1.9.13` y mejoró significativamente el soporte en `1.9.14` y `1.9.15`.
- La integración usa protocolos propietarios Xiaomi (`miss/mess`, `cs2` o `tutk`, según el modelo), no requiere que la cámara exponga RTSP.
- La documentación del proyecto indica que la conexión de video es local, pero necesita acceso a Internet en cada conexión para obtener claves de cifrado.
- El propio proyecto advierte que no todas las cámaras son compatibles.
- Existe evidencia comunitaria específica de una CW300 funcionando mediante go2rtc, pero no se encontró confirmación concluyente para el firmware `5.3.2_0018` y región Chile.

Conclusión: una prueba controlada con go2rtc moderno está técnicamente justificada, pero sigue siendo experimental y requiere autorización para manejar el inicio de sesión Xiaomi y el token resultante de forma local y no versionada.

## 2026-11-14 — Primer laboratorio go2rtc

- Se descargó la imagen oficial `alexxit/go2rtc:latest`, correspondiente a go2rtc `1.9.15` (`7c05066`).
- Se creó el contenedor aislado `alpr-cw300-go2rtc` sin reinicio automático.
- La interfaz y servicios se publicaron solo en `127.0.0.1`: API `1984`, RTSP `8554` y WebRTC `8555` TCP/UDP.
- El directorio local `lab/go2rtc` contiene el estado de prueba y está excluido de Git.
- El usuario autenticó personalmente una cuenta Xiaomi; el token quedó guardado localmente y no se mostró ni documentó.
- go2rtc reconoció la cuenta, pero devolvió `no sources` en todas las regiones disponibles: United States, Europe, Singapore, China, India y Russia.
- No se creó ningún stream y no se obtuvo video.

Interpretación provisional: si la cuenta usada es secundaria y la cámara fue compartida con ella, el resultado coincide con una limitación conocida de enumeración de cámaras compartidas. La siguiente prueba razonable es autenticar temporalmente la cuenta propietaria o conseguir de forma legítima los metadatos `did` y `model` para una declaración manual. No se deben extraer tokens o credenciales con herramientas no confiables.

### Segunda cuenta y modelo técnico

- Se confirmó que la primera cuenta probada era secundaria.
- El usuario autenticó después la cuenta propietaria; go2rtc conservó ambas cuentas y fue necesario seleccionar explícitamente la segunda.
- Con la cuenta propietaria seleccionada, `Singapore`, `United States`, `Europe` y `Russia` devolvieron igualmente `no sources`.
- El nombre DHCP observado y fuentes técnicas coinciden en el modelo `mxiang.camera.moc006`, variante global de la Xiaomi Outdoor Camera CW300.
- Existe evidencia comunitaria de `mxiang.camera.moc006` funcionando con go2rtc, usando una declaración manual con IP, `did`, modelo y región.

Conclusión actual: el fallo está en la enumeración automática de la cámara, no en la autenticación. Falta obtener legítimamente el `did` de la cámara para una prueba manual. Aún no se ha demostrado que el video funcione en este equipo.

## 2026-11-15 — Intento seguro de recuperación local del DID

- Se auditó el script público `find-xiaomi-camera.sh` del proyecto `homebridge-xiaomi-go2rtc`.
- El script original no roba credenciales, pero imprime ID de cuenta y DID, selecciona la primera cuenta automáticamente y usa un modelo genérico; por ello no se ejecutó sin cambios.
- Se realizó una consulta equivalente y restringida exclusivamente a `192.168.1.85`, enviando el saludo miIO de 32 bytes por UDP `54321`.
- La cámara no respondió dentro de 5 segundos.
- El proceso se detuvo inmediatamente: no leyó cuentas, no creó streams, no consultó regiones y no imprimió identificadores.

Interpretación: el firmware `5.3.2_0018` puede no exponer el descubrimiento miIO local, o la respuesta UDP puede estar bloqueada por la implementación/red. El resultado no descarta el protocolo de video Xiaomi MISS/CS2.

### Descubrimiento miIO por broadcast

- Con autorización explícita se envió un único saludo miIO a `192.168.1.255:54321/UDP`.
- Se escuchó durante 5 segundos y se programó el filtro para aceptar únicamente una respuesta de `192.168.1.85`.
- La CW300 no respondió.
- No se recuperó el DID, no se consultaron cuentas Xiaomi y no se crearon streams temporales.

Conclusión: los métodos locales estándar de descubrimiento miIO, tanto dirigido como broadcast, no entregan el DID para esta CW300. El siguiente camino legítimo requiere consultar los metadatos mediante la nube Xiaomi ya autenticada o una integración MIoT auditada.

## 2026-11-15 — CW300 identificada en Xiaomi Cloud

- Tras renovar el inicio de sesión Xiaomi, go2rtc enumeró correctamente la Xiaomi Outdoor Camera CW300.
- Región técnica confirmada: `us` (United States), aunque Xiaomi Home muestre Chile como región comercial.
- IP y modelo confirmados: `192.168.1.85`, `mxiang.camera.moc006`.
- El DID fue recuperado legítimamente desde la respuesta de Xiaomi Cloud y no se reproduce en esta documentación.
- Otra cámara Xiaomi 2K apareció en la región China; no corresponde a la CW300 y quedó fuera del alcance.

### Prueba de stream mediante Docker bridge

- Se creó un stream temporal con los metadatos correctos y `channel=0`.
- Resultado: `TIMEOUT`.
- El stream temporal fue eliminado.

### Prueba de stream mediante Docker host networking

- Se ejecutó un contenedor aislado go2rtc `1.9.15` con `--network host` y puertos alternativos.
- La API fue invocada desde otro contenedor temporal en la misma red host.
- La respuesta sanitizada fue: `streams: read udp [::]:<puerto>: i/o timeout`.
- El stream y el contenedor temporal fueron eliminados.

Interpretación: la autenticación, región y metadatos ya son correctos. El bloqueo actual está en el transporte UDP del protocolo Xiaomi a través de la VM de Docker Desktop para Windows. La siguiente prueba técnicamente adecuada es ejecutar el binario oficial de go2rtc de forma nativa en Windows, fuera de Docker, conservando puertos limitados a localhost.

## 2026-11-15 — Prueba nativa en Windows

- Se descargó `go2rtc_win64.zip` desde la release oficial `v1.9.15` de AlexxIT/go2rtc.
- SHA-256 verificado contra el digest publicado por GitHub: coincidencia correcta.
- El ejecutable reportó `go2rtc 1.9.15 (7c05066) windows/amd64`.
- El binario no tiene firma Authenticode; por ello se validó mediante el hash oficial de la release.
- Se ejecutó sin instalación, con ventana oculta y listeners limitados a `127.0.0.1` en `1984`, `8554` y `8555`.
- La CW300 fue probada con región, IP, modelo, DID y `channel=0` correctos.
- Resultado: HTTP 500, timeout UDP; no se recibieron pistas de audio o video.
- El stream temporal y el proceso nativo fueron eliminados/detenidos. El contenedor Docker principal permanece detenido.

Interpretación: Docker ya no es la única causa posible. La conexión Windows está en perfil Público y el protocolo abre un puerto UDP efímero; Windows Firewall puede estar bloqueando el tráfico entrante de la cámara. La siguiente prueba requiere una regla temporal y muy restringida al ejecutable go2rtc, protocolo UDP y origen `192.168.1.85`, que deberá eliminarse después.

### Intento de regla temporal de firewall

- El usuario autorizó expresamente crear una regla temporal y restringida.
- Windows devolvió `Acceso denegado` porque la sesión actual no tiene privilegios administrativos.
- La regla no fue creada, go2rtc permaneció detenido y no hubo cambios en Windows Firewall.
- Para continuar, el usuario deberá crear la regla desde una consola elevada o realizar la prueba nativa en el equipo macOS disponible.

## 2026-11-15 — Primer video en vivo confirmado

- El usuario creó desde PowerShell elevado una regla temporal de Windows Firewall.
- Alcance de la regla: programa `go2rtc.exe`, entrada UDP, perfil Público y origen exclusivo `192.168.1.85`.
- Se inició go2rtc `1.9.15` nativo con API, RTSP y WebRTC enlazados únicamente a `127.0.0.1`.
- Se creó el stream local `cw300` con región `us`, modelo `mxiang.camera.moc006` y `channel=0`.
- go2rtc respondió HTTP 200 con productores activos.
- El navegador reprodujo visualmente el video en vivo mediante WebRTC/RTC.
- No se grabó video ni se guardaron fotogramas en el proyecto.
- Después de la validación se detuvo go2rtc; los listeners `1984`, `8554` y `8555` quedaron cerrados. El contenedor Docker permanece detenido.

### Conclusión de fase

La Xiaomi Outdoor Camera CW300 con firmware `5.3.2_0018` es compatible con go2rtc `1.9.15` en este entorno cuando go2rtc se ejecuta nativamente en Windows y Windows Firewall permite UDP entrante desde la IP local de la cámara. El primer objetivo obligatorio —visualizar video fuera de Xiaomi Home— quedó demostrado.

Queda pendiente eliminar la regla temporal desde una consola administrativa y, para una configuración futura, reemplazarla por una regla permanente documentada y decidir si la red debe mantenerse como Pública.

## 2026-11-15 — Primera integración YOLO

Por decisión del usuario, la regla de Windows Firewall permanece activa. Conserva el alcance restringido al ejecutable go2rtc, entrada UDP, perfil Público y origen `192.168.1.85`.

### Selección técnica y licencia

- Se eligió YOLOX-Tiny con inferencia ONNX Runtime CPU.
- YOLOX usa Apache-2.0.
- No se incorporó Ultralytics porque su opción abierta es AGPL-3.0 y una futura plataforma SaaS cerrada requeriría cumplir AGPL u obtener licencia Enterprise.
- Modelo oficial: `yolox_tiny.onnx`, release `0.1.1rc0`.
- SHA-256 local: `427cc366d34e27ff7a03e2899b5e3671425c262ea2291f88bb942bc1cc70b0f7`.

### Implementación

- Contenedor Python 3.12 con ONNX Runtime, OpenCV headless y NumPy.
- Entrada RTSP: `rtsp://host.docker.internal:8554/cw300`.
- Clases habilitadas: person, car, motorcycle, bus y truck.
- Salida: JSON por stdout; no guarda imágenes ni video.
- Configuración reproducible en `docker-compose.vision.yml`.

### Pruebas

- Tres pruebas unitarias aprobadas: preprocesamiento, decodificación de grilla y NMS.
- Compose validado correctamente.
- RTSP abierto desde Docker: `848×480`, `20 FPS` reportados.
- Se realizaron 20 inferencias reales, una cada cinco fotogramas.
- Tiempos observados de inferencia CPU: aproximadamente 22–48 ms.
- Las últimas nueve inferencias detectaron una persona de forma consistente, con confianza aproximada entre 0.45 y 0.48.
- Se observó una advertencia inicial de decodificación HEVC (`Could not find ref with POC 0`), pero el flujo continuó normalmente.
- No se guardaron fotogramas ni video.
- Al finalizar se detuvo go2rtc y no quedaron contenedores de visión ejecutándose.

### Límite de esta validación

La cámara estaba observando una escena interior. Todavía no se ha validado detección de vehículos ni patentes en condiciones exteriores reales.

## 2026-11-15 — Detector específico de patentes

- Se integró el modelo oficial Intel/OpenVINO `vehicle-license-plate-detection-barrier-0106` FP16.
- Licencia de la fuente/modelo: Apache-2.0; hashes SHA-384 registrados en `THIRD_PARTY.md`.
- El nuevo servicio `plate-detector` detecta `vehicle` y `license_plate`, emite JSON y no guarda imágenes ni video.
- Se aprobaron tres pruebas unitarias nuevas; la suite completa suma 6 pruebas aprobadas.
- El flujo real abrió la CW300 a `848×480`, `20 FPS`, y completó 20 inferencias en CPU.
- Latencia habitual observada: aproximadamente 3 ms por inferencia, con 6.56 ms en la primera.
- Resultado de la escena interior: cero vehículos y cero patentes, coherente con lo visible.
- El modelo requiere vehículos frontales y una patente de al menos 96 píxeles de ancho según su especificación.
- No se implementó OCR. Falta validar con un vehículo y patente chilena reales antes de decidir si se ajusta o reemplaza el modelo.

## 2026-11-16 — Visor web local

- Se implementó `plate-viewer`, una interfaz web local para observar el video procesado.
- Presenta cajas y confianza para `vehicle` y `license_plate`, conteos, resolución, FPS, latencia y umbral.
- Publicación limitada a `127.0.0.1:8090`; se eligió `8090` porque `8080` ya estaba ocupado por otro proyecto, que no fue modificado.
- Los fotogramas se procesan y codifican únicamente en memoria; no se guardan imágenes ni video.
- El visor incorpora reconexión automática cuando go2rtc deja de estar disponible.
- Validación real: CW300 en línea a `848×480`, aproximadamente 15 FPS de visualización e inferencia cercana a 3 ms.
- La interfaz fue revisada visualmente en navegador y quedó abierta para uso local.

## 2026-11-16 — Recuperación del detector Android

- Se verificó el bundle Git `alpr-a95554d.bundle`: historial completo, rama `feature/yolo-detector`, commit `a95554d`.
- Se recuperó `plate_yolox_tiny_640.onnx` y se confirmó SHA-256 `e5350bb2152eb44fa129b2438d1e39bbbf3c27accfe51cd893ce6e17d028d0b9`.
- Se portó fielmente el contrato Android: RGB CHW float32 0–255, letterbox centrado 640×640 con relleno 114, salida ya decodificada `[1,8400,6]`, confianza 0.35 y NMS IoU 0.45.
- El visor verifica el hash y el contrato del ONNX antes de abrir la cámara.
- La suite aumentó a 11 pruebas aprobadas.
- Prueba real: patente chilena mostrada frente a la CW300 detectada con confianza aproximada de 81.7%, caja `[317,288,583,363]`.
- Rendimiento observado: alrededor de 20 FPS de video y 45–53 ms por inferencia CPU.
- El modelo OpenVINO anterior queda como referencia y deja de ser el detector activo del visor.
- Todavía no se incorporó OCR en Windows ni se midió precisión sobre un conjunto de patentes reales.

## 2026-11-16 — Decisión manual de acceso

- El visor crea una alerta modal al detectar una patente y muestra su confianza.
- El operador puede elegir `Autorizar acceso` o `Denegar acceso`.
- La decisión se conserva solo en memoria y la API declara explícitamente que no accionó acceso físico.
- La misma patente no genera una alerta por fotograma; el sistema se rearma después de diez inferencias consecutivas sin patente.
- Se agregó validación de identificador de evento y de los únicos valores de decisión admitidos.
- La suite suma 13 pruebas aprobadas.
- Validación visual real: alerta mostrada con una patente detectada a aproximadamente 73% de confianza; botones presentes y sin decisión automática.

## 2026-11-16 — Bitácora visual de movimientos

- Se ocultó el panel de rendimiento de la interfaz principal.
- Su lugar lo ocupa `Movimientos recientes`, con totales autorizados/denegados y hasta veinte decisiones.
- Cada registro presenta hora, resultado y dirección del movimiento.
- La CW300 actual está configurada como `Entrada` mediante `CAMERA_DIRECTION=entry`; otra instancia puede usar `exit` para salida.
- El historial permanece únicamente en memoria y se limpia al reiniciar el contenedor.
- La alerta pendiente se conserva para que la decisión real la tome el usuario; no se pulsaron botones durante la validación visual.

## 2026-11-16 — OCR local y patente visible

- El bundle Android confirmó que ML Kit realizaba OCR, pero sus pesos no estaban incluidos para reutilización en Windows.
- Se incorporó Tesseract OCR local, Apache-2.0, ejecutado únicamente sobre el recorte YOLOX y sin conexión durante la operación.
- Se agregaron escalado, contraste y binarización en memoria; no se guardan recortes.
- Se normalizan separadores (`·`, `-`, espacios y otros símbolos) y se validan inicialmente formatos `AAAA99` y `AA9999`.
- Prueba real sobre la CW300: lectura `TDRG41`, marcada como formato chileno válido.
- La lectura aparece en el recuadro, el panel de detección, la alerta y la bitácora.
- El usuario autorizó el evento desde la interfaz; la bitácora mostró `TDRG41 · Entrada · Autorizado`.
- La suite suma 16 pruebas aprobadas, incluida una lectura OCR sintética de `TDRG41`.
- Todavía falta consenso temporal y evaluación con varias patentes reales antes de uso operativo.

## 2026-11-16 — Corrección de congelamiento por OCR

- Se confirmó que Tesseract bloqueaba el mismo hilo que capturaba y publicaba los fotogramas.
- El OCR pasó a un trabajador de fondo único; video, YOLOX y MJPEG continúan mientras se procesa el recorte.
- Las lecturas válidas se incorporan de forma asíncrona a la alerta pendiente, incluso cuando Tesseract no entrega confianza numérica útil.
- El OCR deja de repetirse después de conseguir un formato chileno válido y se rearma cuando la patente desaparece.
- Prueba real: `TDRG41` leído correctamente con video nuevamente cercano a 20 FPS.
- El endpoint MJPEG entregó aproximadamente 3 MB durante una comprobación de 3 segundos, confirmando flujo continuo.
- La suite suma 17 pruebas aprobadas.

## 2026-11-16 — Rectificación y consenso temporal

- Se añadió detección de contorno cuadrilateral y transformación de perspectiva antes del OCR cuando existe una geometría de patente plausible.
- El sistema conserva hasta siete lecturas válidas y exige tres coincidencias exactas para confirmar el texto.
- Antes del consenso, la interfaz muestra `Tentativa`, el avance `n/3` y mantiene deshabilitados Autorizar/Denegar.
- Después del consenso, la patente se muestra en verde y se habilita la decisión manual.
- Prueba real: tres lecturas coincidentes confirmaron `TDRG41`; la alerta quedó pendiente sin decisión tomada por el agente.
- Rendimiento durante OCR: aproximadamente 15 FPS; el video continuó actualizándose sin congelamiento.
- La suite suma 18 pruebas aprobadas.
- Este consenso reduce errores variables, pero no sustituye la evaluación con patentes físicas ni elimina posibles errores sistemáticos del OCR.

## 2026-11-16 — Aforo y vehículos dentro

- Se incorporó una base SQLite local que guarda únicamente metadatos de acceso: patente, decisión, dirección y horas; no almacena imágenes ni video.
- Una autorización confirmada en una cámara `entry` agrega el vehículo al recinto y una autorización en `exit` lo retira.
- Las denegaciones no modifican el aforo y una entrada duplicada no reinicia la hora original.
- El visor muestra el total de vehículos dentro, cada patente, su hora de entrada y el tiempo transcurrido.
- El historial y la presencia sobreviven reinicios del contenedor mediante el volumen local `data`.
- El backend rechaza decisiones si el OCR aún no alcanzó el consenso requerido.
- La suite suma 20 pruebas aprobadas.
- Falta configurar una segunda cámara o instancia con `CAMERA_DIRECTION=exit` para automatizar las salidas reales.
