# Especificación del proyecto

## Objetivo general

Construir incrementalmente una plataforma SaaS multiempresa para cámaras IP, monitoreo y reconocimiento de patentes chilenas.

## Objetivo obligatorio de la fase 1

Visualizar en un computador el video en vivo de la Xiaomi CW300 fuera de Xiaomi Home y evaluar, con evidencia, si puede integrarse con go2rtc y/o MediaMTX.

## Criterio mínimo de éxito

Una transmisión local reproducible en VLC o navegador, con origen y mecanismo documentados. La reproducción debe funcionar sin abrir puertos de la cámara o del computador a Internet.

## Restricciones

- No asumir soporte RTSP o RTMP nativo.
- No modificar firmware.
- No extraer credenciales mediante métodos inseguros.
- No guardar contraseñas, tokens o secretos en el proyecto.
- No exponer RTSP ni interfaces administrativas a Internet.
- No afirmar compatibilidad sin una prueba real.
- No automatizar barreras físicas durante el MVP.
- El reconocimiento facial de identidad queda fuera del MVP.

## Fuera del alcance actual

- YOLO, OCR y entrenamiento de modelos.
- Backend Go, PostgreSQL y React.
- Autenticación y multiempresa.
- Aplicaciones móviles.
- Automatización de accesos físicos.

## Datos de la cámara informados

- Firmware: `5.3.2_0018`.
- Región configurada en Xiaomi Home: Chile.
- No tiene tarjeta microSD instalada.
- No tiene contratado almacenamiento en la nube.
- IP local de la cámara: `192.168.1.85`.
- Misma LAN que el computador: confirmado (`192.168.1.0/24`).

## Datos aún requeridos

- Investigar compatibilidad específica de CW300, firmware `5.3.2_0018`, con go2rtc.
- No es necesario configurar almacenamiento para la prueba de video en vivo.
