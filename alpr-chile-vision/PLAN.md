# Plan de trabajo

## Etapa 0 — Definiciones

1. Obtener firmware y región de Xiaomi Home.
2. Confirmar que computador y cámara están en la misma red local.
3. Revisar opciones oficiales disponibles en la aplicación.
4. Acordar si se permite instalar VLC y ejecutar una prueba aislada con go2rtc.

## Etapa 1 — Investigación de compatibilidad

1. Consultar documentación oficial y repositorio vigente de go2rtc.
2. Buscar evidencia específica para CW300 y su firmware.
3. Separar compatibilidad documentada, experimental y no comprobada.
4. Elegir la prueba menos invasiva.

## Etapa 2 — Laboratorio local

1. Instalar solo las herramientas aprobadas que falten.
2. Crear una configuración mínima sin secretos versionados.
3. Ejecutar go2rtc o la alternativa seleccionada de forma aislada.
4. Verificar reproducción local.
5. Registrar comandos, resultados y errores reales.

## Etapa 3 — Decisión

- Si funciona: medir estabilidad, latencia y formato del flujo.
- Si no funciona: documentar la causa y evaluar alternativas legítimas.
- Antes de avanzar: revisar juntos los resultados.

## Etapas posteriores

## Etapa 4 — Visión artificial inicial

1. Validar ingestión RTSP desde un contenedor de visión.
2. Ejecutar un detector general de personas y vehículos.
3. Medir latencia, estabilidad y calidad sobre escenas reales.
4. Evaluar detectores preentrenados de patentes y sus licencias.
5. Incorporar OCR solamente después de validar el detector de placas.

## Etapas posteriores

Después se implementarán consenso temporal, deduplicación, eventos locales y finalmente la plataforma SaaS.
