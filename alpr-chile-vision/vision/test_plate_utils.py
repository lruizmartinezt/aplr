import numpy as np

from plate_utils import decode_ssd_detections


def test_decodes_plate_to_pixel_coordinates() -> None:
    output = np.array([[[[0, 2, 0.91, 0.10, 0.20, 0.60, 0.50]]]], dtype=np.float32)
    assert decode_ssd_detections(output, (480, 848, 3), 0.5) == [
        {"label": "license_plate", "confidence": 0.91, "bbox": [85, 96, 509, 240]}
    ]


def test_filters_low_confidence_and_unknown_labels() -> None:
    output = np.array(
        [[[[0, 2, 0.2, 0.1, 0.1, 0.2, 0.2], [0, 9, 0.9, 0.1, 0.1, 0.2, 0.2]]]],
        dtype=np.float32,
    )
    assert decode_ssd_detections(output, (100, 100, 3), 0.5) == []


def test_clips_coordinates_and_rejects_empty_boxes() -> None:
    output = np.array(
        [[[[0, 1, 0.8, -0.2, -0.1, 1.2, 1.1], [0, 2, 0.8, 0.5, 0.5, 0.4, 0.4]]]],
        dtype=np.float32,
    )
    assert decode_ssd_detections(output, (50, 80, 3), 0.5) == [
        {"label": "vehicle", "confidence": 0.8, "bbox": [0, 0, 79, 49]}
    ]
