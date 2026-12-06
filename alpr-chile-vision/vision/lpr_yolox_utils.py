from __future__ import annotations

import cv2
import numpy as np


INPUT_SIZE = 640
OUTPUT_ROWS = 8400


def preprocess_plate(frame: np.ndarray) -> tuple[np.ndarray, dict[str, int | float]]:
    """Match the Android detector's RGB CHW 0..255 centered letterbox."""
    height, width = frame.shape[:2]
    scale = min(INPUT_SIZE / width, INPUT_SIZE / height)
    resized_width = max(1, min(INPUT_SIZE, int(width * scale + 0.5)))
    resized_height = max(1, min(INPUT_SIZE, int(height * scale + 0.5)))
    pad_x = (INPUT_SIZE - resized_width) // 2
    pad_y = (INPUT_SIZE - resized_height) // 2

    resized = cv2.resize(frame, (resized_width, resized_height), interpolation=cv2.INTER_LINEAR)
    canvas = np.full((INPUT_SIZE, INPUT_SIZE, 3), 114, dtype=np.uint8)
    canvas[pad_y : pad_y + resized_height, pad_x : pad_x + resized_width] = resized
    rgb = cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB)
    tensor = np.ascontiguousarray(rgb.transpose(2, 0, 1), dtype=np.float32)[None, ...]
    mapping: dict[str, int | float] = {
        "width": width,
        "height": height,
        "resized_width": resized_width,
        "resized_height": resized_height,
        "pad_x": pad_x,
        "pad_y": pad_y,
    }
    return tensor, mapping


def _iou(first: dict[str, object], second: dict[str, object]) -> float:
    a = first["bbox"]
    b = second["bbox"]
    left = max(a[0], b[0])
    top = max(a[1], b[1])
    right = min(a[2], b[2])
    bottom = min(a[3], b[3])
    intersection = max(0, right - left) * max(0, bottom - top)
    area_a = max(0, a[2] - a[0]) * max(0, a[3] - a[1])
    area_b = max(0, b[2] - b[0]) * max(0, b[3] - b[1])
    union = area_a + area_b - intersection
    return intersection / union if union > 0 else 0.0


def decode_plate_detections(
    output: np.ndarray,
    mapping: dict[str, int | float],
    confidence_threshold: float = 0.35,
    nms_threshold: float = 0.45,
) -> list[dict[str, object]]:
    rows = np.asarray(output, dtype=np.float32).reshape(-1, 6)
    if rows.shape[0] != OUTPUT_ROWS:
        raise ValueError(f"Salida YOLOX incompatible: {rows.shape}")

    width = int(mapping["width"])
    height = int(mapping["height"])
    scale_x = float(mapping["resized_width"]) / width
    scale_y = float(mapping["resized_height"]) / height
    pad_x = int(mapping["pad_x"])
    pad_y = int(mapping["pad_y"])
    candidates: list[dict[str, object]] = []

    for cx, cy, box_width, box_height, objectness, class_score in rows:
        values = (cx, cy, box_width, box_height, objectness, class_score)
        if not np.isfinite(values).all() or box_width <= 0 or box_height <= 0:
            continue
        if not 0 <= objectness <= 1 or not 0 <= class_score <= 1:
            continue
        score = float(objectness * class_score)
        if score < confidence_threshold:
            continue

        left = max(0.0, min(float(width), (float(cx - box_width / 2) - pad_x) / scale_x))
        top = max(0.0, min(float(height), (float(cy - box_height / 2) - pad_y) / scale_y))
        right = max(0.0, min(float(width), (float(cx + box_width / 2) - pad_x) / scale_x))
        bottom = max(0.0, min(float(height), (float(cy + box_height / 2) - pad_y) / scale_y))
        if right - left < 2 or bottom - top < 2:
            continue
        candidates.append(
            {
                "label": "license_plate",
                "confidence": round(score, 4),
                "bbox": [round(left), round(top), round(right), round(bottom)],
            }
        )

    kept: list[dict[str, object]] = []
    for candidate in sorted(candidates, key=lambda item: item["confidence"], reverse=True)[:300]:
        if all(_iou(candidate, existing) <= nms_threshold for existing in kept):
            kept.append(candidate)
        if len(kept) >= 20:
            break
    return kept
