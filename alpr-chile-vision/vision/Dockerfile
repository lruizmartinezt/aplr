FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY detector.py plate_detector.py plate_viewer.py plate_ocr.py access_store.py yolox_utils.py plate_utils.py lpr_yolox_utils.py test_yolox_utils.py test_plate_utils.py test_lpr_yolox_utils.py test_plate_ocr.py test_plate_viewer.py test_access_store.py ./
COPY templates ./templates
COPY static ./static

CMD ["python", "detector.py"]

