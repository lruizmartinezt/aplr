from access_store import AccessStore


def event(event_id: int, status: str, direction: str, decided_at: str) -> dict[str, object]:
    return {
        "id": event_id,
        "plate_text": "TDRG41",
        "status": status,
        "direction": direction,
        "confidence": 0.8,
        "detected_at": decided_at,
        "decided_at": decided_at,
        "ocr_confirmed": True,
    }


def test_authorized_entry_and_exit_update_presence() -> None:
    store = AccessStore(":memory:")
    store.record_decision(event(1, "allowed", "entry", "2026-11-16T10:00:00+00:00"))
    assert store.vehicles_inside() == [
        {"plate_text": "TDRG41", "entered_at": "2026-11-16T10:00:00+00:00"}
    ]
    store.record_decision(event(2, "allowed", "exit", "2026-11-16T11:00:00+00:00"))
    assert store.vehicles_inside() == []


def test_denied_and_duplicate_entry_do_not_change_presence() -> None:
    store = AccessStore(":memory:")
    store.record_decision(event(1, "allowed", "entry", "2026-11-16T10:00:00+00:00"))
    store.record_decision(event(2, "allowed", "entry", "2026-11-16T10:30:00+00:00"))
    store.record_decision(event(3, "denied", "exit", "2026-11-16T11:00:00+00:00"))
    assert store.vehicles_inside()[0]["entered_at"] == "2026-11-16T10:00:00+00:00"
    assert len(store.recent_events()) == 3
