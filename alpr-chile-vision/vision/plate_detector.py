from __future__ import annotations

import json
import os
import signal
import sys
import time
from collections import Counter
from datetime import datetime, timezone

import cv2
import numpy as np
from openvino import Core

from plate_utils import decode_ssd_detections


def env_float(name: str, default: float) -> float:
    return float(os.getenv(name, str(default)))


def env_int(name: str, default: int) -> int:
    return int(os.getenv(name, str(default)))


STREAM_URL = os.getenv("STREAM_URL", "rtsp://host.docker.internal:8554/cw300")
MODEL_PATH = os.getenv(
    "PLATE_MODEL_PATH",
    "/models/vehicle-license-plate-detection-barrier-0106/FP16/vehicle-license-plate-detection-barrier-0106.xml",
)
SCORE_THRESHOLD = env_float("PLATE_SCORE_THRESHOLD", 0.45)
FRAME_INTERVAL = max(1, env_int("FRAME_INTERVAL", 5))
MAX_INFERENCES = max(0, env_int("MAX_INFERENCES", 0))
OPEN_TIMEOUT_MS = env_int("OPEN_TIMEOUT_MS", 10_000)
READ_TIMEOUT_MS = env_int("READ_TIMEOUT_MS", 10_000)
running = True


def stop(_signum: int, _frame: object) -> None:
    global running
    running = False


def emit(event: str, **fields: object) -> None:
    print(
        json.dumps(
            {"timestamp": datetime.now(timezone.utc).isoformat(), "event": event, **fields},
            ensure_ascii=False,
        ),
        flush=True,
    )


def main() -> int:
    if not os.path.exists(MODEL_PATH):
        emit("fatal", reason="model_not_found", path=MODEL_PATH)
        return 2

    signal.signal(signal.SIGINT, stop)
    signal.signal(signal.SIGTERM, stop)

    core = Core()
    model = core.read_model(MODEL_PATH)
    compiled = core.compile_model(model, "CPU")
    input_layer = compiled.input(0)
    output_layer = compiled.output(0)
    _, input_height, input_width, _ = input_layer.shape
    emit(
        "plate_detector_started",
        model=os.path.basename(MODEL_PATH),
        provider="OpenVINO CPU",
        input_size=[int(input_width), int(input_height)],
        frame_interval=FRAME_INTERVAL,
        score_threshold=SCORE_THRESHOLD,
        persistence="disabled",
    )

    capture = cv2.VideoCapture()
    capture.set(cv2.CAP_PROP_OPEN_TIMEOUT_MSEC, OPEN_TIMEOUT_MS)
    capture.set(cv2.CAP_PROP_READ_TIMEOUT_MSEC, READ_TIMEOUT_MS)
    capture.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    if not capture.open(STREAM_URL, cv2.CAP_FFMPEG):
        emit("fatal", reason="stream_open_failed")
        return 3

    emit(
        "stream_opened",
        width=int(capture.get(cv2.CAP_PROP_FRAME_WIDTH)),
        height=int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT)),
        fps=round(float(capture.get(cv2.CAP_PROP_FPS)), 2),
    )

    frame_number = inference_number = failures = 0
    try:
        while running:
            ok, frame = capture.read()
            if not ok or frame is None:
                failures += 1
                if failures >= 10:
                    emit("fatal", reason="stream_read_failed", consecutive_failures=failures)
                    return 4
                time.sleep(0.1)
                continue

            failures = 0
            frame_number += 1
            if frame_number % FRAME_INTERVAL:
                continue

            resized = cv2.resize(frame, (int(input_width), int(input_height)))
            tensor = np.expand_dims(resized, axis=0)
            started = time.perf_counter()
            raw_output = compiled([tensor])[output_layer]
            inference_ms = round((time.perf_counter() - started) * 1000, 2)
            detections = decode_ssd_detections(raw_output, frame.shape, SCORE_THRESHOLD)
            inference_number += 1
            counts = Counter(item["label"] for item in detections)
            emit(
                "plate_inference",
                frame=frame_number,
                inference=inference_number,
                inference_ms=inference_ms,
                detection_count=len(detections),
                counts=dict(sorted(counts.items())),
                detections=detections,
            )

            if MAX_INFERENCES and inference_number >= MAX_INFERENCES:
                emit("completed", reason="max_inferences", inferences=inference_number)
                return 0
    finally:
        capture.release()

    emit("completed", reason="signal", inferences=inference_number)
    return 0


if __name__ == "__main__":
    sys.exit(main())
