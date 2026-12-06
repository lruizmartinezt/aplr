# Pruebas

## Principios

- Registrar solamente resultados observados.
- Distinguir claramente `APROBADO`, `FALLÓ`, `NO EJECUTADO` y `NO CONCLUYENTE`.
- No incluir credenciales, tokens, direcciones MAC ni datos personales.
- No abrir puertos en el router.
- No alterar la cámara ni su firmware.

## Registro de pruebas

### T-001 — Docker Desktop responde

- Fecha: 2026-11-14.
- Estado: `APROBADO`.
- Evidencia resumida: cliente y servidor Docker respondieron; Engine `29.1.3` sobre Linux/amd64 y Docker Desktop `4.55.0`.
- Cambios realizados: ninguno.

### T-002 — WSL2 disponible

- Fecha: 2026-11-14.
- Estado: `APROBADO`.
- Evidencia resumida: WSL `3.0.5.0`, versión predeterminada 2; `docker-desktop` activa en WSL2.
- Cambios realizados: ninguno.

### T-003 — Reproductor VLC disponible

- Fecha: 2026-11-14.
- Estado: `FALLÓ`.
- Evidencia resumida: no se encontró `vlc` en PATH ni en las rutas habituales.
- Interpretación: se requerirá aprobar una instalación o elegir otro reproductor ya disponible.

### T-004 — Python disponible

- Fecha: 2026-11-14.
- Estado: `FALLÓ`.
- Evidencia resumida: `python.exe` corresponde al alias de Microsoft Store y `py` no existe.
- Impacto actual: ninguno; Python no es necesario para la primera prueba de ingestión.

### T-005 — go2rtc disponible

- Fecha: 2026-11-14.
- Estado: `FALLÓ`.
- Evidencia resumida: no existe comando `go2rtc` en PATH.
- Interpretación: no se ha instalado ni ejecutado todavía.

### T-006 — Acceso al video de la CW300

- Estado: `NO EJECUTADO`.
- Requisitos previos: firmware, región, misma LAN e investigación de compatibilidad.

### T-007 — Datos básicos de cámara

- Fecha: 2026-11-14.
- Estado: `APROBADO`.
- Evidencia proporcionada por el usuario: firmware `5.3.2_0018`, región Chile.
- Almacenamiento: sin microSD y sin suscripción de nube.
- Evidencia del mapa del router: cámara `192.168.1.85`; computador `192.168.1.134`; misma subred local.
- El router indica que la cámara no tiene puertos publicados hacia Internet.

### T-008 — Alcance local de la cámara

- Fecha: 2026-11-14.
- Estado: `APROBADO`.
- Resultado: 3 de 3 respuestas ICMP desde `192.168.1.85`.
- Latencia observada: 3–33 ms.
- Ruta: directa por la LAN.

### T-009 — Puertos TCP habituales

- Fecha: 2026-11-14.
- Estado: `NO CONCLUYENTE` para protocolos propietarios; `FALLÓ` para RTSP/HTTP evidentes.
- Puertos comprobados: `80`, `443`, `554`, `1935`, `5000`, `8000`, `8080`, `8081`, `8443`, `8554`, `8899`, `9000`, `34567`, `37777`.
- Resultado: ninguno aceptó conexión TCP durante la ventana de prueba.
- Alcance: no se autenticó, no se enviaron comandos de aplicación y no se probaron otros dispositivos.
- Interpretación: no existe un endpoint RTSP/HTTP obvio; go2rtc aún podría funcionar mediante el protocolo propietario cifrado de Xiaomi.

### T-010 — Enumeración Xiaomi mediante go2rtc

- Fecha: 2026-11-14.
- Versión: go2rtc `1.9.15` (`7c05066`).
- Estado: `FALLÓ`.
- Resultado: autenticación completada por el usuario; `no sources` para United States, Europe, Singapore, China, India y Russia.
- Seguridad: token local excluido de Git; puertos publicados solo en localhost; credenciales no registradas.
- Interpretación: no demuestra incompatibilidad de la CW300. Puede deberse a que la cuenta secundaria no recibe cámaras compartidas en la API usada por go2rtc.

