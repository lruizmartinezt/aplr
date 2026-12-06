import cv2
import numpy as np

from plate_ocr import is_chilean_plate, normalize_plate_text, reading_consensus, recognize_plate


def test_normalizes_common_chilean_separators() -> None:
    assert normalize_plate_text("TD·RG·41") == "TDRG41"
    assert normalize_plate_text("pt-cl-23") == "PTCL23"


def test_validates_current_and_legacy_chilean_formats() -> None:
    assert is_chilean_plate("TDRG41")
    assert is_chilean_plate("AB1234")
    assert not is_chilean_plate("ABC123")


def test_reads_synthetic_plate_crop() -> None:
    frame = np.full((180, 520, 3), 255, dtype=np.uint8)
    cv2.putText(frame, "TDRG41", (24, 125), cv2.FONT_HERSHEY_SIMPLEX, 2.8, (0, 0, 0), 7, cv2.LINE_AA)
    result = recognize_plate(frame, [0, 0, 520, 180])
    assert result["text"] == "TDRG41"
    assert result["valid_chilean"] is True


def test_consensus_requires_three_matching_valid_readings() -> None:
    tentative = reading_consensus(["TDRG41", "TDRG41", "SA4328"])
    assert tentative == {"text": "TDRG41", "votes": 2, "samples": 3, "confirmed": False}
    confirmed = reading_consensus(["TDRG41", "TDRG41", "SA4328", "TDRG41"])
    assert confirmed["text"] == "TDRG41"
    assert confirmed["votes"] == 3
    assert confirmed["confirmed"] is True
