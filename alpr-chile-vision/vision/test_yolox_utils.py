import unittest

import numpy as np

from yolox_utils import demo_postprocess, multiclass_nms, preprocess


class YoloXUtilsTests(unittest.TestCase):
    def test_preprocess_produces_expected_tensor_and_ratio(self) -> None:
        image = np.zeros((100, 200, 3), dtype=np.uint8)
        tensor, ratio = preprocess(image, (416, 416))
        self.assertEqual(tensor.shape, (3, 416, 416))
        self.assertEqual(tensor.dtype, np.float32)
        self.assertEqual(ratio, 2.08)

    def test_demo_postprocess_preserves_expected_shape(self) -> None:
        anchors = (52 * 52) + (26 * 26) + (13 * 13)
        output = np.zeros((1, anchors, 85), dtype=np.float32)
        decoded = demo_postprocess(output, (416, 416))
        self.assertEqual(decoded.shape, output.shape)

    def test_multiclass_nms_keeps_best_overlapping_box(self) -> None:
        boxes = np.array([[0, 0, 100, 100], [5, 5, 105, 105]], dtype=np.float32)
        scores = np.zeros((2, 80), dtype=np.float32)
        scores[:, 2] = [0.9, 0.8]
        detections = multiclass_nms(boxes, scores, score_threshold=0.3, nms_threshold=0.45)
        self.assertIsNotNone(detections)
        assert detections is not None
        self.assertEqual(len(detections), 1)
        self.assertEqual(detections[0, 4], np.float32(0.9))


if __name__ == "__main__":
    unittest.main()

