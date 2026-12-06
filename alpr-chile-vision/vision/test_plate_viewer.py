from access_store import AccessStore
from plate_viewer import app, viewer


def test_viewer_home_renders_monitor() -> None:
    client = app.test_client()
    response = client.get("/")
    assert response.status_code == 200
    assert b"ALPR CHILE VISION" in response.data
    assert b"stream.mjpg" in response.data


def test_status_declares_metadata_only_persistence() -> None:
    client = app.test_client()
    response = client.get("/api/status")
    assert response.status_code == 200
    assert response.get_json()["persistence"] == "metadata_only"
    assert "vehicles_inside" in response.get_json()


def test_access_decision_is_manual_and_does_not_trigger_physical_access() -> None:
    client = app.test_client()
    persistent_store = viewer.access_store
    viewer.access_store = AccessStore(":memory:")
    viewer.access_event = {
        "id": 99, "status": "pending", "confidence": 0.8,
        "plate_text": "TDRG41", "ocr_confirmed": True,
        "detected_at": "2026-11-16T10:00:00+00:00",
    }
    response = client.post(
        "/api/access-decision", json={"event_id": 99, "decision": "allow"}
    )
    assert response.status_code == 200
    assert response.get_json()["event"]["status"] == "allowed"
    assert response.get_json()["physical_access_triggered"] is False
    assert viewer.decision_history[0]["direction"] == "entry"
    viewer.access_event = None
    viewer.last_decision = None
    viewer.decision_history.clear()
    viewer.access_store.close()
    viewer.access_store = persistent_store


def test_access_decision_rejects_invalid_value() -> None:
    client = app.test_client()
    viewer.access_event = {"id": 100, "status": "pending", "confidence": 0.8}
    response = client.post(
        "/api/access-decision", json={"event_id": 100, "decision": "open_gate"}
    )
    assert response.status_code == 400
    viewer.access_event = None


def test_pending_event_accepts_async_ocr_with_zero_reported_confidence() -> None:
    viewer.access_event = {
        "id": 101,
        "status": "pending",
        "confidence": 0.75,
        "plate_text": None,
        "ocr_confidence": 0.0,
    }
    viewer.alert_armed = False
    viewer.update_access_event(
        [
            {
                "label": "license_plate",
                "confidence": 0.75,
                "plate_text": "TDRG41",
                "ocr_confidence": 0.0,
                "valid_chilean": True,
                "ocr_confirmed": True,
                "consensus_votes": 3,
            }
        ]
    )
    assert viewer.access_event["plate_text"] == "TDRG41"
    assert viewer.access_event["valid_chilean"] is True
    assert viewer.access_event["ocr_confirmed"] is True
    viewer.access_event = None
    viewer.alert_armed = True
