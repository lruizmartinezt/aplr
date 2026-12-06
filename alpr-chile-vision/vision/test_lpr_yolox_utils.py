import numpy as np

from lpr_yolox_utils import decode_plate_detections, preprocess_plate


def test_preprocess_matches_android_contract() -> None:
    frame = np.zeros((480, 848, 3), dtype=np.uint8)
    tensor, mapping = preprocess_plate(frame)
    assert tensor.shape == (1, 3, 640, 640)
    assert tensor.dtype == np.float32
    assert mapping == {
        "width": 848,
        "height": 480,
        "resized_width": 640,
        "resized_height": 362,
        "pad_x": 0,
        "pad_y": 139,
    }


def test_decode_restores_box_and_applies_nms() -> None:
    output = np.zeros((1, 8400, 6), dtype=np.float32)
    output[0, 0] = [320, 320, 200, 80, 0.9, 0.8]
    output[0, 1] = [321, 321, 200, 80, 0.8, 0.8]
    mapping = {
        "width": 640,
        "height": 640,
        "resized_width": 640,
        "resized_height": 640,
        "pad_x": 0,
        "pad_y": 0,
    }
    detections = decode_plate_detections(output, mapping)
    assert detections == [
        {"label": "license_plate", "confidence": 0.72, "bbox": [220, 280, 420, 360]}
    ]


def test_decode_filters_low_confidence() -> None:
    output = np.zeros((1, 8400, 6), dtype=np.float32)
    output[0, 0] = [320, 320, 100, 50, 0.5, 0.5]
    mapping = {
        "width": 640,
        "height": 640,
        "resized_width": 640,
        "resized_height": 640,
        "pad_x": 0,
        "pad_y": 0,
    }
    assert decode_plate_detections(output, mapping) == []
