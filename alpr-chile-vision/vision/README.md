# Detectores de visión iniciales

Este componente consume el RTSP local de go2rtc y ejecuta YOLOX-Tiny sobre CPU.

## Alcance

- Detecta `person`, `car`, `motorcycle`, `bus` y `truck` usando las clases COCO.
- Emite resultados JSON por salida estándar.
- No guarda fotogramas ni video.
- No reconoce identidades ni lee los caracteres de una patente.

## Detector específico de patentes

El servicio `plate-detector` usa el modelo Intel/OpenVINO
`vehicle-license-plate-detection-barrier-0106`. Emite detecciones `vehicle` y
`license_plate` con coordenadas y confianza. No guarda ni recorta imágenes.

Es un prototipo: el modelo fue evaluado por su autor con vehículos frontales y
placas chinas, por lo que debe validarse y probablemente ajustarse con datos
chilenos antes de producción. La patente debe tener al menos unos 96 píxeles de
ancho en la imagen para estar dentro de la especificación publicada.

## Ejecución

Requiere go2rtc nativo activo con el stream `cw300` en `127.0.0.1:8554`.

```powershell
docker compose -f docker-compose.vision.yml build
docker compose -f docker-compose.vision.yml run --rm detector
docker compose -f docker-compose.vision.yml run --rm plate-detector
```

Para una prueba acotada, `MAX_INFERENCES` limita cuántas inferencias se realizan.

## Visor local con detecciones

El servicio `plate-viewer` usa `plate_yolox_tiny_640.onnx` —el mismo detector
del prototipo Android— y muestra el video procesado, cajas de detección y
métricas en vivo. Se publica exclusivamente en localhost y mantiene los
fotogramas en memoria; no guarda imágenes ni video.

Cuando aparece una patente, el visor crea un único evento pendiente y solicita
una decisión manual: `Autorizar acceso` o `Denegar acceso`. La decisión vive
solo en memoria y no acciona dispositivos físicos. El detector debe observar
ausencia durante diez inferencias antes de armar una nueva alerta, evitando una
alerta repetida por cada fotograma.

El panel lateral muestra hasta veinte decisiones recientes con hora, resultado
y dirección. `CAMERA_DIRECTION=entry` identifica esta cámara como entrada; una
cámara de salida puede usar `CAMERA_DIRECTION=exit`. El historial todavía es
volátil y se limpia al reiniciar el contenedor.

El recorte YOLOX se amplía y procesa en memoria con Tesseract OCR local. La
lectura elimina separadores y valida formatos chilenos de seis caracteres
(`AAAA99` y `AA9999`). Cuando no existe una lectura válida, la alerta muestra
`Lectura pendiente` en vez de inventar un texto.

El OCR se ejecuta en un trabajador de fondo de un solo hilo. La captura,
YOLOX y el MJPEG no esperan a Tesseract; una lectura válida se incorpora a la
alerta cuando termina. Esto evita congelar el video durante el OCR.

Antes de confirmar una patente, el OCR intenta rectificar un contorno
cuadrilateral para reducir perspectiva e inclinación. Luego exige tres lecturas
idénticas dentro de las últimas siete muestras válidas. Hasta alcanzar ese
consenso, la interfaz etiqueta el texto como tentativo y mantiene deshabilitada
la decisión de acceso.

```powershell
docker compose -f docker-compose.vision.yml up -d plate-viewer
```

Abrir `http://127.0.0.1:8090`. Para detenerlo:

```powershell
docker compose -f docker-compose.vision.yml stop plate-viewer
```

## Licencias

YOLOX y su demo ONNXRuntime están publicados bajo Apache-2.0. El modelo oficial usado es YOLOX-Tiny entrenado en COCO. Consultar `THIRD_PARTY.md` en la raíz del proyecto.

