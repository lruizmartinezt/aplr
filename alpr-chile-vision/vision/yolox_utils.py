"""Minimal YOLOX preprocessing and postprocessing helpers.

Derived from the Apache-2.0 licensed Megvii YOLOX ONNXRuntime demo.
"""

from __future__ import annotations

import cv2
import numpy as np


COCO_CLASSES = (
    "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train",
    "truck", "boat", "traffic light", "fire hydrant", "stop sign",
    "parking meter", "bench", "bird", "cat", "dog", "horse", "sheep",
    "cow", "elephant", "bear", "zebra", "giraffe", "backpack", "umbrella",
    "handbag", "tie", "suitcase", "frisbee", "skis", "snowboard",
    "sports ball", "kite", "baseball bat", "baseball glove", "skateboard",
    "surfboard", "tennis racket", "bottle", "wine glass", "cup", "fork",
    "knife", "spoon", "bowl", "banana", "apple", "sandwich", "orange",
    "broccoli", "carrot", "hot dog", "pizza", "donut", "cake", "chair",
    "couch", "potted plant", "bed", "dining table", "toilet", "tv",
    "laptop", "mouse", "remote", "keyboard", "cell phone", "microwave",
    "oven", "toaster", "sink", "refrigerator", "book", "clock", "vase",
    "scissors", "teddy bear", "hair drier", "toothbrush",
)

TARGET_CLASS_IDS = {
    0: "person",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
}


def preprocess(image: np.ndarray, input_size: tuple[int, int]) -> tuple[np.ndarray, float]:
    if image is None or image.size == 0:
        raise ValueError("empty image")

    target_h, target_w = input_size
    padded = np.full((target_h, target_w, 3), 114, dtype=np.uint8)
    ratio = min(target_h / image.shape[0], target_w / image.shape[1])
    resized = cv2.resize(
        image,
        (int(image.shape[1] * ratio), int(image.shape[0] * ratio)),
        interpolation=cv2.INTER_LINEAR,
    )
    padded[: resized.shape[0], : resized.shape[1]] = resized
    tensor = padded.transpose(2, 0, 1).astype(np.float32)
    return np.ascontiguousarray(tensor), ratio


def demo_postprocess(outputs: np.ndarray, input_size: tuple[int, int]) -> np.ndarray:
    grids: list[np.ndarray] = []
    expanded_strides: list[np.ndarray] = []

    for stride in (8, 16, 32):
        hsize, wsize = input_size[0] // stride, input_size[1] // stride
        xv, yv = np.meshgrid(np.arange(wsize), np.arange(hsize))
        grid = np.stack((xv, yv), axis=2).reshape(1, -1, 2)
        grids.append(grid)
        expanded_strides.append(np.full((*grid.shape[:2], 1), stride))

    grid = np.concatenate(grids, axis=1)
    strides = np.concatenate(expanded_strides, axis=1)
    decoded = outputs.copy()
    decoded[..., :2] = (decoded[..., :2] + grid) * strides
    decoded[..., 2:4] = np.exp(decoded[..., 2:4]) * strides
    return decoded


def nms(boxes: np.ndarray, scores: np.ndarray, threshold: float) -> list[int]:
    if boxes.size == 0:
        return []

    x1, y1, x2, y2 = boxes.T
    areas = (x2 - x1 + 1) * (y2 - y1 + 1)
    order = scores.argsort()[::-1]
    keep: list[int] = []

    while order.size > 0:
        index = int(order[0])
        keep.append(index)
        xx1 = np.maximum(x1[index], x1[order[1:]])
        yy1 = np.maximum(y1[index], y1[order[1:]])
        xx2 = np.minimum(x2[index], x2[order[1:]])
        yy2 = np.minimum(y2[index], y2[order[1:]])
        width = np.maximum(0.0, xx2 - xx1 + 1)
        height = np.maximum(0.0, yy2 - yy1 + 1)
        overlap = width * height
        iou = overlap / (areas[index] + areas[order[1:]] - overlap)
        order = order[np.where(iou <= threshold)[0] + 1]

    return keep


def multiclass_nms(
    boxes: np.ndarray,
    scores: np.ndarray,
    score_threshold: float,
    nms_threshold: float,
) -> np.ndarray | None:
    detections: list[np.ndarray] = []
    for class_id in range(scores.shape[1]):
        class_scores = scores[:, class_id]
        valid = class_scores > score_threshold
        if not valid.any():
            continue
        valid_boxes = boxes[valid]
        valid_scores = class_scores[valid]
        for index in nms(valid_boxes, valid_scores, nms_threshold):
            detections.append(
                np.array([*valid_boxes[index], valid_scores[index], class_id], dtype=np.float32)
            )
    if not detections:
        return None
    return np.stack(detections)


def decode_detections(
    raw_output: np.ndarray,
    image_shape: tuple[int, int, int],
    ratio: float,
    input_size: tuple[int, int],
    score_threshold: float,
    nms_threshold: float,
) -> list[dict[str, object]]:
    predictions = demo_postprocess(raw_output, input_size)[0]
    boxes = predictions[:, :4]
    scores = predictions[:, 4:5] * predictions[:, 5:]

    boxes_xyxy = np.empty_like(boxes)
    boxes_xyxy[:, 0] = boxes[:, 0] - boxes[:, 2] / 2
    boxes_xyxy[:, 1] = boxes[:, 1] - boxes[:, 3] / 2
    boxes_xyxy[:, 2] = boxes[:, 0] + boxes[:, 2] / 2
    boxes_xyxy[:, 3] = boxes[:, 1] + boxes[:, 3] / 2
    boxes_xyxy /= ratio

    detections = multiclass_nms(boxes_xyxy, scores, score_threshold, nms_threshold)
    if detections is None:
        return []

    image_h, image_w = image_shape[:2]
    result: list[dict[str, object]] = []
    for x1, y1, x2, y2, score, class_id_float in detections:
        class_id = int(class_id_float)
        if class_id not in TARGET_CLASS_IDS:
            continue
        result.append(
            {
                "class_id": class_id,
                "label": TARGET_CLASS_IDS[class_id],
                "score": round(float(score), 4),
                "box": [
                    max(0, min(image_w - 1, int(x1))),
                    max(0, min(image_h - 1, int(y1))),
                    max(0, min(image_w - 1, int(x2))),
                    max(0, min(image_h - 1, int(y2))),
                ],
            }
        )
    return result

