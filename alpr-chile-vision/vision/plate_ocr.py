from __future__ import annotations

import re
from collections import Counter

import cv2
import numpy as np
import pytesseract
from pytesseract import Output


CHILEAN_PATTERNS = (
    re.compile(r"^[A-Z]{4}[0-9]{2}$"),
    re.compile(r"^[A-Z]{2}[0-9]{4}$"),
)


def normalize_plate_text(value: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", value.upper())


def is_chilean_plate(value: str) -> bool:
    normalized = normalize_plate_text(value)
    return any(pattern.fullmatch(normalized) for pattern in CHILEAN_PATTERNS)


def plate_crop(frame: np.ndarray, bbox: list[int], padding: float = 0.04) -> np.ndarray:
    height, width = frame.shape[:2]
    left, top, right, bottom = bbox
    box_width = right - left
    box_height = bottom - top
    x1 = max(0, int(left - box_width * padding))
    y1 = max(0, int(top - box_height * padding))
    x2 = min(width, int(right + box_width * padding + 0.999))
    y2 = min(height, int(bottom + box_height * padding + 0.999))
    return frame[y1:y2, x1:x2]


def rectify_plate(crop: np.ndarray) -> np.ndarray | None:
    """Find a plate-like quadrilateral and warp it to a front-facing rectangle."""
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blurred, 40, 140)
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    crop_area = crop.shape[0] * crop.shape[1]
    candidates: list[tuple[float, np.ndarray]] = []
    for contour in contours:
        perimeter = cv2.arcLength(contour, True)
        polygon = cv2.approxPolyDP(contour, 0.03 * perimeter, True)
        area = abs(cv2.contourArea(polygon))
        if len(polygon) != 4 or area < crop_area * 0.18:
            continue
        points = polygon.reshape(4, 2).astype(np.float32)
        rect = cv2.minAreaRect(points)
        width, height = rect[1]
        if min(width, height) <= 0:
            continue
        ratio = max(width, height) / min(width, height)
        if 1.7 <= ratio <= 6.5:
            candidates.append((area, points))
    if not candidates:
        return None

    points = max(candidates, key=lambda item: item[0])[1]
    sums = points.sum(axis=1)
    diffs = np.diff(points, axis=1).ravel()
    ordered = np.array(
        [points[np.argmin(sums)], points[np.argmin(diffs)], points[np.argmax(sums)], points[np.argmax(diffs)]],
        dtype=np.float32,
    )
    top_left, top_right, bottom_right, bottom_left = ordered
    target_width = max(
        1,
        round(max(np.linalg.norm(bottom_right - bottom_left), np.linalg.norm(top_right - top_left))),
    )
    target_height = max(
        1,
        round(max(np.linalg.norm(top_right - bottom_right), np.linalg.norm(top_left - bottom_left))),
    )
    if target_width < target_height:
        target_width, target_height = target_height, target_width
    destination = np.array(
        [[0, 0], [target_width - 1, 0], [target_width - 1, target_height - 1], [0, target_height - 1]],
        dtype=np.float32,
    )
    transform = cv2.getPerspectiveTransform(ordered, destination)
    return cv2.warpPerspective(crop, transform, (target_width, target_height))


def reading_consensus(readings: list[str], required: int = 3) -> dict[str, object]:
    valid = [normalize_plate_text(value) for value in readings if is_chilean_plate(value)]
    if not valid:
        return {"text": None, "votes": 0, "samples": 0, "confirmed": False}
    text, votes = Counter(valid).most_common(1)[0]
    return {"text": text, "votes": votes, "samples": len(valid), "confirmed": votes >= required}


def _variants(crop: np.ndarray) -> list[np.ndarray]:
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    target_height = 240
    scale = max(1.0, target_height / max(1, gray.shape[0]))
    enlarged = cv2.resize(
        gray,
        (max(1, round(gray.shape[1] * scale)), max(1, round(gray.shape[0] * scale))),
        interpolation=cv2.INTER_CUBIC,
    )
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8)).apply(enlarged)
    _, otsu = cv2.threshold(clahe, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    adaptive = cv2.adaptiveThreshold(
        clahe, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 7
    )
    return [enlarged, clahe, otsu, adaptive]


def recognize_plate(frame: np.ndarray, bbox: list[int]) -> dict[str, object]:
    crop = plate_crop(frame, bbox)
    if crop.size == 0:
        return {"text": None, "confidence": 0.0, "valid_chilean": False}

    best = {"text": None, "confidence": 0.0, "valid_chilean": False}
    crops = [crop]
    rectified = rectify_plate(crop)
    if rectified is not None:
        crops.insert(0, rectified)
    for candidate_crop in crops:
        for image in _variants(candidate_crop):
            for psm in (6, 7):
                config = f"--psm {psm} -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
                data = pytesseract.image_to_data(image, config=config, output_type=Output.DICT)
                tokens = [token for token in data["text"] if token.strip()]
                text = normalize_plate_text("".join(tokens))
                confidences = [
                    float(value)
                    for value in data["conf"]
                    if str(value) not in {"-1", ""} and float(value) >= 0
                ]
                confidence = round((sum(confidences) / len(confidences)) / 100, 4) if confidences else 0.0
                valid = is_chilean_plate(text)
                score = (1 if valid else 0, confidence, len(text))
                current_score = (
                    1 if best["valid_chilean"] else 0,
                    float(best["confidence"]),
                    len(str(best["text"] or "")),
                )
                if text and score > current_score:
                    best = {"text": text, "confidence": confidence, "valid_chilean": valid}
    return best
