from __future__ import annotations

import numpy as np


LABELS = {1: "vehicle", 2: "license_plate"}


def decode_ssd_detections(
    output: np.ndarray,
    frame_shape: tuple[int, ...],
    score_threshold: float,
) -> list[dict[str, object]]:
    """Convert OpenVINO SSD rows into clipped pixel-space detections."""
    height, width = frame_shape[:2]
    detections: list[dict[str, object]] = []

    for row in np.asarray(output).reshape(-1, 7):
        image_id, label_id, confidence, x_min, y_min, x_max, y_max = row
        if image_id < 0 or confidence < score_threshold:
            continue

        label = LABELS.get(int(label_id))
        if label is None:
            continue

        left = max(0, min(width - 1, round(float(x_min) * width)))
        top = max(0, min(height - 1, round(float(y_min) * height)))
        right = max(0, min(width - 1, round(float(x_max) * width)))
        bottom = max(0, min(height - 1, round(float(y_max) * height)))
        if right <= left or bottom <= top:
            continue

        detections.append(
            {
                "label": label,
                "confidence": round(float(confidence), 4),
                "bbox": [left, top, right, bottom],
            }
        )

    return detections
