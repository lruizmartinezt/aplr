const byId = (id) => document.getElementById(id);
let activeEventId = null;

function renderDetections(detections) {
  const list = byId("detection-list");
  if (!detections.length) {
    list.innerHTML = '<p class="empty-state">Sin detecciones en el fotograma actual.</p>';
    return;
  }
  list.innerHTML = detections.map((item) => {
    const label = item.plate_text || "Patente sin lectura";
    const state = item.ocr_confirmed ? "confirmada" : "tentativa";
    return `<div class="detection-row"><strong>${label}</strong><span>${state} · ${Math.round(item.confidence * 100)}%</span></div>`;
  }).join("");
}

function renderAccessEvent(event) {
  const overlay = byId("decision-overlay");
  if (!event || event.status !== "pending") {
    overlay.hidden = true;
    activeEventId = null;
    return;
  }
  activeEventId = event.id;
  const confirmed = Boolean(event.ocr_confirmed);
  byId("decision-plate").textContent = confirmed
    ? event.plate_text
    : event.plate_text
      ? `Tentativa: ${event.plate_text} (${event.consensus_votes || 1}/3)`
      : "Lectura pendiente";
  byId("decision-plate").className = `plate-reading ${confirmed ? "valid" : "pending"}`;
  document.querySelectorAll(".decision-button").forEach((button) => { button.disabled = !confirmed; });
  byId("decision-warning").textContent = confirmed
    ? "Lectura confirmada por consenso. Solo se guardan metadatos locales y no se acciona una barrera física."
    : "Esperando 3 lecturas coincidentes antes de habilitar la decisión.";
  byId("decision-confidence").textContent = `${Math.round(event.confidence * 100)}%`;
  byId("decision-error").hidden = true;
  overlay.hidden = false;
}

function renderHistory(history, direction) {
  const list = byId("activity-list");
  const allowed = history.filter((item) => item.status === "allowed").length;
  const denied = history.filter((item) => item.status === "denied").length;
  byId("allowed-count").textContent = allowed;
  byId("denied-count").textContent = denied;
  byId("camera-direction").textContent = direction === "exit" ? "Salida" : "Entrada";
  if (!history.length) {
    list.innerHTML = '<p class="empty-state">Las decisiones aparecerán aquí.</p>';
    return;
  }
  list.innerHTML = history.map((item) => {
    const allowed = item.status === "allowed";
    const movement = item.direction === "exit" ? "Salida" : "Entrada";
    const time = new Date(item.decided_at).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
    return `<article class="activity-row ${allowed ? "allowed" : "denied"}">
      <span class="activity-mark"></span>
      <div><strong>${item.plate_text || "Patente sin lectura"}</strong><small>${movement} · ${allowed ? "Autorizado" : "Denegado"}${item.ocr_confirmed ? "" : " · Lectura tentativa"}</small></div>
      <time>${time}</time>
    </article>`;
  }).join("");
}

function formatDuration(enteredAt) {
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - new Date(enteredAt).getTime()) / 60000));
  if (elapsedMinutes < 1) return "menos de 1 min";
  if (elapsedMinutes < 60) return `${elapsedMinutes} min`;
  const hours = Math.floor(elapsedMinutes / 60);
  const minutes = elapsedMinutes % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

function renderOccupancy(vehicles) {
  byId("occupancy-count").textContent = vehicles.length;
  const list = byId("occupancy-list");
  if (!vehicles.length) {
    list.innerHTML = '<p class="empty-state">No hay vehículos registrados dentro.</p>';
    return;
  }
  list.innerHTML = vehicles.map((vehicle) => {
    const entered = new Date(vehicle.entered_at).toLocaleTimeString("es-CL", {
      hour: "2-digit", minute: "2-digit",
    });
    return `<article class="occupancy-row">
      <span class="occupancy-icon" aria-hidden="true"></span>
      <div><strong>${vehicle.plate_text}</strong><small>Entrada ${entered}</small></div>
      <time>${formatDuration(vehicle.entered_at)}</time>
    </article>`;
  }).join("");
}

async function submitDecision(decision) {
  if (activeEventId === null) return;
  const buttons = document.querySelectorAll(".decision-button");
  buttons.forEach((button) => { button.disabled = true; });
  try {
    const response = await fetch("/api/access-decision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_id: activeEventId, decision }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "No se pudo registrar la decisión");
    byId("decision-overlay").hidden = true;
    const toast = byId("decision-toast");
    toast.className = `decision-toast ${decision}`;
    toast.textContent = decision === "allow" ? "Acceso autorizado" : "Acceso denegado";
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; }, 3500);
    activeEventId = null;
  } catch (error) {
    const target = byId("decision-error");
    target.textContent = error.message;
    target.hidden = false;
  } finally {
    buttons.forEach((button) => { button.disabled = false; });
  }
}

async function refreshStatus() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    const data = await response.json();
    const counts = data.counts || {};
    const connection = byId("connection");
    connection.className = `connection ${data.state === "online" ? "online" : "offline"}`;
    byId("connection-label").textContent = data.message || data.state;
    byId("video-message").textContent = data.message || "Esperando video";
    byId("plate-count").textContent = counts.license_plate || 0;
    byId("total-count").textContent = counts.license_plate || 0;
    renderDetections(data.detections || []);
    renderAccessEvent(data.access_event);
    renderOccupancy(data.vehicles_inside || []);
    renderHistory(data.decision_history || [], data.camera_direction || "entry");
  } catch (_) {
    byId("connection").className = "connection offline";
    byId("connection-label").textContent = "Visor desconectado";
  }
}

byId("allow-access").addEventListener("click", () => submitDecision("allow"));
byId("deny-access").addEventListener("click", () => submitDecision("deny"));
refreshStatus();
setInterval(refreshStatus, 750);