### T-011 — Enumeración con cuenta propietaria

- Fecha: 2026-11-14.
- Estado: `FALLÓ`.
- Resultado: la cuenta propietaria fue autenticada y seleccionada explícitamente.
- Regiones comprobadas para el modelo global: Singapore, United States, Europe y Russia.
- Resultado en todas: `no sources`.
- Interpretación: go2rtc no enumera automáticamente la cámara, aunque el modelo técnico `mxiang.camera.moc006` cumple el filtro de cámaras del proyecto. Se requiere probar una declaración manual con `did` legítimamente obtenido.

### T-012 — Descubrimiento miIO dirigido

- Fecha: 2026-11-15.
- Objetivo único: `192.168.1.85:54321/UDP`.
- Estado: `FALLÓ`.
- Resultado: no hubo respuesta al saludo miIO dentro de 5 segundos.
- Seguridad: no se exploraron otros dispositivos, no se imprimieron IDs, no se leyeron tokens y no se crearon streams.
- Interpretación: el DID no pudo recuperarse por el mecanismo local dirigido; no demuestra que MISS/CS2 sea incompatible.

### T-013 — Descubrimiento miIO por broadcast

- Fecha: 2026-11-15.
- Destino: `192.168.1.255:54321/UDP`, un solo paquete.
- Filtro de respuesta: únicamente `192.168.1.85`.
- Estado: `FALLÓ`.
- Resultado: la cámara no respondió dentro de 5 segundos; DID no recuperado.
- Seguridad: no se procesaron otros dispositivos, no se consultaron cuentas y no se crearon streams.

### T-014 — Enumeración Xiaomi Cloud renovada

- Fecha: 2026-11-15.
- Estado: `APROBADO`.
- Resultado: CW300 encontrada; región técnica `us`; modelo `mxiang.camera.moc006`; IP `192.168.1.85`; DID recuperado y mantenido fuera de este documento.

### T-015 — Stream temporal mediante Docker bridge

- Fecha: 2026-11-15.
- Estado: `FALLÓ`.
- Resultado: timeout UDP al intentar abrir el stream Xiaomi.
- Limpieza: stream temporal eliminado.

### T-016 — Stream temporal mediante Docker host networking

- Fecha: 2026-11-15.
- Estado: `FALLÓ`.
- Resultado sanitizado: `streams: read udp [::]:<puerto>: i/o timeout`.
- Interpretación: Docker Desktop para Windows sigue interponiendo una VM/red que impide completar el plano UDP requerido.
- Limpieza: stream y contenedor temporal eliminados.

### T-017 — go2rtc nativo en Windows

- Fecha: 2026-11-15.
- Binario: release oficial `v1.9.15`, Windows x64.
- Integridad: SHA-256 verificado correctamente con el digest de GitHub.
- Exposición: listeners únicamente en `127.0.0.1` (`1984`, `8554`, `8555`).
- Estado: `FALLÓ`.
- Resultado: HTTP 500 y timeout UDP; sin productores/códecs detectados.
- Limpieza: stream temporal eliminado y proceso nativo detenido.
- Siguiente hipótesis: Windows Firewall con perfil de red Público bloquea el retorno UDP efímero del protocolo Xiaomi.

### T-018 — Creación de regla temporal de Windows Firewall

- Fecha: 2026-11-15.
- Estado: `NO EJECUTADO` por privilegios insuficientes.
- Resultado: Windows devolvió `Acceso denegado`.
- Verificación: la regla no fue creada y go2rtc quedó detenido.

### T-019 — Video en vivo con go2rtc nativo y regla UDP restringida

