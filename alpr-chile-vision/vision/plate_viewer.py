from __future__ import annotations

import os
import hashlib
import threading
import time
from collections import Counter, deque
from concurrent.futures import Future, ThreadPoolExecutor
from datetime import datetime, timezone

import cv2
import numpy as np
from flask import Flask, Response, jsonify, render_template, request
import onnxruntime as ort

from lpr_yolox_utils import decode_plate_detections, preprocess_plate
from access_store import AccessStore
from plate_ocr import reading_consensus, recognize_plate


def env_float(name: str, default: float) -> float:
    return float(os.getenv(name, str(default)))


def env_int(name: str, default: int) -> int:
    return int(os.getenv(name, str(default)))


STREAM_URL = os.getenv("STREAM_URL", "rtsp://host.docker.internal:8554/cw300")
MODEL_PATH = os.getenv(
    "PLATE_MODEL_PATH",
    "/models/plate_yolox_tiny_640.onnx",
)
MODEL_SHA256 = "e5350bb2152eb44fa129b2438d1e39bbbf3c27accfe51cd893ce6e17d028d0b9"
SCORE_THRESHOLD = env_float("PLATE_SCORE_THRESHOLD", 0.35)
FRAME_INTERVAL = max(1, env_int("FRAME_INTERVAL", 3))
OPEN_TIMEOUT_MS = env_int("OPEN_TIMEOUT_MS", 10_000)
READ_TIMEOUT_MS = env_int("READ_TIMEOUT_MS", 10_000)
JPEG_QUALITY = max(50, min(95, env_int("JPEG_QUALITY", 82)))
CAMERA_DIRECTION = os.getenv("CAMERA_DIRECTION", "entry").lower()
ACCESS_DB_PATH = os.getenv("ACCESS_DB_PATH", "/data/alpr.db")
if CAMERA_DIRECTION not in {"entry", "exit"}:
    CAMERA_DIRECTION = "entry"

app = Flask(__name__)


