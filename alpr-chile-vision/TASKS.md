# Tareas

Actualizado: 2026-11-14 (America/Santiago)

## Completado

- [x] Leer y consolidar el contexto maestro.
- [x] Crear la carpeta documental del proyecto.
- [x] Inspeccionar Windows, hardware, Docker, WSL2, Git y red sin modificar el sistema.
- [x] Confirmar que todavía no se ha escrito código ni creado configuración ejecutable.
- [x] Registrar firmware CW300 `5.3.2_0018`.
- [x] Registrar región de Xiaomi Home: Chile.
- [x] Registrar que no existe microSD instalada ni suscripción de almacenamiento en nube.
- [x] Identificar la IP local de la CW300: `192.168.1.85`.
- [x] Confirmar que cámara y computador comparten la subred `192.168.1.0/24`.
- [x] Comprobar conectividad ICMP con la cámara.
- [x] Comprobar un conjunto acotado de puertos habituales sin autenticar ni modificar el dispositivo.
- [x] Confirmar que no existe un servicio RTSP/HTTP evidente en los puertos habituales.

## Requiere información del usuario

- [x] Descartar NAS como línea de prueba: el modelo no lo soporta oficialmente y no existe microSD instalada.

## Requiere aprobación posterior

- [ ] Cambiar, si fuera necesario, el perfil de red de Público a Privado.
- [ ] Instalar VLC u otro reproductor local.
- [ ] Obtener/ejecutar go2rtc.
- [ ] Crear configuraciones o contenedores de prueba.
- [ ] Realizar descubrimiento acotado de dispositivos/puertos en la LAN.

## Investigación pendiente

- [x] Verificar documentación vigente de go2rtc para Xiaomi y CW300.
- [x] Encontrar evidencia comunitaria de CW300 con go2rtc moderno.
- [x] Ejecutar go2rtc `1.9.15` en un contenedor aislado y limitado a localhost.
- [x] Probar enumeración de dispositivos en las seis regiones disponibles.
- [x] Registrar el resultado real: `no sources` en todas las regiones con la primera cuenta probada.
- [ ] Verificar experimentalmente compatibilidad del firmware `5.3.2_0018` y región Chile.
- [ ] Determinar si la primera cuenta probada es secundaria/compartida.
- [x] Determinar que la primera cuenta probada era secundaria/compartida.
- [x] Probar enumeración con la cuenta propietaria original.
- [x] Identificar el modelo técnico: `mxiang.camera.moc006`.
- [ ] Obtener el `did` mediante información oficial de Xiaomi Home o un método local legítimo y revisado.
- [x] Auditar el script comunitario de descubrimiento miIO.
- [x] Probar un saludo miIO dirigido únicamente a `192.168.1.85`.
- [ ] Evaluar una consulta por nube Xiaomi ya autenticada o un descubrimiento broadcast controlado, dado que el saludo dirigido no obtuvo respuesta.
- [x] Probar un único broadcast miIO controlado y filtrar exclusivamente la CW300.
- [ ] Auditar una consulta de metadatos mediante la nube Xiaomi ya autenticada.
- [x] Renovar la autenticación Xiaomi y enumerar la CW300 desde Xiaomi Cloud.
- [x] Confirmar región técnica `us`, IP y modelo técnico.
- [x] Recuperar el DID sin publicarlo en la documentación.
- [x] Probar stream temporal mediante Docker bridge: timeout UDP.
- [x] Probar stream temporal mediante Docker host networking: timeout UDP.
- [ ] Evaluar ejecución nativa del binario oficial go2rtc para Windows.
- [x] Descargar y verificar go2rtc oficial para Windows x64.
- [x] Ejecutar go2rtc nativo con listeners restringidos a localhost.
- [x] Probar la CW300 nativamente: timeout UDP.
- [ ] Si se autoriza, probar una regla temporal de Windows Firewall limitada a UDP desde `192.168.1.85` hacia go2rtc.
- [x] Intentar crear la regla autorizada; bloqueado por falta de privilegios administrativos, sin cambios aplicados.
- [ ] Crear manualmente la regla temporal desde una consola elevada o trasladar la prueba nativa a macOS.
- [x] Crear manualmente una regla temporal de firewall limitada a la CW300.
- [x] Abrir el stream mediante go2rtc nativo en Windows.
- [x] Confirmar visualmente video en vivo mediante WebRTC fuera de Xiaomi Home.
- [x] Detener go2rtc y cerrar listeners después de la validación.
- [ ] Eliminar la regla temporal de Windows Firewall desde PowerShell elevado.
- [ ] Diseñar la configuración segura y reproducible para la siguiente sesión.
- [ ] Declarar manualmente la cámara en go2rtc sin exponer identificadores ni tokens.
- [ ] Definir alternativas si no existe una vía local soportada.