- Fecha: 2026-11-15.
- Estado: `APROBADO`.
- go2rtc: `1.9.15` (`7c05066`), Windows x64, SHA-256 verificado.
- Cámara: CW300, firmware `5.3.2_0018`, modelo `mxiang.camera.moc006`, región técnica `us`.
- Firewall: entrada UDP permitida únicamente para `go2rtc.exe`, desde `192.168.1.85`, perfil Público.
- Exposición local: `127.0.0.1:1984`, `127.0.0.1:8554`, `127.0.0.1:8555`.
- Evidencia: API HTTP 200 con productores activos y reproducción visual del video mediante RTC en el navegador.
- Persistencia: no se grabó video ni se guardaron fotogramas.
- Limpieza técnica: proceso detenido; listeners cerrados; contenedor Docker detenido.
- Pendiente administrativo: eliminar la regla temporal de firewall.

### T-020 — Pruebas unitarias YOLOX

- Fecha: 2026-11-15.
- Estado: `APROBADO`.
- Casos: preprocesamiento/letterbox, decodificación de salidas YOLOX y NMS multiclase.
- Resultado: 3 de 3 pruebas aprobadas.

### T-021 — Ingestión RTSP desde el detector Docker

- Fecha: 2026-11-15.
- Estado: `APROBADO`.
- Fuente: go2rtc nativo en Windows; consumidor dentro de Docker mediante `host.docker.internal`.
- Resolución reportada: `848×480`.
- FPS reportados: `20`.
- Observación: una advertencia HEVC inicial no impidió la lectura posterior.

### T-022 — Inferencia YOLOX-Tiny sobre CW300

- Fecha: 2026-11-15.
- Estado: `APROBADO` para persona; `NO EJECUTADO` para vehículos.
- Inferencias: 20, una cada cinco fotogramas.
- Proveedor: ONNX Runtime CPU.
- Latencia observada: aproximadamente 22–48 ms por inferencia.
- Resultado: persona detectada consistentemente en las últimas nueve inferencias, confianza aproximada 0.45–0.48.
- Privacidad: no se guardaron fotogramas ni video; resultados emitidos como JSON en la consola temporal.

### T-023 — Pruebas unitarias del detector de patentes

- Fecha: 2026-11-15.
- Estado: `APROBADO`.
- Casos: conversión de coordenadas normalizadas, filtro de confianza/clases y recorte de cajas inválidas.
- Resultado de la suite completa: 6 de 6 pruebas aprobadas.

### T-024 — Inferencia de patentes sobre CW300

- Fecha: 2026-11-15.
- Estado: `APROBADO` técnicamente; `NO VALIDADO` con una patente real.
- Modelo: OpenVINO `vehicle-license-plate-detection-barrier-0106` FP16, CPU.
- Fuente: RTSP CW300 `848×480`, `20 FPS`.
- Inferencias: 20, una cada cinco fotogramas.
- Latencia: 2.57–6.56 ms; habitualmente alrededor de 3 ms.
- Resultado: cero vehículos y cero patentes en la escena interior actual.
- Privacidad: persistencia desactivada; no se guardaron imágenes ni video.
- Próxima prueba: vehículo frontal con patente chilena visible y ancho de placa de al menos 96 píxeles.

### T-025 — Visor web local

- Fecha: 2026-11-16.
- Estado: `APROBADO`.
- URL: `http://127.0.0.1:8090`, enlazada exclusivamente a localhost.
- Video real: CW300 `848×480`, aproximadamente 15 FPS observados.
- Inferencia: OpenVINO CPU, aproximadamente 3 ms observados.
- Interfaz: video anotado, estado de conexión, conteos, confianza y métricas en vivo.
- Privacidad: persistencia desactivada; fotogramas únicamente en memoria.
- Compatibilidad: el puerto `8080` ocupado por otro proyecto se dejó intacto y se utilizó `8090`.

### T-026 — YOLOX de patentes recuperado desde Android

