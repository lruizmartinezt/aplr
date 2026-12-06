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
import onnxruntime as ort

from yolox_utils import decode_detections, preprocess


def env_float(name: str, default: float) -> float:
    return float(os.getenv(name, str(default)))


def env_int(name: str, default: int) -> int:
    return int(os.getenv(name, str(default)))


STREAM_URL = os.getenv("STREAM_URL", "rtsp://host.docker.internal:8554/cw300")
MODEL_PATH = os.getenv("MODEL_PATH", "/models/yolox_tiny.onnx")
INPUT_SIZE = (416, 416)
SCORE_THRESHOLD = env_float("SCORE_THRESHOLD", 0.35)
NMS_THRESHOLD = env_float("NMS_THRESHOLD", 0.45)
FRAME_INTERVAL = max(1, env_int("FRAME_INTERVAL", 5))
MAX_INFERENCES = max(0, env_int("MAX_INFERENCES", 0))
OPEN_TIMEOUT_MS = env_int("OPEN_TIMEOUT_MS", 10_000)
READ_TIMEOUT_MS = env_int("READ_TIMEOUT_MS", 10_000)

running = True


def stop(_signum: int, _frame: object) -> None:
    global running
    running = False


def emit(event: str, **fields: object) -> None:
    payload = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event": event,
        **fields,
    }
    print(json.dumps(payload, ensure_ascii=False), flush=True)


def main() -> int:
    if not os.path.exists(MODEL_PATH):
        emit("fatal", reason="model_not_found", path=MODEL_PATH)
        return 2

    signal.signal(signal.SIGINT, stop)
    signal.signal(signal.SIGTERM, stop)

    session = ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    emit(
        "detector_started",
        model=os.path.basename(MODEL_PATH),
        provider=session.get_providers()[0],
        input_size=list(INPUT_SIZE),
        frame_interval=FRAME_INTERVAL,
        score_threshold=SCORE_THRESHOLD,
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

    frame_number = 0
    inference_number = 0
    failures = 0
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
            if frame_number % FRAME_INTERVAL != 0:
                continue

            tensor, ratio = preprocess(frame, INPUT_SIZE)
            started = time.perf_counter()
            raw_output = session.run(None, {input_name: tensor[None, :, :, :]})[0]
            inference_ms = round((time.perf_counter() - started) * 1000, 2)
            detections = decode_detections(
                raw_output,
                frame.shape,
                ratio,
                INPUT_SIZE,
                SCORE_THRESHOLD,
                NMS_THRESHOLD,
            )
            inference_number += 1
            counts = Counter(item["label"] for item in detections)
            emit(
                "inference",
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

