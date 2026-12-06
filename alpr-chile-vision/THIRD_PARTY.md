# Componentes de terceros

## YOLOX

- Proyecto: Megvii YOLOX.
- Repositorio: https://github.com/Megvii-BaseDetection/YOLOX
- Licencia del código: Apache License 2.0.
- Modelo inicial: `yolox_tiny.onnx`, release oficial `0.1.1rc0`, entrenado con COCO.
- SHA-256 descargado: `427cc366d34e27ff7a03e2899b5e3671425c262ea2291f88bb942bc1cc70b0f7`.
- Uso actual: inferencia local de personas y vehículos.

## YOLOX-tiny para patentes

- Fuente: `faisalthaheem/open-lpr-models`, revisión inmutable `aed0df35ec2891c5a90437041ebeadb592cc516b`.
- Modelo: `plate_yolox_tiny_640.onnx`, una clase (`plate`), entrada 640×640.
- Licencia declarada para los pesos: Apache License 2.0.
- SHA-256: `e5350bb2152eb44fa129b2438d1e39bbbf3c27accfe51cd893ce6e17d028d0b9`.
- Procedencia local: bundle Android verificado, rama `feature/yolo-detector`, commit `a95554d`.
- Uso actual: detector de patentes activo en el visor local.
- Advertencia: el publicador declara corpus Simanno y fotografías comunitarias pseudoetiquetadas; los derechos de las imágenes de entrenamiento no fueron auditados independientemente. Uso experimental hasta completar esa revisión.

## ONNX Runtime

- Proyecto: Microsoft ONNX Runtime.
- Repositorio: https://github.com/microsoft/onnxruntime
- Uso actual: inferencia CPU del modelo ONNX.

## OpenCV

- Proyecto: OpenCV.
- Repositorio: https://github.com/opencv/opencv
- Uso actual: lectura RTSP y preprocesamiento de imágenes.

## Tesseract OCR

- Proyecto: Tesseract OCR.
- Licencia: Apache License 2.0.
- Versión del contenedor: paquete Debian Tesseract 5.
- Uso actual: lectura local del recorte de patente detectado por YOLOX.
- Configuración: caracteres latinos y dígitos, sin conexión a Internet durante la ejecución.

## Open Model Zoo / OpenVINO

- Proyecto: Intel Open Model Zoo y OpenVINO Runtime.
- Repositorio: https://github.com/openvinotoolkit/open_model_zoo
- Licencia: Apache License 2.0.
- Modelo: `vehicle-license-plate-detection-barrier-0106`, FP16 oficial.
- Uso actual: detección local de vehículos y regiones de patente; no realiza OCR.
- SHA-384 XML: `b0a70cfc4ccbe85dd5ba5549c2d142d7f922a0a1116657cdcc9f48cb6afc7cc40a596a655b9e6566396c48b72232ff65`.
- SHA-384 BIN: `0406e296c9822f4a5e8ee300ad40e5c0a0eeeaf9206f829556cb836cb8f10a4f8a4dd94d1bb16a60562bf1568fd12618`.
- Limitación conocida: fue entrenado/evaluado para autos frontales y placas chinas; requiere validación chilena.
- Estado: conservado como referencia, pero reemplazado en el visor por el YOLOX-tiny de patentes tras fallar la prueba chilena mostrada en pantalla.

## Decisión sobre Ultralytics

Ultralytics no se incorporó en este incremento. Su distribución abierta usa AGPL-3.0 y su uso en un producto SaaS cerrado requiere analizar cumplimiento AGPL u obtener una licencia Enterprise. Se eligió YOLOX para mantener una base Apache-2.0 mientras se valida el flujo técnico.