- Fecha: 2026-11-16.
- Estado: `APROBADO`.
- Bundle: historial completo; HEAD `a95554d` en `feature/yolo-detector`.
- Modelo: `plate_yolox_tiny_640.onnx`; SHA-256 coincidente con el valor registrado por Android.
- Pruebas: 11 aprobadas, incluidas letterbox, restauración de coordenadas, confianza y NMS.
- Fuente: CW300 `848×480`, video cercano a 20 FPS.
- Resultado: una patente chilena detectada con confianza aproximada de 81.7%.
- Caja observada: `[317,288,583,363]`.
- Inferencia CPU observada: aproximadamente 45–53 ms.
- Privacidad: sin almacenamiento de imágenes o video; resultados transitorios en memoria.

### T-027 — Alerta y decisión manual

- Fecha: 2026-11-16.
- Estado: `APROBADO`.
- Disparador real: una patente detectada con aproximadamente 73% de confianza.
- Interfaz: modal visible con `Autorizar acceso` y `Denegar acceso`.
- API: acepta únicamente `allow` o `deny` para el identificador pendiente.
- Seguridad: `physical_access_triggered=false`; no existe integración con barrera o relé.
- Antiduplicación: nueva alerta solo después de diez inferencias sin patente.
- Pruebas totales: 13 aprobadas.

### T-028 — Bitácora de entradas y salidas

- Fecha: 2026-11-16.
- Estado: `APROBADO`.
- Panel de métricas oculto y reemplazado por movimientos recientes.
- Registros: autorización/denegación, hora y dirección configurada.
- Cámara actual: `entry` / Entrada.
- Pruebas: la decisión autorizada se incorporó a la bitácora con dirección `entry`; suite completa 13 aprobadas.
- Persistencia: temporal en memoria, máximo veinte elementos.

### T-029 — OCR de patente chilena

- Fecha: 2026-11-16.
- Estado: `APROBADO` para la muestra actual.
- Detector: YOLOX-tiny específico de patentes.
- OCR: Tesseract 5 local sobre el recorte ampliado; sin persistencia de imagen.
- Resultado real: `TDRG41`, validado con patrón chileno `AAAA99`.
- Interfaz: lectura visible en detección, alerta y movimiento autorizado de entrada.
- Pruebas totales: 16 aprobadas; incluyen normalización, formatos y OCR sintético.
- Límite: una muestra no mide exactitud; falta consenso temporal y conjunto de evaluación real.

### T-030 — OCR asíncrono y continuidad de video

- Fecha: 2026-11-16.
- Estado: `APROBADO`.
- Causa corregida: múltiples invocaciones Tesseract bloqueaban el hilo de captura.
- Solución: trabajador OCR separado, máximo una tarea simultánea.
- Resultado real: lectura `TDRG41` y video procesado cercano a 20 FPS.
- MJPEG: HTTP 200 y aproximadamente 3 MB recibidos en 3 segundos de prueba.
- Pruebas totales: 17 aprobadas.

### T-031 — Rectificación y consenso OCR

- Fecha: 2026-11-16.
- Estado: `APROBADO` para la muestra actual.
- Geometría: rectificación de cuadrilátero cuando el recorte contiene un contorno de aspecto compatible.
- Consenso: tres coincidencias exactas dentro de siete lecturas válidas.
- Resultado real: `TDRG41`, 3 votos, estado confirmado.
- Interfaz: botones deshabilitados durante lectura tentativa y habilitados tras consenso.
- Rendimiento observado durante OCR: aproximadamente 15 FPS, sin congelamiento.
- Pruebas totales: 18 aprobadas.

## Protocolo futuro para la prueba de video

1. Registrar versión del firmware y región, sin credenciales.
2. Identificar la cámara en la LAN mediante un método aprobado y acotado.
3. Ejecutar el mecanismo seleccionado enlazado únicamente a interfaces locales.
4. Verificar video en un reproductor local.
5. Registrar códec, resolución, latencia aproximada, estabilidad y errores.
6. Detener y retirar el laboratorio sin afectar contenedores existentes.