class PlateViewer:
    def __init__(self) -> None:
        self.condition = threading.Condition()
        self.stop_event = threading.Event()
        self.latest_jpeg: bytes | None = None
        self.event_sequence = 0
        self.alert_armed = True
        self.absent_inferences = 0
        self.access_event: dict[str, object] | None = None
        self.last_decision: dict[str, object] | None = None
        self.access_store = AccessStore(ACCESS_DB_PATH)
        self.decision_history: deque[dict[str, object]] = deque(
            self.access_store.recent_events(), maxlen=20
        )
        self.ocr_executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="plate-ocr")
        self.ocr_future: Future[dict[str, object]] | None = None
        self.ocr_result: dict[str, object] = {
            "text": None,
            "confidence": 0.0,
            "valid_chilean": False,
        }
        self.ocr_last_submit = 0.0
        self.ocr_votes: deque[str] = deque(maxlen=7)
        self.status: dict[str, object] = {
            "state": "starting",
            "message": "Inicializando modelo",
            "resolution": None,
            "source_fps": 0,
            "display_fps": 0,
            "inference_ms": 0,
            "frame": 0,
            "counts": {},
            "detections": [],
            "score_threshold": SCORE_THRESHOLD,
            "persistence": "metadata_only",
            "updated_at": None,
            "access_event": None,
            "last_decision": None,
            "decision_history": [],
            "camera_direction": CAMERA_DIRECTION,
            "vehicles_inside": [],
            "occupancy_count": 0,
        }
        self.thread = threading.Thread(target=self.run, name="plate-viewer", daemon=True)

    def start(self) -> None:
        self.thread.start()

    def update_status(self, **fields: object) -> None:
        with self.condition:
            self.status.update(fields)

    def snapshot(self) -> dict[str, object]:
        with self.condition:
            snapshot = dict(self.status)
            snapshot["access_event"] = dict(self.access_event) if self.access_event else None
            snapshot["last_decision"] = dict(self.last_decision) if self.last_decision else None
            snapshot["decision_history"] = [dict(item) for item in self.decision_history]
            snapshot["vehicles_inside"] = self.access_store.vehicles_inside()
            snapshot["occupancy_count"] = len(snapshot["vehicles_inside"])
            return snapshot

    def update_access_event(self, detections: list[dict[str, object]]) -> None:
        with self.condition:
            if detections:
                self.absent_inferences = 0
                if self.alert_armed and self.access_event is None:
                    self.event_sequence += 1
                    best = max(detections, key=lambda item: float(item["confidence"]))
                    self.access_event = {
                        "id": self.event_sequence,
                        "status": "pending",
                        "confidence": best["confidence"],
                        "detected_at": datetime.now(timezone.utc).isoformat(),
                        "plate_text": best.get("plate_text"),
                        "ocr_confidence": best.get("ocr_confidence", 0.0),
                        "valid_chilean": best.get("valid_chilean", False),
                        "ocr_confirmed": best.get("ocr_confirmed", False),
                        "consensus_votes": best.get("consensus_votes", 0),
                        "consensus_required": 3,
                    }
                    self.alert_armed = False
                elif self.access_event is not None:
                    best = max(detections, key=lambda item: float(item.get("ocr_confidence", 0.0)))
                    if best.get("plate_text") and (
                        best.get("ocr_confirmed")
                        or not self.access_event.get("plate_text")
                        or best.get("plate_text") != self.access_event.get("plate_text")
                    ):
                        self.access_event.update(
                            plate_text=best["plate_text"],
                            ocr_confidence=best.get("ocr_confidence", 0.0),
                            valid_chilean=best.get("valid_chilean", False),
                            ocr_confirmed=best.get("ocr_confirmed", False),
                            consensus_votes=best.get("consensus_votes", 0),
                        )
            else:
                self.absent_inferences += 1
                if self.access_event is None and self.absent_inferences >= 10:
                    self.alert_armed = True
                    self.ocr_result = {
                        "text": None,
                        "confidence": 0.0,
                        "valid_chilean": False,
                    }
                    self.ocr_votes.clear()

    def decide_access(self, event_id: int, decision: str) -> tuple[dict[str, object] | None, str | None]:
        if decision not in {"allow", "deny"}:
            return None, "decision_invalid"
        with self.condition:
            if self.access_event is None:
                return None, "event_not_pending"
            if int(self.access_event["id"]) != event_id:
                return None, "event_mismatch"
            if not self.access_event.get("ocr_confirmed") or not self.access_event.get("plate_text"):
                return None, "ocr_not_confirmed"
            decided = {
                **self.access_event,
                "status": "allowed" if decision == "allow" else "denied",
                "decided_at": datetime.now(timezone.utc).isoformat(),
                "direction": CAMERA_DIRECTION,
            }
            self.last_decision = decided
            self.access_store.record_decision(decided)
            self.decision_history.appendleft(decided)
            self.access_event = None
            return dict(decided), None

    def stream(self):
        previous: bytes | None = None
        while not self.stop_event.is_set():
            with self.condition:
                self.condition.wait_for(
                    lambda: self.latest_jpeg is not None and self.latest_jpeg is not previous,
                    timeout=2,
                )
                frame = self.latest_jpeg
            if frame is None or frame is previous:
                continue
            previous = frame
            yield b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + frame + b"\r\n"

    def open_capture(self) -> cv2.VideoCapture | None:
        capture = cv2.VideoCapture()
        capture.set(cv2.CAP_PROP_OPEN_TIMEOUT_MSEC, OPEN_TIMEOUT_MS)
        capture.set(cv2.CAP_PROP_READ_TIMEOUT_MSEC, READ_TIMEOUT_MS)
        capture.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        if not capture.open(STREAM_URL, cv2.CAP_FFMPEG):
            capture.release()
            return None
        return capture

    @staticmethod
    def draw_detections(frame: np.ndarray, detections: list[dict[str, object]]) -> None:
        colors = {"license_plate": (50, 196, 255)}
        labels = {"license_plate": "Patente"}
        for detection in detections:
            label = str(detection["label"])
            confidence = float(detection["confidence"])
            left, top, right, bottom = (int(value) for value in detection["bbox"])
            color = colors.get(label, (255, 255, 255))
            cv2.rectangle(frame, (left, top), (right, bottom), color, 2)
            plate_text = str(detection.get("plate_text") or "")
            caption = f"{plate_text or labels.get(label, label)} {confidence:.0%}"
            (text_width, text_height), _ = cv2.getTextSize(
                caption, cv2.FONT_HERSHEY_SIMPLEX, 0.52, 1
            )
            banner_top = max(0, top - text_height - 12)
            cv2.rectangle(
                frame,
                (left, banner_top),
                (min(frame.shape[1] - 1, left + text_width + 12), top),
                color,
                -1,
            )
            cv2.putText(
                frame,
                caption,
                (left + 6, max(text_height + 1, top - 6)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.52,
                (15, 23, 32),
                1,
                cv2.LINE_AA,
            )

    def run(self) -> None:
        try:
            with open(MODEL_PATH, "rb") as model_file:
                checksum = hashlib.sha256(model_file.read()).hexdigest()
            if checksum != MODEL_SHA256:
                raise ValueError("El modelo YOLOX no coincide con la versión verificada")
            session = ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])
            input_info = session.get_inputs()[0]
            output_info = session.get_outputs()[0]
            if (
                input_info.name != "images"
                or len(input_info.shape) != 4
                or input_info.shape[1] != 3
            ):
                raise ValueError(f"Entrada YOLOX incompatible: {input_info.name} {input_info.shape}")
            if (
                output_info.name != "output"
                or len(output_info.shape) != 3
            ):
                raise ValueError(f"Salida YOLOX incompatible: {output_info.name} {output_info.shape}")
        except Exception as exc:
            self.update_status(state="error", message=f"No se pudo cargar el modelo: {exc}")
            return

        frame_number = 0
        detections: list[dict[str, object]] = []
        inference_ms = 0.0
        frame_times: deque[float] = deque(maxlen=30)

        while not self.stop_event.is_set():
            self.update_status(state="connecting", message="Conectando con la CW300")
            capture = self.open_capture()
            if capture is None:
                self.update_status(
                    state="offline",
                    message="Sin video. Verifica que go2rtc esté activo.",
                )
                self.stop_event.wait(2)
                continue

            width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
            source_fps = round(float(capture.get(cv2.CAP_PROP_FPS)), 1)
            self.update_status(
                state="online",
                message="Video y detección activos",
                resolution=f"{width} × {height}",
                source_fps=source_fps,
            )
            failures = 0

            try:
                while not self.stop_event.is_set():
                    ok, frame = capture.read()
                    if not ok or frame is None:
                        failures += 1
                        if failures >= 10:
                            break
                        time.sleep(0.05)
                        continue

                    failures = 0
                    frame_number += 1
                    now = time.perf_counter()
                    frame_times.append(now)
                    if frame_number % FRAME_INTERVAL == 0:
                        tensor, mapping = preprocess_plate(frame)
                        started = time.perf_counter()
                        raw_output = session.run(["output"], {"images": tensor})[0]
                        inference_ms = round((time.perf_counter() - started) * 1000, 2)
                        detections = decode_plate_detections(
                            raw_output, mapping, SCORE_THRESHOLD
                        )
                        if self.ocr_future is not None and self.ocr_future.done():
                            try:
                                self.ocr_result = self.ocr_future.result()
                                if self.ocr_result.get("valid_chilean") and self.ocr_result.get("text"):
                                    self.ocr_votes.append(str(self.ocr_result["text"]))
                                consensus = reading_consensus(list(self.ocr_votes), required=3)
                                if consensus["text"]:
                                    self.ocr_result["text"] = consensus["text"]
                                self.ocr_result["ocr_confirmed"] = consensus["confirmed"]
                                self.ocr_result["consensus_votes"] = consensus["votes"]
                            except Exception:
                                self.ocr_result = {
                                    "text": None,
                                    "confidence": 0.0,
                                    "valid_chilean": False,
                                }
                            self.ocr_future = None

                        if detections and self.ocr_future is None and (
                            not self.ocr_result.get("ocr_confirmed")
                            and now - self.ocr_last_submit >= 0.7
                        ):
                            best_detection = max(
                                detections, key=lambda item: float(item["confidence"])
                            )
                            self.ocr_future = self.ocr_executor.submit(
                                recognize_plate, frame.copy(), list(best_detection["bbox"])
                            )
                            self.ocr_last_submit = now

                        for detection in detections:
                            detection.update(
                                plate_text=self.ocr_result["text"],
                                ocr_confidence=self.ocr_result["confidence"],
                                valid_chilean=self.ocr_result["valid_chilean"],
                                ocr_confirmed=self.ocr_result.get("ocr_confirmed", False),
                                consensus_votes=self.ocr_result.get("consensus_votes", 0),
                            )
                        self.update_access_event(detections)

                    self.draw_detections(frame, detections)
                    encoded, buffer = cv2.imencode(
                        ".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY]
                    )
                    if not encoded:
                        continue

                    display_fps = 0.0
                    if len(frame_times) > 1:
                        elapsed = frame_times[-1] - frame_times[0]
                        display_fps = round((len(frame_times) - 1) / elapsed, 1) if elapsed else 0
                    counts = Counter(item["label"] for item in detections)
                    updated_at = datetime.now(timezone.utc).isoformat()
                    with self.condition:
                        self.latest_jpeg = buffer.tobytes()
                        self.status.update(
                            state="online",
                            message="Video y detección activos",
                            display_fps=display_fps,
                            inference_ms=inference_ms,
                            frame=frame_number,
                            counts=dict(sorted(counts.items())),
                            detections=detections,
                            updated_at=updated_at,
                        )
                        self.condition.notify_all()
            finally:
                capture.release()

            self.update_status(state="reconnecting", message="Reconectando el video")
            self.stop_event.wait(1)


viewer = PlateViewer()


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/stream.mjpg")
def stream():
    return Response(viewer.stream(), mimetype="multipart/x-mixed-replace; boundary=frame")


@app.get("/api/status")
def status():
    return jsonify(viewer.snapshot())


@app.get("/health")
def health():
    status_snapshot = viewer.snapshot()
    code = 200 if status_snapshot["state"] != "error" else 503
    return jsonify({"status": status_snapshot["state"]}), code


@app.post("/api/access-decision")
def access_decision():
    payload = request.get_json(silent=True) or {}
    try:
        event_id = int(payload.get("event_id"))
    except (TypeError, ValueError):
        return jsonify({"error": "event_id_invalid"}), 400
    decided, error = viewer.decide_access(event_id, str(payload.get("decision", "")))
    if error:
        return jsonify({"error": error}), 409 if error != "decision_invalid" else 400
    return jsonify({"event": decided, "physical_access_triggered": False})


if __name__ == "__main__":
    viewer.start()
    app.run(host="0.0.0.0", port=8080, threaded=True, debug=False)
