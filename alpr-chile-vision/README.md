# ALPR Chile Vision

Repositorio documental inicial para validar el acceso local al video de una cámara Xiaomi Mi Outdoor Security Camera CW300.

## Estado actual

La captura de video de la CW300 fue validada mediante go2rtc nativo en Windows. El proyecto incluye ahora un primer detector YOLOX-Tiny que consume el RTSP local y detecta personas y vehículos con clases COCO.

La primera meta —demostrar una transmisión utilizable fuera de Xiaomi Home— está cumplida. La fase actual valida detección de objetos sin reconocimiento facial ni decisiones automatizadas de acceso.

## Documentos

- `PROJECT_SPEC.md`: alcance y restricciones.
- `ARCHITECTURE.md`: arquitectura objetivo y límites de la fase actual.
- `PLAN.md`: secuencia propuesta de trabajo.
- `TASKS.md`: tareas y decisiones pendientes.
- `PROGRESS.md`: hechos comprobados y avances.
- `TESTING.md`: protocolo y registro de pruebas.

## Regla de avance

No comenzar OCR ni la plataforma SaaS hasta medir el detector sobre escenas vehiculares reales y seleccionar un detector de patentes con licencia adecuada.

## Detector inicial

Consultar `vision/README.md` y `docker-compose.vision.yml`. El detector no guarda imágenes y emite resultados JSON por salida estándar.

## Visor local

Con go2rtc activo, iniciar el monitor con:

```powershell
docker compose -f docker-compose.vision.yml up -d plate-viewer
```

Interfaz: `http://127.0.0.1:8090` (solo accesible desde este computador).
