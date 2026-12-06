# Arquitectura

## Arquitectura objetivo, aún no implementada

1. Cámara o fuente de video accesible localmente.
2. go2rtc y/o MediaMTX para ingestión y distribución.
3. Servicio de visión artificial en Python para detección y OCR.
4. API y lógica de negocio en Go.
5. PostgreSQL con separación por `tenant_id`.
6. Panel web React + TypeScript.
7. WebRTC para video de baja latencia.

## Arquitectura de laboratorio para la fase 1

La prueba debe permanecer dentro de la red local:

`Xiaomi CW300 -> mecanismo local verificable -> go2rtc/alternativa -> reproductor local`

La flecha desde la cámara aún es una incógnita. No se presupone RTSP, ONVIF ni compatibilidad con go2rtc.

## Decisión provisional de ejecución

Docker Desktop sobre WSL2 es la primera opción técnica porque ya está instalado y operativo. Sin embargo, el equipo tiene contenedores existentes en ejecución; cualquier prueba futura deberá usar nombres, puertos y redes aislados para no interferir con ellos.

No se ha creado todavía ningún contenedor ni archivo de configuración.

## Seguridad del laboratorio

- Interfaces administrativas enlazadas solamente a localhost cuando sea posible.
- Ningún reenvío de puertos en el router.
- Secretos fuera de Git y fuera de documentos Markdown.
- Inspección de tráfico únicamente si se acuerda un método legítimo y acotado.
- No cambiar el perfil de red o el firewall sin una decisión explícita.