## Bloqueado deliberadamente

- [x] Integración inicial con Python/OpenCV mediante Docker.
- [x] YOLOX-Tiny para personas y vehículos.
- [x] Integrar un detector de patentes Apache-2.0 como línea base técnica.
- [ ] Evaluar precisión de la línea base con patentes chilenas reales.
- [ ] OCR de patentes.
- [x] Backend local, base SQLite de metadatos y tablero web inicial.

## Fase de visión artificial

- [x] Seleccionar YOLOX Apache-2.0 para evitar incorporar AGPL en la base SaaS.
- [x] Descargar el modelo oficial `yolox_tiny.onnx` y registrar su SHA-256.
- [x] Implementar preprocesamiento, decodificación y NMS.
- [x] Filtrar detecciones a persona, automóvil, motocicleta, bus y camión.
- [x] Consumir `rtsp://host.docker.internal:8554/cw300` desde Docker.
- [x] Emitir eventos JSON sin guardar fotogramas.
- [x] Ejecutar tres pruebas unitarias.
- [x] Ejecutar 20 inferencias reales sobre la CW300.
- [ ] Probar una escena exterior con vehículos y medir precisión práctica.
- [ ] Incorporar reconexión automática y métricas continuas.
- [x] Integrar OpenVINO `vehicle-license-plate-detection-barrier-0106` sin persistencia.
- [x] Probar el detector específico contra el RTSP real de la CW300.
- [ ] Probar una patente chilena real, frontal y de al menos 96 píxeles de ancho.
- [x] Implementar visor web local con video, cajas, confianza, FPS y latencia.
- [x] Restringir el visor a `127.0.0.1` y persistir solo metadatos, nunca imágenes ni video.
- [x] Recuperar y verificar el bundle Android `a95554d`.
- [x] Portar al visor el YOLOX-tiny específico de patentes y su posprocesamiento.
- [x] Confirmar detección de una patente chilena de prueba en la CW300.
- [x] Mostrar alerta manual para autorizar o denegar al detectar una patente.
- [x] Evitar alertas duplicadas mientras la misma patente permanece visible.
- [x] Persistir decisiones y asociarlas al texto OCR confirmado.
- [x] Reemplazar métricas técnicas por bitácora de autorizaciones y denegaciones.
- [x] Etiquetar cada movimiento como entrada o salida según la cámara.
- [x] Leer el recorte detectado mediante OCR local sin Internet.
- [x] Normalizar separadores y validar formatos chilenos iniciales.
- [x] Mostrar la patente en detecciones, alerta y bitácora.
- [x] Incorporar consenso temporal inicial de tres lecturas coincidentes.
- [x] Separar Tesseract del hilo de captura para mantener video fluido.
- [x] Rectificar perspectiva del recorte cuando se detecta un contorno de patente.
- [ ] Evaluar el consenso con un conjunto variado de patentes físicas reales.
- [x] Correlacionar entradas autorizadas con vehículos actualmente dentro.
- [x] Mostrar patente, hora de entrada y tiempo de permanencia.
- [ ] Configurar y validar una cámara o instancia de salida que retire vehículos del aforo.
