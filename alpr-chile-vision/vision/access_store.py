from __future__ import annotations

import sqlite3
import threading
from pathlib import Path


class AccessStore:
    """Persist access metadata locally without storing images or video."""

    def __init__(self, database_path: str) -> None:
        if database_path != ":memory:":
            Path(database_path).parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()
        self._connection = sqlite3.connect(
            database_path, check_same_thread=False, isolation_level=None
        )
        self._connection.row_factory = sqlite3.Row
        with self._lock:
            self._connection.execute("PRAGMA journal_mode=WAL")
            self._connection.execute("PRAGMA foreign_keys=ON")
            self._connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS access_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    camera_event_id INTEGER NOT NULL,
                    plate_text TEXT NOT NULL,
                    status TEXT NOT NULL CHECK (status IN ('allowed', 'denied')),
                    direction TEXT NOT NULL CHECK (direction IN ('entry', 'exit')),
                    confidence REAL NOT NULL DEFAULT 0,
                    detected_at TEXT,
                    decided_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS vehicle_presence (
                    plate_text TEXT PRIMARY KEY,
                    entered_at TEXT NOT NULL,
                    entry_event_id INTEGER NOT NULL,
                    FOREIGN KEY (entry_event_id) REFERENCES access_events(id)
                );
                """
            )

    def record_decision(self, event: dict[str, object]) -> None:
        plate_text = str(event.get("plate_text") or "").strip().upper()
        if not plate_text:
            return
        status = str(event["status"])
        direction = str(event["direction"])
        with self._lock:
            self._connection.execute("BEGIN IMMEDIATE")
            try:
                cursor = self._connection.execute(
                    """
                    INSERT INTO access_events (
                        camera_event_id, plate_text, status, direction, confidence,
                        detected_at, decided_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        int(event["id"]),
                        plate_text,
                        status,
                        direction,
                        float(event.get("confidence", 0.0)),
                        event.get("detected_at"),
                        event["decided_at"],
                    ),
                )
                if status == "allowed" and bool(event.get("ocr_confirmed")):
                    if direction == "entry":
                        self._connection.execute(
                            """
                            INSERT OR IGNORE INTO vehicle_presence (
                                plate_text, entered_at, entry_event_id
                            ) VALUES (?, ?, ?)
                            """,
                            (plate_text, event["decided_at"], cursor.lastrowid),
                        )
                    else:
                        self._connection.execute(
                            "DELETE FROM vehicle_presence WHERE plate_text = ?",
                            (plate_text,),
                        )
                self._connection.execute("COMMIT")
            except Exception:
                self._connection.execute("ROLLBACK")
                raise

    def recent_events(self, limit: int = 20) -> list[dict[str, object]]:
        with self._lock:
            rows = self._connection.execute(
                """
                SELECT camera_event_id AS id, plate_text, status, direction,
                       confidence, detected_at, decided_at
                FROM access_events ORDER BY id DESC LIMIT ?
                """,
                (limit,),
            ).fetchall()
        return [dict(row) for row in rows]

    def vehicles_inside(self) -> list[dict[str, object]]:
        with self._lock:
            rows = self._connection.execute(
                """
                SELECT plate_text, entered_at
                FROM vehicle_presence ORDER BY entered_at ASC
                """
            ).fetchall()
        return [dict(row) for row in rows]

    def close(self) -> None:
        with self._lock:
            self._connection.close()
