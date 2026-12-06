const STORAGE_KEY = "nexo-vision-poc-v13";

const permissionCatalog = [
  { id: "view", label: "Ver operación" },
  { id: "alerts", label: "Atender alertas" },
  { id: "access", label: "Autorizar accesos" },
  { id: "configure", label: "Configurar servicios" },
  { id: "members", label: "Gestionar personas" }
];

const roleCatalog = [
  { id: "owner", name: "Propietario", description: "Control total de la cuenta y sus membresías.", permissions: ["view", "alerts", "access", "configure", "members"] },
  { id: "admin", name: "Administrador", description: "Opera y configura, sin transferir la propiedad.", permissions: ["view", "alerts", "access", "configure", "members"] },
  { id: "supervisor", name: "Supervisor", description: "Supervisa operación y responde alertas.", permissions: ["view", "alerts", "access"] },
  { id: "caregiver", name: "Cuidador", description: "Atiende Care Vision dentro de su alcance.", permissions: ["view", "alerts"] },
  { id: "operator", name: "Operador", description: "Gestiona eventos y decisiones de acceso.", permissions: ["view", "alerts", "access"] },
  { id: "viewer", name: "Observador", description: "Acceso de consulta, sin acciones operativas.", permissions: ["view"] }
];

const serviceCatalog = [
  {
    id: "alpr", symbol: "▣", title: "ALPR", description: "Control vehicular mediante detección y lectura de patentes.",
    events: [
      { id: "allow", label: "Patente autorizada" },
      { id: "deny", label: "Patente denegada" },
      { id: "unknown", label: "Vehículo no registrado" }
    ],
    plans: [
      { id: "essential", name: "Esencial", cameraLimit: 1, eventIds: ["allow"], eventVisibility: "locked", highlights: ["Lectura de patentes", "1 cámara"] },
      { id: "control", name: "Control", cameraLimit: 4, eventIds: ["allow", "deny"], eventVisibility: "locked", highlights: ["Entrada y salida", "Listas de acceso", "4 cámaras"] },
      { id: "advanced", name: "Avanzado", cameraLimit: 20, eventIds: ["allow", "deny", "unknown"], eventVisibility: "hidden", highlights: ["Aforo vehicular", "Alertas avanzadas", "20 cámaras"] }
    ]
  },
  {
    id: "care", symbol: "✦", title: "Care Vision", description: "Alertas de apoyo para personas que necesitan cuidados.",
    events: [
      { id: "fall", label: "Posible caída" },
      { id: "out_of_bed", label: "Persona fuera de la cama" },
      { id: "help", label: "Solicitud de ayuda" },
      { id: "immobility", label: "Inmovilidad prolongada" },
      { id: "agitation", label: "Agitación inusual" }
    ],
    plans: [
      { id: "home", name: "Hogar", cameraLimit: 2, eventIds: ["fall", "out_of_bed"], eventVisibility: "locked", highlights: ["Caídas y cama", "2 cámaras"] },
      { id: "plus", name: "Plus", cameraLimit: 6, eventIds: ["fall", "out_of_bed", "help", "immobility"], eventVisibility: "locked", highlights: ["Solicitud de ayuda", "Inmovilidad", "6 cámaras"] },
      { id: "professional", name: "Profesional", cameraLimit: 50, eventIds: ["fall", "out_of_bed", "help", "immobility", "agitation"], eventVisibility: "hidden", highlights: ["Todos los eventos", "Gestión por turnos", "50 cámaras"] }
    ]
  },
  {
    id: "security", symbol: "◇", title: "Nexo Security", description: "Supervisión inteligente de perímetros y áreas restringidas.",
    events: [
      { id: "zone", label: "Ingreso a zona restringida" },
      { id: "presence", label: "Presencia inusual" },
      { id: "schedule", label: "Actividad fuera de horario" }
    ],
    plans: [
      { id: "essential", name: "Esencial", cameraLimit: 2, eventIds: ["zone"], eventVisibility: "hidden", highlights: ["Zonas restringidas", "2 cámaras"] },
      { id: "advanced", name: "Avanzado", cameraLimit: 12, eventIds: ["zone", "presence", "schedule"], eventVisibility: "hidden", highlights: ["Todos los eventos", "Horarios", "12 cámaras"] }
    ]
  }
];

const seed = {
  activeAccountId: "org-1",
  currentView: "overview",
  currentOpsTab: "alerts",
  accounts: [
    {
      id: "org-1", tenantId: "tn_org_01AROMOS", type: "organization", name: "Residencia Los Aromos", plan: "Plan Integral", status: "active", contactEmail: "contacto@losaromos.cl", timezone: "America/Santiago", language: "es-CL", createdAt: "2026-11-18",
      subscriptions: [
        { serviceId: "care", planId: "plus", status: "active" },
        { serviceId: "alpr", planId: "control", status: "active" }
      ],
      locations: [
        { id: "loc-1", name: "Sede Providencia", type: "residence", zones: [
          { id: "zone-1", name: "Acceso principal", cameras: [
            { id: "cam-1", name: "Portón norte", status: "online", service: "alpr", config: { direction: "entry", manualConfirmation: true } },
            { id: "cam-2", name: "Portón sur", status: "online", service: "alpr", config: { direction: "exit", manualConfirmation: true } }
          ]},
          { id: "zone-2", name: "Habitación 101", cameras: [
            { id: "cam-3", name: "Cámara dormitorio 101", status: "online", service: "care", config: { events: ["fall", "out_of_bed", "help"] } }
          ]},
          { id: "zone-3", name: "Habitación 102", cameras: [
            { id: "cam-4", name: "Cámara dormitorio 102", status: "online", service: "care", config: { events: ["fall", "out_of_bed"] } }
          ]},
          { id: "zone-4", name: "Patio interior", cameras: [
            { id: "cam-5", name: "Cámara patio", status: "setup", service: null, config: {} }
          ]}
        ]}
      ],
      people: [
        { id: "member-1", name: "Luis Ruiz", email: "luis@losaromos.cl", initials: "LR", roleId: "owner", status: "active", scope: { type: "account", locationIds: [], zoneIds: [], serviceIds: ["care", "alpr"] } },
        { id: "member-2", name: "Ana Morales", email: "ana@losaromos.cl", initials: "AM", roleId: "supervisor", status: "active", scope: { type: "location", locationIds: ["loc-1"], zoneIds: [], serviceIds: ["care", "alpr"] } },
        { id: "member-3", name: "Carolina Soto", email: "carolina@losaromos.cl", initials: "CS", roleId: "caregiver", status: "active", scope: { type: "zone", locationIds: [], zoneIds: ["zone-2", "zone-3"], serviceIds: ["care"] } }
      ],
      events: [
        { id: "ev-1", type: "out_of_bed", serviceId: "care", title: "Persona fuera de la cama", place: "Habitación 102", device: "Cámara dormitorio 102", severity: "high", confidence: 91, occurredAt: "Hace 4 min", status: "alerted", alertId: "al-1" },
        { id: "ev-2", type: "allow", serviceId: "alpr", title: "Patente autorizada · TDRG41", place: "Acceso principal", device: "Portón norte", severity: "low", confidence: 94, occurredAt: "Hace 18 min", status: "processed", alertId: null },
        { id: "ev-3", type: "help", serviceId: "care", title: "Solicitud de ayuda", place: "Habitación 101", device: "Cámara dormitorio 101", severity: "medium", confidence: 88, occurredAt: "Hace 42 min", status: "alerted", alertId: "al-2" },
        { id: "ev-4", type: "out_of_bed", serviceId: "care", title: "Persona fuera de la cama", place: "Habitación 102", device: "Cámara dormitorio 102", severity: "high", confidence: 87, occurredAt: "Hace 5 min", status: "grouped", alertId: "al-1" }
      ],
      alerts: [
        { id: "al-1", type: "care", title: "Persona fuera de la cama", place: "Habitación 102", severity: "high", status: "new", assignedTo: null, eventIds: ["ev-1", "ev-4"], incidentId: null, createdAt: "Hace 4 min", timeline: [{at:"Hace 4 min",actor:"Sistema",action:"Alerta creada y 2 eventos correlacionados"}] },
        { id: "al-2", type: "care", title: "Solicitud de ayuda", place: "Habitación 101", severity: "medium", status: "in_progress", assignedTo: "member-2", eventIds: ["ev-3"], incidentId: "inc-1", createdAt: "Hace 42 min", timeline: [{at:"Hace 42 min",actor:"Sistema",action:"Alerta creada"},{at:"Hace 38 min",actor:"Ana Morales",action:"Reconoció y asumió la alerta"},{at:"Hace 35 min",actor:"Ana Morales",action:"Creó el incidente INC-001"}] }
      ],
      incidents: [
        { id:"inc-1", code:"INC-001", title:"Solicitud de ayuda en habitación 101", severity:"medium", status:"in_progress", assignedTo:"member-2", alertIds:["al-2"], openedAt:"Hace 35 min", timeline:[{at:"Hace 35 min",actor:"Ana Morales",action:"Incidente creado desde la alerta"},{at:"Hace 31 min",actor:"Carolina Soto",action:"Confirmó revisión presencial"}] }
      ],
      rules: [
        {id:"rule-1",name:"Fuera de cama · atención inmediata",status:"active",serviceId:"care",eventType:"out_of_bed",scope:"account",zoneId:null,action:"create_alert",severity:"high",assigneeId:null,grouping:true,escalationMinutes:3,humanConfirmation:false,executionCount:2},
        {id:"rule-2",name:"Solicitud de ayuda · asignar supervisión",status:"active",serviceId:"care",eventType:"help",scope:"account",zoneId:null,action:"create_alert",severity:"medium",assigneeId:"member-2",grouping:true,escalationMinutes:2,humanConfirmation:false,executionCount:1},
        {id:"rule-3",name:"Patente autorizada · solo registro",status:"active",serviceId:"alpr",eventType:"allow",scope:"account",zoneId:null,action:"log_only",severity:"low",assigneeId:null,grouping:false,escalationMinutes:0,humanConfirmation:false,executionCount:1},
        {id:"rule-4",name:"Patente denegada · revisión manual",status:"active",serviceId:"alpr",eventType:"deny",scope:"zone",zoneId:"zone-1",action:"create_alert",severity:"high",assigneeId:"member-2",grouping:true,escalationMinutes:1,humanConfirmation:true,executionCount:0}
      ],
      ruleExecutions: [
        {id:"rex-1",ruleId:"rule-1",eventId:"ev-1",result:"alert_created",at:"Hace 4 min"},
        {id:"rex-2",ruleId:"rule-2",eventId:"ev-3",result:"alert_created",at:"Hace 42 min"},
        {id:"rex-3",ruleId:"rule-3",eventId:"ev-2",result:"logged",at:"Hace 18 min"}
      ]
    },
    {
      id: "home-1", tenantId: "tn_home_01GONZALEZ", type: "personal", name: "Familia González", plan: "Care Vision Hogar", status: "active", contactEmail: "maria@familia.cl", timezone: "America/Santiago", language: "es-CL", createdAt: "2026-11-19",
      subscriptions: [
        { serviceId: "care", planId: "home", status: "active" }
      ],
      locations: [
        { id: "loc-2", name: "Casa principal", type: "home", zones: [
          { id: "zone-5", name: "Dormitorio de Elena", cameras: [
            { id: "cam-6", name: "Cámara dormitorio", status: "online", service: "care", config: { events: ["fall", "out_of_bed"] } }
          ]},
          { id: "zone-6", name: "Sala de estar", cameras: [
            { id: "cam-7", name: "Cámara sala", status: "online", service: null, config: {} }
          ]}
        ]}
      ],
      people: [
        { id: "member-4", name: "María González", email: "maria@familia.cl", initials: "MG", roleId: "owner", status: "active", scope: { type: "account", locationIds: [], zoneIds: [], serviceIds: ["care"] } },
        { id: "member-5", name: "Luis González", email: "luis@familia.cl", initials: "LG", roleId: "supervisor", status: "active", scope: { type: "location", locationIds: ["loc-2"], zoneIds: [], serviceIds: ["care"] } },
        { id: "member-6", name: "Patricia Díaz", email: "patricia@cuidados.cl", initials: "PD", roleId: "caregiver", status: "invited", scope: { type: "zone", locationIds: [], zoneIds: ["zone-5"], serviceIds: ["care"] } }
      ],
      events: [
        { id:"ev-5", type:"posture", serviceId:"care", title:"Cambio de postura registrado", place:"Dormitorio de Elena", device:"Cámara dormitorio", severity:"low", confidence:82, occurredAt:"Hoy, 09:18", status:"processed", alertId:null }
      ],
      alerts: [],
      incidents: [],
      rules: [
        {id:"rule-5",name:"Fuera de cama · aviso familiar",status:"active",serviceId:"care",eventType:"out_of_bed",scope:"account",zoneId:null,action:"create_alert",severity:"high",assigneeId:"member-5",grouping:true,escalationMinutes:5,humanConfirmation:false,executionCount:0}
      ],
      ruleExecutions: []
    }
  ]
};

let state = loadState();
let onboarding = null;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(seed); }
  catch { return structuredClone(seed); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function activeAccount() { return state.accounts.find((item) => item.id === state.activeAccountId) || state.accounts[0]; }
function serviceById(id) { return serviceCatalog.find((service) => service.id === id); }
function serviceName(id) { return serviceById(id)?.title || id; }
function roleById(id) { return roleCatalog.find((role) => role.id === id) || roleCatalog[roleCatalog.length - 1]; }
function accountServices(account) { return account.subscriptions.filter((item)=>item.status==="active").map((item)=>item.serviceId); }
function subscriptionFor(account, serviceId) { return account.subscriptions.find((item)=>item.serviceId===serviceId && item.status==="active"); }
function planFor(serviceId, planId) { return serviceById(serviceId)?.plans.find((plan)=>plan.id===planId); }
function activePlan(account, serviceId) { const subscription=subscriptionFor(account,serviceId); return subscription ? planFor(serviceId,subscription.planId) : null; }
function enabledEvents(account, serviceId) {
  const service=serviceById(serviceId); const plan=activePlan(account,serviceId);
  return plan ? service.events.filter((event)=>plan.eventIds.includes(event.id)) : [];
}
function accountLabels(account) { return account.type === "organization" ? { account: "Organización", location: "Sede", area: "Zona" } : { account: "Cuenta familiar", location: "Hogar", area: "Espacio" }; }
function areaSummary(account, count) { const area=accountLabels(account).area.toLowerCase(); return `${count} ${area}${count===1?"":"s"} ${account.type==="organization"?"configurada":"configurado"}${count===1?"":"s"}`; }
function allZones(account) { return account.locations.flatMap((location) => location.zones.map((zone) => ({ ...zone, location: location.name }))); }
function allDevices(account) { return account.locations.flatMap((location)=>location.zones.flatMap((zone)=>zone.cameras.map((camera)=>({camera,location,zone})))); }
function cameraCount(account) { return allZones(account).reduce((sum, zone) => sum + zone.cameras.length, 0); }
function zoneServices(zone) { return [...new Set(zone.cameras.map((camera) => camera.service).filter(Boolean))]; }
function initialsFor(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "NV"; }
function memberStatusLabel(status) { return status === "active" ? "Activo" : status === "invited" ? "Invitación pendiente" : "Suspendido"; }
function accountStatusLabel(status) { return status === "active" ? "Activa" : status === "setup" ? "En configuración" : "Suspendida"; }
function accountTypeLabel(type) { return type === "organization" ? "Organización" : "Cuenta personal"; }
function chileDateIso(date = new Date()) { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).format(date); }
function htmlEscape(value="") { return String(value).replace(/[&<>'"]/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[character])); }
function alertStatusLabel(status) { return ({new:"Nueva",acknowledged:"Reconocida",in_progress:"En atención",escalated:"Escalada",resolved:"Resuelta",dismissed:"Descartada"})[status] || status; }
function incidentStatusLabel(status) { return ({open:"Abierto",in_progress:"En atención",resolved:"Resuelto"})[status] || status; }
function severityLabel(severity) { return ({low:"baja",medium:"media",high:"alta"})[severity] || severity; }
function personName(account, id) { return account.people.find((person)=>person.id===id)?.name || "Sin asignar"; }
function isOpenAlert(alert) { return !["resolved","dismissed"].includes(alert.status); }
function memberScopeLabel(account, member) {
  const scope = member.scope || { type: "account" };
  if (scope.type === "account") return "Toda la cuenta";
  if (scope.type === "location") {
    const names = account.locations.filter((location) => (scope.locationIds || []).includes(location.id)).map((location) => location.name);
    return names.join(", ") || "Sin ubicaciones asignadas";
  }
  const names = account.locations.flatMap((location) => location.zones.filter((zone) => (scope.zoneIds || []).includes(zone.id)).map((zone) => zone.name));
  return names.join(", ") || "Sin zonas asignadas";
}
function statusLabel(status) { return status === "online" ? "Conectada" : status === "offline" ? "Desconectada" : "Por configurar"; }
function cameraRole(camera) {
  if (!camera.service) return "Sin servicio";
  if (camera.service === "alpr") return camera.config.direction === "exit" ? "ALPR · Salida" : "ALPR · Entrada";
  if (camera.service === "care") return `Care Vision · ${(camera.config.events || []).length} alertas`;
  return "Nexo Security";
}

function initialize() {
  const select = $("#account-select");
  select.innerHTML = state.accounts.map((a) => `<option value="${a.id}">${a.name}</option>`).join("");
  select.value = state.activeAccountId;
  select.addEventListener("change", () => { state.activeAccountId = select.value; saveState(); render(); });
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => {
    state.currentView = button.dataset.view; saveState(); render(); $("#sidebar").classList.remove("open");
  }));
  $("#mobile-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#new-alert-button").addEventListener("click", openEventDialog);
  $("#notification-button").addEventListener("click", () => { state.currentView = "alerts"; state.currentOpsTab="alerts"; saveState(); render(); });
  $("#event-form").addEventListener("submit", createEvent);
  $("#location-form").addEventListener("submit", createLocation);
  $("#camera-form").addEventListener("submit", saveCamera);
  $("#camera-service").addEventListener("change", () => renderCameraServiceConfig({}));
  $("#member-form").addEventListener("submit", saveMember);
  $("#member-scope-type").addEventListener("change", () => renderMemberScopeTargets());
  $("#account-form").addEventListener("submit", saveAccountSettings);
  $("#onboarding-form").addEventListener("submit", advanceOnboarding);
  $("#onboarding-back").addEventListener("click", previousOnboardingStep);
  $("#rule-form").addEventListener("submit", saveRule);
  $("#rule-service").addEventListener("change", renderRuleEventOptions);
  $("#rule-scope").addEventListener("change", updateRuleScopeState);
  $$(".dialog-close").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  render();
}

function render() {
  const account = activeAccount();
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === state.currentView));
  const renderers = { overview: renderOverview, locations: renderLocations, services: renderServices, alerts: renderAlerts, people: renderPeople, account: renderAccount, rules: renderRules, devices: renderDevices };
  $("#app-content").innerHTML = (renderers[state.currentView] || renderOverview)(account);
  bindViewActions();
}

function pageHead(account, eyebrow, title, copy, action = "") {
  const label = accountLabels(account).account;
  return `<header class="page-head"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${copy}</p></div>${action || `<span class="account-pill">${label} · ${account.plan}</span>`}</header>`;
}

function renderOverview(account) {
  const zones = allZones(account);
  const pending = account.alerts.filter(isOpenAlert).length;
  const services = accountServices(account);
  return `${pageHead(account, "VISIÓN GENERAL", `Hola, ${account.type === "organization" ? "equipo" : "familia"}`, `Este es el estado de ${account.name}.`)}
    <section class="stat-grid">
      ${stat("Servicios activos", services.length, services.map(serviceName).join(" · ") || "Sin servicios")}
      ${stat("Cámaras conectadas", cameraCount(account), areaSummary(account, zones.length))}
      ${stat("Alertas pendientes", pending, pending ? "Requieren revisión" : "Todo al día")}
      ${stat(account.type === "organization" ? "Sedes" : "Hogares", account.locations.length, "Cuenta operativa")}
    </section>
    <section class="dashboard-grid">
      <article class="card"><div class="card-header"><div><h2>${account.type === "organization" ? "Sedes y zonas" : "Hogares y espacios"}</h2><p>Servicios distribuidos por ubicación</p></div><button class="text-button" data-go="locations">Administrar</button></div>${locationRows(account)}</article>
      <article class="card"><div class="card-header"><div><h2>Actividad reciente</h2><p>Eventos de todos tus servicios</p></div><button class="text-button" data-go="alerts">Ver todas</button></div>${alertRows(account.alerts.slice(0,4))}</article>
    </section>`;
}
function stat(label, value, trend) { return `<article class="stat-card"><small>${label}</small><strong>${value}</strong><div class="trend">${trend}</div></article>`; }
function locationRows(account) {
  return `<div class="location-list">${account.locations.map((location) => {
    const services = [...new Set(location.zones.flatMap(zoneServices))];
    return `<div class="location-row"><span class="row-icon">${location.type === "home" ? "⌂" : "◇"}</span><div class="row-copy"><strong>${location.name}</strong><small>${location.zones.length} ${accountLabels(account).area.toLowerCase()}s · ${location.zones.reduce((s,z)=>s+z.cameras.length,0)} cámaras</small></div><div class="service-tags">${services.map((s)=>`<span class="tag ${s}">${serviceName(s)}</span>`).join("") || '<span class="tag">Sin servicio</span>'}</div></div>`;
  }).join("")}</div>`;
}
function alertRows(alerts) {
  if (!alerts.length) return `<div class="empty">Todavía no hay eventos en esta cuenta.</div>`;
  return `<div class="alert-list">${alerts.map((alert) => `<div class="alert-row"><span class="severity ${alert.severity}"></span><div class="row-copy"><strong>${alert.title}</strong><small>${alert.place} · ${alertStatusLabel(alert.status)}</small></div><time>${alert.createdAt}</time></div>`).join("")}</div>`;
}

function renderLocations(account) {
  const labels = accountLabels(account);
  return `${pageHead(account, "ESTRUCTURA", account.type === "organization" ? "Sedes, zonas y cámaras" : "Hogares, espacios y cámaras", "Asigna a cada cámara uno de los servicios contratados por la cuenta.", `<button class="primary-button" id="add-location">Agregar ${labels.location.toLowerCase()}</button>`)}
    <section class="location-stack">${account.locations.map((location) => `<article class="card location-card"><div class="location-card-head"><div><p class="eyebrow">${labels.location}</p><h2>${location.name}</h2></div><span class="account-pill">${location.zones.reduce((s,z)=>s+z.cameras.length,0)} cámaras</span></div><p>${areaSummary(account, location.zones.length)}</p><div class="zone-camera-list">${location.zones.map((zone)=>renderZone(location, zone, labels)).join("")}</div></article>`).join("")}</section>`;
}

function renderZone(location, zone, labels) {
  const services = zoneServices(zone);
  return `<section class="zone-block"><header class="zone-head"><div><span class="zone-label">${labels.area}</span><h3>${zone.name}</h3><div class="service-tags">${services.map((s)=>`<span class="tag ${s}">${serviceName(s)}</span>`).join("") || '<span class="tag">Sin servicio activo</span>'}</div></div><button class="secondary-button add-camera" data-location="${location.id}" data-zone="${zone.id}">Agregar cámara</button></header><div class="camera-list">${zone.cameras.length ? zone.cameras.map((camera)=>`<button class="camera-row configure-camera" data-location="${location.id}" data-zone="${zone.id}" data-camera="${camera.id}"><span class="camera-symbol">▣</span><span class="camera-copy"><strong>${camera.name}</strong><small>${cameraRole(camera)}</small></span><span class="camera-status ${camera.status}"><i></i>${statusLabel(camera.status)}</span><span class="configure-label">Configurar</span></button>`).join("") : '<div class="empty compact">Esta zona todavía no tiene cámaras.</div>'}</div></section>`;
}

function renderServices(account) {
  return `${pageHead(account, "CATÁLOGO MODULAR", "Servicios y planes", "Cada servicio obtiene sus capacidades desde un catálogo configurable de planes.")}
    <section class="service-grid">${serviceCatalog.map((service) => {
      const subscription=subscriptionFor(account,service.id); const selectedPlan=subscription?.planId || service.plans[0].id;
      return `<article class="service-card"><div class="service-card-title"><span class="service-symbol">${service.symbol}</span><div><h2>${service.title}</h2><p>${service.description}</p></div></div><label class="plan-picker">${subscription?"Plan contratado":"Plan para prueba"}<select id="plan-${service.id}" class="plan-select" data-service="${service.id}">${service.plans.map((plan)=>`<option value="${plan.id}" ${plan.id===selectedPlan?"selected":""}>${plan.name} · hasta ${plan.cameraLimit} cámara${plan.cameraLimit===1?"":"s"}</option>`).join("")}</select></label><div class="plan-summary">${service.plans.map((plan)=>`<div class="plan-row ${plan.id===selectedPlan?"selected":""}"><strong>${plan.name}</strong><span>${plan.highlights.join(" · ")}</span></div>`).join("")}</div><footer><span class="service-status ${subscription?"":"inactive"}">${subscription?`Activo · ${planFor(service.id,subscription.planId).name}`:"No contratado"}</span><button class="${subscription?"secondary":"primary"}-button service-toggle" data-service="${service.id}">${subscription?"Desactivar":"Activar prueba"}</button></footer></article>`;
    }).join("")}</section>`;
}

function renderAlerts(account) {
  const tab = state.currentOpsTab || "alerts";
  const openAlerts = account.alerts.filter(isOpenAlert).length;
  const openIncidents = account.incidents.filter((incident)=>incident.status!=="resolved").length;
  return `${pageHead(account, "OPERACIÓN Y RESPUESTA", "Centro operativo", "Distingue hechos detectados, situaciones que requieren atención y casos gestionados.", `<button class="primary-button" id="page-new-alert">Simular evento</button>`)}
    <section class="ops-flow"><div><b>1</b><span><strong>Evento</strong><small>Hecho observado</small></span></div><i></i><div><b>2</b><span><strong>Alerta</strong><small>Requiere atención</small></span></div><i></i><div><b>3</b><span><strong>Incidente</strong><small>Caso gestionado</small></span></div><i></i><div><b>4</b><span><strong>Respuesta</strong><small>Acción y cierre</small></span></div></section>
    <nav class="ops-tabs" aria-label="Secciones del centro operativo">
      <button class="${tab==="events"?"active":""}" data-ops-tab="events">Eventos <span>${account.events.length}</span></button>
      <button class="${tab==="alerts"?"active":""}" data-ops-tab="alerts">Alertas <span>${openAlerts}</span></button>
      <button class="${tab==="incidents"?"active":""}" data-ops-tab="incidents">Incidentes <span>${openIncidents}</span></button>
    </nav>
    <section class="ops-layout"><article class="card ops-list-card">${tab==="events"?renderEventList(account):tab==="incidents"?renderIncidentList(account):renderAlertList(account)}</article><aside class="ops-side">${renderOpsSummary(account)}</aside></section>`;
}

function renderEventList(account) {
  return `<div class="card-header"><div><h2>Eventos recibidos</h2><p>Registro inmutable de observaciones y resultados</p></div><span class="account-pill">${account.events.length} registros</span></div><div class="ops-list">${account.events.map((event)=>`<button class="ops-row open-operation" data-kind="event" data-id="${event.id}"><span class="service-symbol small">${serviceById(event.serviceId)?.symbol || "◉"}</span><span class="ops-main"><strong>${htmlEscape(event.title)}</strong><small>${htmlEscape(event.place)} · ${htmlEscape(event.device)}</small></span><span class="confidence">${event.confidence}%<small>Confianza</small></span><span class="ops-state ${event.status}">${event.status==="processed"?"Procesado":event.status==="grouped"?"Agrupado":"Generó alerta"}</span><time>${event.occurredAt}</time></button>`).join("") || '<div class="empty">Todavía no hay eventos.</div>'}</div>`;
}

function renderAlertList(account) {
  return `<div class="card-header"><div><h2>Bandeja de alertas</h2><p>Reconoce, asigna y resuelve situaciones</p></div><span class="account-pill">${account.alerts.filter(isOpenAlert).length} abiertas</span></div><div class="ops-list">${account.alerts.map((alert)=>`<button class="ops-row open-operation" data-kind="alert" data-id="${alert.id}"><span class="severity ${alert.severity}"></span><span class="ops-main"><strong>${htmlEscape(alert.title)}</strong><small>${htmlEscape(alert.place)} · ${alert.eventIds.length} evento${alert.eventIds.length===1?"":"s"}</small></span><span class="assignee"><small>Responsable</small>${htmlEscape(personName(account,alert.assignedTo))}</span><span class="ops-state ${alert.status}">${alertStatusLabel(alert.status)}</span><time>${alert.createdAt}</time></button>`).join("") || '<div class="empty">No hay alertas para esta cuenta.</div>'}</div>`;
}

function renderIncidentList(account) {
  return `<div class="card-header"><div><h2>Incidentes</h2><p>Casos que agrupan alertas, responsables y respuestas</p></div><span class="account-pill">${account.incidents.filter((item)=>item.status!=="resolved").length} activos</span></div><div class="ops-list">${account.incidents.map((incident)=>`<button class="ops-row open-operation" data-kind="incident" data-id="${incident.id}"><span class="incident-code">${incident.code}</span><span class="ops-main"><strong>${htmlEscape(incident.title)}</strong><small>${incident.alertIds.length} alerta${incident.alertIds.length===1?"":"s"} vinculada${incident.alertIds.length===1?"":"s"}</small></span><span class="assignee"><small>Responsable</small>${htmlEscape(personName(account,incident.assignedTo))}</span><span class="ops-state ${incident.status}">${incidentStatusLabel(incident.status)}</span><time>${incident.openedAt}</time></button>`).join("") || '<div class="empty">No hay incidentes abiertos ni históricos.</div>'}</div>`;
}

function renderOpsSummary(account) {
  const unattended = account.alerts.filter((alert)=>alert.status==="new").length;
  const assigned = account.alerts.filter((alert)=>isOpenAlert(alert)&&alert.assignedTo).length;
  return `<article class="card ops-summary-card"><div class="card-header"><div><h2>Estado operativo</h2><p>Vista de la cuenta activa</p></div></div><div class="ops-metrics"><div><strong>${unattended}</strong><span>Sin reconocer</span></div><div><strong>${assigned}</strong><span>Asignadas</span></div><div><strong>${account.incidents.filter((item)=>item.status!=="resolved").length}</strong><span>Incidentes</span></div></div></article><article class="response-rule"><span>i</span><div><strong>Correlación mock activa</strong><p>Eventos repetidos del mismo tipo y lugar se agrupan en una alerta abierta.</p></div></article>`;
}

function renderRules(account) {
  const active=account.rules.filter((rule)=>rule.status==="active").length;
  return `${pageHead(account,"AUTOMATIZACIÓN","Reglas y respuestas","Los eventos se evalúan contra reglas activas antes de generar alertas.",`<button class="primary-button" id="add-rule">Crear regla</button>`)}
    <section class="access-summary">${stat("Reglas activas",active,`${account.rules.length} configuradas`)}${stat("Ejecuciones",account.ruleExecutions.length,"Historial mock")}${stat("Con escalamiento",account.rules.filter((rule)=>rule.escalationMinutes>0).length,"Respuesta diferida")}</section>
    <section class="rules-layout"><div class="rules-list">${account.rules.map((rule)=>renderRuleCard(account,rule)).join("")||'<div class="empty">Todavía no hay reglas configuradas.</div>'}</div><article class="card execution-card"><div class="card-header"><div><h2>Últimas ejecuciones</h2><p>Resultado de la evaluación</p></div></div><div class="execution-list">${account.ruleExecutions.slice(0,8).map((execution)=>{const rule=account.rules.find((item)=>item.id===execution.ruleId);return `<div><span class="execution-result ${execution.result}">${execution.result==="logged"?"Registrado":execution.result==="alert_grouped"?"Agrupado":"Alerta creada"}</span><strong>${htmlEscape(rule?.name||"Regla eliminada")}</strong><small>${execution.at} · ${execution.eventId}</small></div>`;}).join("")||'<p class="empty compact">Sin ejecuciones.</p>'}</div></article></section>`;
}

function renderRuleCard(account,rule) {
  const event=serviceById(rule.serviceId)?.events.find((item)=>item.id===rule.eventType);
  const zone=allZones(account).find((item)=>item.id===rule.zoneId);
  return `<article class="card rule-card ${rule.status}"><header><div><span class="tag ${rule.serviceId}">${serviceName(rule.serviceId)}</span><span class="rule-status">${rule.status==="active"?"Activa":"Pausada"}</span><h2>${htmlEscape(rule.name)}</h2></div><button class="secondary-button edit-rule" data-rule="${rule.id}">Editar</button></header><div class="rule-sentence"><span><small>CUANDO</small><strong>${htmlEscape(event?.label||rule.eventType)}</strong></span><i>→</i><span><small>EN</small><strong>${rule.scope==="account"?"Toda la cuenta":htmlEscape(zone?.name||"Zona")}</strong></span><i>→</i><span><small>ENTONCES</small><strong>${rule.action==="create_alert"?`Alerta ${severityLabel(rule.severity)}`:"Solo registrar"}</strong></span></div><footer><span>${rule.executionCount||0} ejecuciones</span><span>${rule.grouping?"Agrupa repetidos":"Sin agrupación"}</span><span>${rule.escalationMinutes?`Escala en ${rule.escalationMinutes} min`:"Sin escalamiento"}</span><button class="text-button toggle-rule" data-rule="${rule.id}">${rule.status==="active"?"Pausar":"Activar"}</button></footer></article>`;
}

function deviceLifecycle(camera) { return camera.lifecycle || (camera.status==="setup"?"pending":"active"); }
function lifecycleLabel(value) { return ({pending:"Pendiente",active:"Activo",suspended:"Suspendido",retired:"Retirado"})[value]||value; }
function deviceTelemetry(camera) { const n=[...camera.id].reduce((sum,char)=>sum+char.charCodeAt(0),0); return {lastSeen:camera.status==="online"?"Ahora":camera.status==="offline"?"Hace 18 min":"Sin conexión",fps:camera.status==="online"?18+n%7:0,latency:camera.status==="online"?42+n%35:0,uptime:camera.status==="online"?97+(n%25)/10:camera.status==="offline"?82.4:0}; }
function renderDevices(account) {
  const devices=allDevices(account); const online=devices.filter(({camera})=>camera.status==="online"&&deviceLifecycle(camera)==="active").length; const attention=devices.filter(({camera})=>camera.status!=="online"||deviceLifecycle(camera)!=="active").length;
  return `${pageHead(account,"INVENTARIO Y SALUD","Dispositivos","Supervisa conectividad, asignación y ciclo de vida de todas las fuentes de video.")}
  <section class="access-summary">${stat("Dispositivos",devices.length,`${online} operativos`)}${stat("Requieren atención",attention,attention?"Revisar estado":"Todo operativo")}${stat("Servicios asignados",devices.filter(({camera})=>camera.service).length,"Procesamiento configurado")}</section>
  <article class="card"><div class="card-header"><div><h2>Inventario de cámaras</h2><p>Estado técnico y contexto operacional</p></div><span class="account-pill">Actualización mock</span></div><div class="device-table">${devices.map(({camera,location,zone})=>{const telemetry=deviceTelemetry(camera),life=deviceLifecycle(camera);return `<button class="device-row open-device" data-device="${camera.id}"><span class="camera-symbol">▣</span><span class="device-main"><strong>${htmlEscape(camera.name)}</strong><small>${htmlEscape(location.name)} · ${htmlEscape(zone.name)}</small></span><span><small>Servicio</small><strong>${camera.service?serviceName(camera.service):"Sin servicio"}</strong></span><span><small>Conexión</small><strong class="connection ${camera.status}"><i></i>${statusLabel(camera.status)}</strong></span><span><small>Última señal</small><strong>${telemetry.lastSeen}</strong></span><span class="ops-state ${life}">${lifecycleLabel(life)}</span><span class="configure-label">Ver salud</span></button>`;}).join("")||'<div class="empty">No hay dispositivos registrados.</div>'}</div></article>`;
}

function openDevice(id) {
  const account=activeAccount(); const context=allDevices(account).find(({camera})=>camera.id===id); if(!context)return; const {camera,location,zone}=context,telemetry=deviceTelemetry(camera),life=deviceLifecycle(camera);
  $("#device-content").innerHTML=`<div class="operation-shell"><div class="dialog-header"><div><p class="eyebrow">SALUD DEL DISPOSITIVO</p><h2>${htmlEscape(camera.name)}</h2></div><button class="close-button" id="close-device" aria-label="Cerrar">×</button></div><div class="device-health-hero"><span class="health-ring ${camera.status}">${telemetry.uptime}%<small>Disponibilidad</small></span><div><span class="ops-state ${life}">${lifecycleLabel(life)}</span><h3>${statusLabel(camera.status)}</h3><p>${htmlEscape(location.name)} · ${htmlEscape(zone.name)}</p></div></div><div class="health-grid"><div><span>Última señal</span><strong>${telemetry.lastSeen}</strong></div><div><span>Video</span><strong>${telemetry.fps} FPS</strong></div><div><span>Latencia</span><strong>${telemetry.latency||"—"} ms</strong></div><div><span>Servicio</span><strong>${camera.service?serviceName(camera.service):"Sin asignar"}</strong></div></div><article class="account-boundary compact"><span>i</span><div><strong>Ciclo de vida controlado</strong><p>Suspender detiene el procesamiento sin eliminar configuración. Retirar conserva la trazabilidad histórica.</p></div></article><div class="operation-actions">${life==="active"?'<button class="secondary-button device-action" data-action="suspend">Suspender</button>':life==="suspended"?'<button class="primary-button device-action" data-action="activate">Reactivar</button>':life==="pending"?'<button class="primary-button device-action" data-action="activate">Activar dispositivo</button>':""}${life!=="retired"?'<button class="danger-button device-action" data-action="retire">Retirar</button>':'<button class="secondary-button device-action" data-action="activate">Restaurar</button>'}</div></div>`;
  $("#close-device").addEventListener("click",()=>$("#device-dialog").close()); $$(".device-action").forEach((button)=>button.addEventListener("click",()=>updateDeviceLifecycle(camera.id,button.dataset.action))); $("#device-dialog").showModal();
}
function updateDeviceLifecycle(id,action) { const account=activeAccount(); const camera=allDevices(account).find((item)=>item.camera.id===id)?.camera; if(!camera)return; camera.lifecycle=action==="suspend"?"suspended":action==="retire"?"retired":"active"; if(action==="activate"&&camera.status==="setup")camera.status="offline"; saveState(); $("#device-dialog").close(); render(); showToast(`Dispositivo ${action==="suspend"?"suspendido":action==="retire"?"retirado":"reactivado"}.`); }

function renderPeople(account) {
  const active = account.people.filter((person) => person.status === "active").length;
  const pending = account.people.filter((person) => person.status === "invited").length;
  const scoped = account.people.filter((person) => person.scope?.type !== "account").length;
  return `${pageHead(account, "IDENTIDAD Y ACCESO", account.type === "organization" ? "Equipo y permisos" : "Familia y cuidadores", "El rol define qué puede hacer cada persona; el alcance limita dónde y sobre qué servicios.", `<button class="primary-button" id="invite-person">Invitar persona</button>`)}
    <section class="access-summary">
      ${stat("Membresías", account.people.length, `${active} activas`)}
      ${stat("Invitaciones", pending, pending ? "Pendientes de aceptación" : "Sin pendientes")}
      ${stat("Acceso limitado", scoped, "Por ubicación o zona")}
    </section>
    <section class="access-layout">
      <article class="card members-card"><div class="card-header"><div><h2>Miembros de la cuenta</h2><p>Identidad, rol y alcance efectivo</p></div></div>
        <div class="people-list">${account.people.map((person)=>renderMemberRow(account, person)).join("")}</div>
      </article>
      <article class="card role-matrix-card"><div class="card-header"><div><h2>Matriz de permisos</h2><p>Capacidades base de cada rol</p></div></div>${renderRoleMatrix()}</article>
    </section>`;
}

function renderMemberRow(account, person) {
  const role = roleById(person.roleId);
  const services = (person.scope?.serviceIds || []).map(serviceName);
  return `<button class="person-row configure-member" data-member="${person.id}">
    <span class="avatar">${person.initials || initialsFor(person.name)}</span>
    <span class="member-main"><strong>${person.name}</strong><small>${person.email}</small><span>${memberScopeLabel(account, person)}</span></span>
    <span class="member-services">${services.map((service)=>`<i>${service}</i>`).join("") || "Sin servicios"}</span>
    <span class="member-meta"><span class="role">${role.name}</span><small class="member-status ${person.status}">${memberStatusLabel(person.status)}</small></span>
    <span class="configure-label">Editar</span>
  </button>`;
}

function renderRoleMatrix() {
  const shownRoles = roleCatalog.filter((role) => ["owner", "supervisor", "caregiver", "viewer"].includes(role.id));
  return `<div class="permission-matrix"><div class="permission-head"><span>Permiso</span>${shownRoles.map((role)=>`<strong>${role.name}</strong>`).join("")}</div>${permissionCatalog.map((permission)=>`<div class="permission-row"><span>${permission.label}</span>${shownRoles.map((role)=>`<i class="${role.permissions.includes(permission.id)?"allowed":"denied"}">${role.permissions.includes(permission.id)?"✓":"—"}</i>`).join("")}</div>`).join("")}</div>`;
}

function renderAccount(account) {
  const owner = account.people.find((person) => person.roleId === "owner") || account.people[0];
  const serviceSummary = account.subscriptions.filter((item) => item.status === "active").map((item) => `${serviceName(item.serviceId)} · ${planFor(item.serviceId, item.planId)?.name || item.planId}`);
  return `${pageHead(account, "TENANT Y PREFERENCIAS", "Cuenta y organización", "Configura la identidad visible de la cuenta. El aislamiento y el identificador interno pertenecen al sistema.", `<button class="primary-button" id="start-onboarding">Crear otra cuenta</button>`)}
    <section class="tenant-hero card">
      <div class="tenant-identity"><span class="tenant-symbol">${account.type === "organization" ? "◇" : "⌂"}</span><div><span class="status-chip ${account.status}">${accountStatusLabel(account.status)}</span><h2>${htmlEscape(account.name)}</h2><p>${accountTypeLabel(account.type)} · Creada el ${account.createdAt || "—"}</p></div></div>
      <button class="secondary-button" id="edit-account">Editar datos</button>
    </section>
    <section class="tenant-grid">
      <article class="card tenant-detail-card"><div class="card-header"><div><h2>Identidad del tenant</h2><p>Datos visibles y referencias internas</p></div></div><dl class="detail-list">
        <div><dt>Identificador interno</dt><dd><code>${htmlEscape(account.tenantId || account.id)}</code><small>No editable</small></dd></div>
        <div><dt>Modalidad</dt><dd>${accountTypeLabel(account.type)}</dd></div>
        <div><dt>Contacto</dt><dd>${htmlEscape(account.contactEmail || "Sin definir")}</dd></div>
        <div><dt>Propietario</dt><dd>${htmlEscape(owner?.name || "Sin propietario")}</dd></div>
        <div><dt>Zona horaria</dt><dd>${htmlEscape(account.timezone || "America/Santiago")}</dd></div>
        <div><dt>Idioma</dt><dd>${account.language === "en" ? "English" : account.language === "es" ? "Español" : "Español · Chile"}</dd></div>
      </dl></article>
      <article class="card tenant-detail-card"><div class="card-header"><div><h2>Servicios y estructura</h2><p>Resumen del alcance operativo</p></div></div><div class="tenant-metrics">
        <div><strong>${account.locations.length}</strong><span>${account.type === "organization" ? "Sedes" : "Hogares"}</span></div>
        <div><strong>${allZones(account).length}</strong><span>${account.type === "organization" ? "Zonas" : "Espacios"}</span></div>
        <div><strong>${cameraCount(account)}</strong><span>Cámaras</span></div>
        <div><strong>${account.people.length}</strong><span>Miembros</span></div>
      </div><div class="contracted-services"><span class="field-caption">Suscripciones activas</span>${serviceSummary.map((item)=>`<div><i>✓</i><span>${htmlEscape(item)}</span></div>`).join("") || '<p class="empty compact">Sin servicios contratados.</p>'}</div></article>
    </section>
    <article class="account-boundary"><span>▣</span><div><strong>Límite de seguridad</strong><p>Cada operación utiliza este tenant como frontera. Los miembros acceden mediante membresías; nunca reciben control directo sobre el identificador interno.</p></div></article>`;
}

function bindViewActions() {
  $$('[data-go]').forEach((button) => button.addEventListener("click", () => { state.currentView=button.dataset.go; saveState(); render(); }));
  $("#add-location")?.addEventListener("click", openLocationDialog);
  $("#page-new-alert")?.addEventListener("click", openEventDialog);
  $$("[data-ops-tab]").forEach((button)=>button.addEventListener("click",()=>{state.currentOpsTab=button.dataset.opsTab;saveState();render();}));
  $$(".open-operation").forEach((button)=>button.addEventListener("click",()=>openOperation(button.dataset.kind,button.dataset.id)));
  $("#invite-person")?.addEventListener("click", () => openMemberDialog());
  $$(".configure-member").forEach((button)=>button.addEventListener("click",()=>openMemberDialog(button.dataset.member)));
  $("#edit-account")?.addEventListener("click", openAccountDialog);
  $("#start-onboarding")?.addEventListener("click", startOnboarding);
  $("#add-rule")?.addEventListener("click",()=>openRuleDialog());
  $$(".edit-rule").forEach((button)=>button.addEventListener("click",()=>openRuleDialog(button.dataset.rule)));
  $$(".toggle-rule").forEach((button)=>button.addEventListener("click",()=>toggleRule(button.dataset.rule)));
  $$(".open-device").forEach((button)=>button.addEventListener("click",()=>openDevice(button.dataset.device)));
  $$(".service-toggle").forEach((button)=>button.addEventListener("click",()=>toggleService(button.dataset.service)));
  $$(".plan-select").forEach((select)=>select.addEventListener("change",()=>changePlan(select.dataset.service,select.value)));
  $$(".configure-camera").forEach((button)=>button.addEventListener("click",()=>openCameraDialog(button.dataset.location, button.dataset.zone, button.dataset.camera)));
  $$(".add-camera").forEach((button)=>button.addEventListener("click",()=>openCameraDialog(button.dataset.location, button.dataset.zone)));
}

function toggleService(service) {
  const account=activeAccount(); const subscription=subscriptionFor(account,service);
  if(subscription) {
    const assigned = allZones(account).some((zone)=>zone.cameras.some((camera)=>camera.service===service));
    if (assigned) return showToast(`No puedes desactivar ${serviceName(service)} mientras esté asignado a cámaras.`);
    account.subscriptions=account.subscriptions.filter((item)=>item!==subscription);
  } else {
    const planId=$(`#plan-${service}`).value;
    account.subscriptions.push({serviceId:service,planId,status:"active"});
  }
  saveState(); render(); showToast(subscription ? `${serviceName(service)} desactivado en la demostración.` : `${serviceName(service)} activado correctamente.`);
}
function changePlan(serviceId, planId) {
  const account=activeAccount(); const subscription=subscriptionFor(account,serviceId);
  if(!subscription) { render(); return; }
  const assignedCount=allZones(account).reduce((count,zone)=>count+zone.cameras.filter((camera)=>camera.service===serviceId).length,0);
  const plan=planFor(serviceId,planId);
  if(assignedCount>plan.cameraLimit) { render(); return showToast(`El plan ${plan.name} admite ${plan.cameraLimit} cámaras y actualmente hay ${assignedCount}.`); }
  subscription.planId=planId;
  allZones(account).forEach((zone)=>zone.cameras.filter((camera)=>camera.service===serviceId).forEach((camera)=>{
    if(camera.config.events) camera.config.events=camera.config.events.filter((eventId)=>plan.eventIds.includes(eventId));
  }));
  saveState(); render(); showToast(`Plan ${plan.name} aplicado a ${serviceName(serviceId)}.`);
}

function openRuleDialog(ruleId="") {
  const account=activeAccount(); const rule=account.rules.find((item)=>item.id===ruleId);
  $("#rule-id").value=ruleId; $("#rule-dialog-title").textContent=rule?"Editar regla":"Nueva regla"; $("#rule-name").value=rule?.name||"";
  $("#rule-service").innerHTML=accountServices(account).map((id)=>`<option value="${id}">${serviceName(id)}</option>`).join(""); $("#rule-service").value=rule?.serviceId||accountServices(account)[0]; renderRuleEventOptions(); $("#rule-event").value=rule?.eventType||$("#rule-event").value;
  $("#rule-scope").value=rule?.scope||"account"; $("#rule-zone").innerHTML=allZones(account).map((zone)=>`<option value="${zone.id}">${zone.location} · ${zone.name}</option>`).join(""); $("#rule-zone").value=rule?.zoneId||$("#rule-zone").value;
  $("#rule-action").value=rule?.action||"create_alert"; $("#rule-severity").value=rule?.severity||"high"; $("#rule-assignee").innerHTML=`<option value="">Sin asignación automática</option>${account.people.filter((person)=>person.status==="active").map((person)=>`<option value="${person.id}">${person.name}</option>`).join("")}`; $("#rule-assignee").value=rule?.assigneeId||"";
  $("#rule-escalation").value=rule?.escalationMinutes||0; $("#rule-grouping").checked=rule?.grouping!==false; $("#rule-human").checked=rule?.humanConfirmation||false; updateRuleScopeState(); $("#rule-dialog").showModal();
}
function renderRuleEventOptions() { const service=serviceById($("#rule-service").value); $("#rule-event").innerHTML=(service?.events||[]).map((event)=>`<option value="${event.id}">${event.label}</option>`).join(""); }
function updateRuleScopeState() { $("#rule-zone").disabled=$("#rule-scope").value!=="zone"; }
function saveRule(event) {
  event.preventDefault(); const account=activeAccount(); const id=$("#rule-id").value; const existing=account.rules.find((item)=>item.id===id);
  const payload={id:existing?.id||`rule-${Date.now()}`,name:$("#rule-name").value.trim(),status:existing?.status||"active",serviceId:$("#rule-service").value,eventType:$("#rule-event").value,scope:$("#rule-scope").value,zoneId:$("#rule-scope").value==="zone"?$("#rule-zone").value:null,action:$("#rule-action").value,severity:$("#rule-severity").value,assigneeId:$("#rule-assignee").value||null,grouping:$("#rule-grouping").checked,escalationMinutes:Number($("#rule-escalation").value)||0,humanConfirmation:$("#rule-human").checked,executionCount:existing?.executionCount||0};
  if(existing)Object.assign(existing,payload);else account.rules.unshift(payload); saveState(); $("#rule-dialog").close(); render(); showToast(existing?"Regla actualizada.":"Regla creada y activada.");
}
function toggleRule(id) { const account=activeAccount(); const rule=account.rules.find((item)=>item.id===id); rule.status=rule.status==="active"?"paused":"active"; saveState(); render(); showToast(`Regla ${rule.status==="active"?"activada":"pausada"}.`); }

function openOperation(kind, id) {
  const account=activeAccount();
  const item=kind==="event"?account.events.find((entry)=>entry.id===id):kind==="alert"?account.alerts.find((entry)=>entry.id===id):account.incidents.find((entry)=>entry.id===id);
  if(!item) return;
  const timeline=item.timeline || [];
  const status=kind==="alert"?alertStatusLabel(item.status):kind==="incident"?incidentStatusLabel(item.status):(item.status==="processed"?"Procesado":item.status==="grouped"?"Agrupado":"Generó alerta");
  const actions=kind==="alert"&&isOpenAlert(item)?`<div class="operation-actions">${item.status==="new"?'<button class="secondary-button op-action" data-action="acknowledge">Reconocer</button>':""}${!item.assignedTo?'<button class="secondary-button op-action" data-action="assign">Asignarme</button>':""}<button class="secondary-button op-action" data-action="escalate">Escalar</button>${!item.incidentId?'<button class="secondary-button op-action" data-action="incident">Crear incidente</button>':""}<button class="primary-button op-action" data-action="resolve">Resolver</button><button class="danger-button op-action" data-action="dismiss">Descartar</button></div>`:kind==="incident"&&item.status!=="resolved"?`<div class="operation-actions">${!item.assignedTo?'<button class="secondary-button op-action" data-action="assign">Asignarme</button>':""}<button class="primary-button op-action" data-action="resolve">Resolver incidente</button></div>`:"";
  const related=kind==="event"?`<div><dt>Dispositivo</dt><dd>${htmlEscape(item.device)}</dd></div><div><dt>Confianza</dt><dd>${item.confidence}%</dd></div>`:kind==="alert"?`<div><dt>Eventos relacionados</dt><dd>${item.eventIds.length}</dd></div><div><dt>Responsable</dt><dd>${htmlEscape(personName(account,item.assignedTo))}</dd></div><div><dt>Incidente</dt><dd>${item.incidentId?account.incidents.find((incident)=>incident.id===item.incidentId)?.code:"Sin incidente"}</dd></div>`:`<div><dt>Alertas relacionadas</dt><dd>${item.alertIds.length}</dd></div><div><dt>Responsable</dt><dd>${htmlEscape(personName(account,item.assignedTo))}</dd></div>`;
  $("#operation-content").innerHTML=`<div class="operation-shell"><div class="dialog-header"><div><p class="eyebrow">${kind==="event"?"EVENTO":kind==="alert"?"ALERTA":"INCIDENTE"}</p><h2>${htmlEscape(item.code?`${item.code} · ${item.title}`:item.title)}</h2></div><button type="button" class="close-button" id="close-operation" aria-label="Cerrar">×</button></div><div class="operation-status-line"><span class="ops-state ${item.status}">${status}</span><span class="tag ${item.type||""}">${kind==="incident"?"Caso operativo":serviceName(item.serviceId||item.type)}</span><time>${item.occurredAt||item.createdAt||item.openedAt}</time></div><dl class="operation-meta"><div><dt>Ubicación</dt><dd>${htmlEscape(item.place||"Varias ubicaciones")}</dd></div><div><dt>Severidad</dt><dd>${item.severity}</dd></div>${related}</dl>${kind!=="event"?`<section class="timeline"><h3>Línea temporal</h3>${timeline.map((entry)=>`<div><i></i><span><strong>${htmlEscape(entry.action)}</strong><small>${htmlEscape(entry.actor)} · ${entry.at}</small></span></div>`).join("")||'<p class="empty compact">Sin actividad registrada.</p>'}</section><div class="comment-box"><input id="operation-comment" maxlength="180" placeholder="Agregar comentario operativo"><button class="secondary-button" id="add-operation-comment">Agregar</button></div>`:""}${actions}</div>`;
  $("#close-operation").addEventListener("click",()=>$("#operation-dialog").close());
  $$(".op-action").forEach((button)=>button.addEventListener("click",()=>handleOperationAction(kind,id,button.dataset.action)));
  $("#add-operation-comment")?.addEventListener("click",()=>addOperationComment(kind,id));
  $("#operation-dialog").showModal();
}

function operationActor(account) { return account.people.find((person)=>person.roleId==="owner") || account.people[0]; }
function appendTimeline(item, action, actor="Luis Ruiz") { item.timeline ||= []; item.timeline.push({at:"Ahora",actor,action}); }
function handleOperationAction(kind,id,action) {
  const account=activeAccount(); const item=kind==="alert"?account.alerts.find((entry)=>entry.id===id):account.incidents.find((entry)=>entry.id===id); if(!item)return;
  const actor=operationActor(account);
  if(action==="acknowledge") { item.status="acknowledged"; appendTimeline(item,"Alerta reconocida",actor.name); }
  if(action==="assign") { item.assignedTo=actor.id; if(item.status==="new"||item.status==="acknowledged"||item.status==="open") item.status="in_progress"; appendTimeline(item,`${kind==="alert"?"Alerta":"Incidente"} asignado`,actor.name); }
  if(action==="escalate") { item.status="escalated"; item.severity="high"; appendTimeline(item,"Alerta escalada a prioridad alta",actor.name); }
  if(action==="resolve") { item.status="resolved"; appendTimeline(item,`${kind==="alert"?"Alerta":"Incidente"} resuelto`,actor.name); }
  if(action==="dismiss") { item.status="dismissed"; appendTimeline(item,"Alerta descartada como no accionable",actor.name); }
  if(action==="incident") {
    const incident={id:`inc-${Date.now()}`,code:`INC-${String(account.incidents.length+1).padStart(3,"0")}`,title:item.title,severity:item.severity,status:"open",assignedTo:item.assignedTo,alertIds:[item.id],openedAt:"Ahora",timeline:[{at:"Ahora",actor:actor.name,action:"Incidente creado desde la alerta"}]};
    account.incidents.unshift(incident); item.incidentId=incident.id; appendTimeline(item,`Incidente ${incident.code} creado`,actor.name);
  }
  saveState(); $("#operation-dialog").close(); render(); showToast("Operación registrada en la línea temporal.");
}

function addOperationComment(kind,id) {
  const value=$("#operation-comment").value.trim(); if(!value)return showToast("Escribe un comentario antes de agregarlo.");
  const account=activeAccount(); const item=kind==="alert"?account.alerts.find((entry)=>entry.id===id):account.incidents.find((entry)=>entry.id===id); const actor=operationActor(account);
  appendTimeline(item,`Comentario: ${value}`,actor.name); saveState(); $("#operation-dialog").close(); openOperation(kind,id); showToast("Comentario agregado a la auditoría mock.");
}

function openEventDialog() {
  const account=activeAccount();
  const services=accountServices(account);
  if(!services.length) return showToast("Activa un servicio antes de simular eventos.");
  const options=services.flatMap((serviceId)=>enabledEvents(account,serviceId).map((event)=>({value:`${serviceId}:${event.id}`,label:`${serviceName(serviceId)} · ${event.label}`})));
  $("#event-type").innerHTML=options.map((option)=>`<option value="${option.value}">${option.label}</option>`).join("");
  $("#event-location").innerHTML=allZones(account).map((zone)=>`<option value="${zone.name}">${zone.location} · ${zone.name}</option>`).join("");
  $("#event-dialog").showModal();
}
function createEvent(event) {
  event.preventDefault(); const account=activeAccount(); const type=$("#event-type").value; const place=$("#event-location").value;
  const [serviceId,eventId]=type.split(":"); const eventDefinition=serviceById(serviceId)?.events.find((item)=>item.id===eventId);
  const suffix=serviceId==="alpr" ? (eventId==="allow" ? " · MOCK24" : " · TEST99") : "";
  const title=`${eventDefinition?.label || "Evento"}${suffix}`; const zone=allZones(account).find((item)=>item.name===place); const device=zone?.cameras.find((camera)=>camera.service===serviceId)?.name || "Fuente simulada";
  const eventRecord={id:`ev-${Date.now()}`,type:eventId,serviceId,title,place,device,severity:eventId==="allow"?"low":"high",confidence:Math.floor(82+Math.random()*15),occurredAt:"Ahora",status:"processed",alertId:null};
  account.events.unshift(eventRecord);
  const result=evaluateRules(account,eventRecord,zone?.id); state.currentOpsTab=result.alerted?"alerts":"events";
  saveState(); $("#event-dialog").close(); state.currentView="alerts"; render(); showToast(result.message);
}

function evaluateRules(account,eventRecord,zoneId) {
  const matches=account.rules.filter((rule)=>rule.status==="active"&&rule.serviceId===eventRecord.serviceId&&rule.eventType===eventRecord.type&&(rule.scope==="account"||rule.zoneId===zoneId));
  let alerted=false;
  matches.forEach((rule)=>{
    rule.executionCount=(rule.executionCount||0)+1; let result="logged";
    if(rule.action==="create_alert") {
      let alert=rule.grouping?account.alerts.find((item)=>isOpenAlert(item)&&item.type===eventRecord.serviceId&&item.title===eventRecord.title&&item.place===eventRecord.place):null;
      if(alert) { alert.eventIds.unshift(eventRecord.id); eventRecord.alertId=alert.id; eventRecord.status="grouped"; appendTimeline(alert,`Evento correlacionado por la regla ${rule.name}`,"Motor de reglas"); result="alert_grouped"; }
      else { alert={id:`al-${Date.now()}-${rule.id}`,type:eventRecord.serviceId,title:eventRecord.title,place:eventRecord.place,severity:rule.severity,status:rule.assigneeId?"in_progress":"new",assignedTo:rule.assigneeId,eventIds:[eventRecord.id],incidentId:null,createdAt:"Ahora",timeline:[{at:"Ahora",actor:"Motor de reglas",action:`Alerta creada por ${rule.name}`}]}; if(rule.humanConfirmation)appendTimeline(alert,"Confirmación humana requerida","Motor de reglas"); if(rule.escalationMinutes)appendTimeline(alert,`Escalamiento programado en ${rule.escalationMinutes} minutos`,"Motor de reglas"); account.alerts.unshift(alert); eventRecord.alertId=alert.id; eventRecord.status="alerted"; result="alert_created"; }
      alerted=true;
    }
    account.ruleExecutions.unshift({id:`rex-${Date.now()}-${rule.id}`,ruleId:rule.id,eventId:eventRecord.id,result,at:"Ahora"});
  });
  return {alerted,message:!matches.length?"Evento registrado: ninguna regla activa coincidió.":alerted?"Evento evaluado por reglas y alerta procesada.":"Evento evaluado y registrado sin alerta."};
}
function openLocationDialog() {
  const account=activeAccount(); const labels=accountLabels(account); $("#location-dialog-title").textContent=`Agregar ${labels.location.toLowerCase()}`;
  $("#location-name").value=""; $("#location-type").value=account.type==="personal"?"home":"office"; $("#location-dialog").showModal();
}
function createLocation(event) {
  event.preventDefault(); const account=activeAccount(); const name=$("#location-name").value.trim(); if(!name) return;
  account.locations.push({id:`loc-${Date.now()}`,name,type:$("#location-type").value,zones:[]}); saveState(); $("#location-dialog").close(); render(); showToast("Ubicación agregada a la demostración.");
}

function openMemberDialog(memberId = "") {
  const account = activeAccount();
  const member = account.people.find((item) => item.id === memberId);
  $("#member-id").value = memberId;
  $("#member-dialog-title").textContent = member ? "Editar membresía" : "Invitar persona";
  $("#member-name").value = member?.name || "";
  $("#member-email").value = member?.email || "";
  $("#member-role").innerHTML = roleCatalog.map((role) => `<option value="${role.id}">${role.name} · ${role.description}</option>`).join("");
  $("#member-role").value = member?.roleId || (account.type === "organization" ? "operator" : "caregiver");
  $("#member-status").value = member?.status || "invited";
  $("#member-scope-type").value = member?.scope?.type || "account";
  $("#member-dialog").dataset.selectedLocations = JSON.stringify(member?.scope?.locationIds || []);
  $("#member-dialog").dataset.selectedZones = JSON.stringify(member?.scope?.zoneIds || []);
  renderMemberScopeTargets();
  const selectedServices = member?.scope?.serviceIds || accountServices(account);
  $("#member-services").innerHTML = accountServices(account).map((serviceId) => `<label><input class="member-service" type="checkbox" value="${serviceId}" ${selectedServices.includes(serviceId) ? "checked" : ""}><span>${serviceName(serviceId)}</span></label>`).join("");
  $("#member-dialog").showModal();
}

function renderMemberScopeTargets() {
  const account = activeAccount();
  const type = $("#member-scope-type").value;
  const container = $("#member-scope-targets");
  const selectedLocations = JSON.parse($("#member-dialog").dataset.selectedLocations || "[]");
  const selectedZones = JSON.parse($("#member-dialog").dataset.selectedZones || "[]");
  if (type === "account") {
    container.innerHTML = `<div class="scope-account-note"><strong>Acceso a toda la cuenta</strong><span>Incluye ubicaciones y zonas que se agreguen en el futuro, sujeto al rol y a los servicios seleccionados.</span></div>`;
    return;
  }
  if (type === "location") {
    container.innerHTML = `<span class="field-caption">Ubicaciones permitidas</span><div class="scope-option-grid">${account.locations.map((location) => `<label><input class="member-location" type="checkbox" value="${location.id}" ${selectedLocations.includes(location.id) ? "checked" : ""}><span><strong>${location.name}</strong><small>${location.zones.length} ${accountLabels(account).area.toLowerCase()}s</small></span></label>`).join("")}</div>`;
    return;
  }
  container.innerHTML = `<span class="field-caption">Zonas permitidas</span><div class="scope-option-grid">${account.locations.flatMap((location) => location.zones.map((zone) => `<label><input class="member-zone" type="checkbox" value="${zone.id}" ${selectedZones.includes(zone.id) ? "checked" : ""}><span><strong>${zone.name}</strong><small>${location.name}</small></span></label>`)).join("")}</div>`;
}

function saveMember(event) {
  event.preventDefault();
  const account = activeAccount();
  const memberId = $("#member-id").value;
  const existing = account.people.find((item) => item.id === memberId);
  const scopeType = $("#member-scope-type").value;
  const locationIds = $$(".member-location:checked").map((input) => input.value);
  const zoneIds = $$(".member-zone:checked").map((input) => input.value);
  const serviceIds = $$(".member-service:checked").map((input) => input.value);
  if (scopeType === "location" && !locationIds.length) return showToast("Selecciona al menos una ubicación para este alcance.");
  if (scopeType === "zone" && !zoneIds.length) return showToast("Selecciona al menos una zona para este alcance.");
  if (!serviceIds.length) return showToast("Selecciona al menos un servicio permitido.");
  const name = $("#member-name").value.trim();
  const payload = {
    id: existing?.id || `member-${Date.now()}`,
    name,
    email: $("#member-email").value.trim().toLowerCase(),
    initials: initialsFor(name),
    roleId: $("#member-role").value,
    status: $("#member-status").value,
    scope: { type: scopeType, locationIds, zoneIds, serviceIds }
  };
  if (existing) Object.assign(existing, payload); else account.people.push(payload);
  saveState(); $("#member-dialog").close(); render();
  showToast(existing ? "Membresía y alcance actualizados." : "Invitación mock creada con su alcance.");
}

function openAccountDialog() {
  const account = activeAccount();
  $("#account-name").value = account.name;
  $("#account-type").value = account.type;
  $("#account-contact").value = account.contactEmail || "";
  $("#account-status").value = account.status || "active";
  $("#account-timezone").value = account.timezone || "America/Santiago";
  $("#account-language").value = account.language || "es-CL";
  $("#account-dialog").showModal();
}

function saveAccountSettings(event) {
  event.preventDefault();
  const account = activeAccount();
  account.name = $("#account-name").value.trim();
  account.contactEmail = $("#account-contact").value.trim().toLowerCase();
  account.timezone = $("#account-timezone").value;
  account.language = $("#account-language").value;
  const option = $(`#account-select option[value="${account.id}"]`);
  if (option) option.textContent = account.name;
  saveState(); $("#account-dialog").close(); render(); showToast("Datos visibles de la cuenta actualizados.");
}

function startOnboarding() {
  onboarding = {
    step: 0,
    type: "organization",
    name: "",
    contactEmail: "",
    timezone: "America/Santiago",
    language: "es-CL",
    locationName: "",
    zoneName: "",
    serviceId: "care",
    planId: "home",
    ownerName: "Luis Ruiz",
    ownerEmail: ""
  };
  renderOnboardingStep();
  $("#onboarding-dialog").showModal();
}

function renderOnboardingStep() {
  const steps = ["Modalidad", "Cuenta", "Ubicación", "Servicio", "Propietario", "Resumen"];
  $("#onboarding-progress").innerHTML = steps.map((label, index) => `<span class="${index === onboarding.step ? "active" : index < onboarding.step ? "done" : ""}"><i>${index < onboarding.step ? "✓" : index + 1}</i>${label}</span>`).join("");
  const content = $("#onboarding-content");
  if (onboarding.step === 0) content.innerHTML = `<div class="onboarding-step"><h3>¿Para quién es esta cuenta?</h3><p>La modalidad adapta nombres y configuración, pero ambas utilizan el mismo núcleo multi-tenant.</p><div class="type-choice-grid"><label><input type="radio" name="onboarding-type" value="organization" ${onboarding.type === "organization" ? "checked" : ""}><span><b>◇</b><strong>Organización</strong><small>Empresa, residencia, condominio o institución con sedes y equipos.</small></span></label><label><input type="radio" name="onboarding-type" value="personal" ${onboarding.type === "personal" ? "checked" : ""}><span><b>⌂</b><strong>Cuenta personal</strong><small>Persona, familia, hogar o propiedad particular.</small></span></label></div></div>`;
  if (onboarding.step === 1) content.innerHTML = `<div class="onboarding-step"><h3>Datos generales</h3><p>Esta es la identidad visible. El identificador del tenant se generará automáticamente.</p><div class="form-grid"><label>Nombre de la cuenta<input id="onboard-name" required maxlength="80" value="${htmlEscape(onboarding.name)}" placeholder="${onboarding.type === "organization" ? "Ej. Residencia Los Robles" : "Ej. Familia Pérez"}"></label><label>Correo de contacto<input id="onboard-contact" required type="email" value="${htmlEscape(onboarding.contactEmail)}" placeholder="contacto@ejemplo.cl"></label></div><div class="form-grid"><label>Zona horaria<select id="onboard-timezone"><option value="America/Santiago">Chile · Santiago</option><option value="America/Bogota">Colombia · Bogotá</option><option value="America/Mexico_City">México · Ciudad de México</option></select></label><label>Idioma<select id="onboard-language"><option value="es-CL">Español · Chile</option><option value="es">Español</option><option value="en">English</option></select></label></div></div>`;
  if (onboarding.step === 2) content.innerHTML = `<div class="onboarding-step"><h3>Primera ${onboarding.type === "organization" ? "sede y zona" : "propiedad y espacio"}</h3><p>Podrás agregar más ubicaciones cuando termine la incorporación.</p><div class="form-grid"><label>${onboarding.type === "organization" ? "Nombre de la sede" : "Nombre del hogar"}<input id="onboard-location" required maxlength="70" value="${htmlEscape(onboarding.locationName)}" placeholder="${onboarding.type === "organization" ? "Ej. Sede Providencia" : "Ej. Casa principal"}"></label><label>${onboarding.type === "organization" ? "Primera zona" : "Primer espacio"}<input id="onboard-zone" required maxlength="70" value="${htmlEscape(onboarding.zoneName)}" placeholder="${onboarding.type === "organization" ? "Ej. Acceso principal" : "Ej. Sala de estar"}"></label></div></div>`;
  if (onboarding.step === 3) content.innerHTML = `<div class="onboarding-step"><h3>Servicio y plan inicial</h3><p>La suscripción define capacidades y límites. En esta POC no se realiza ningún cobro.</p><div class="form-grid"><label>Servicio<select id="onboard-service">${serviceCatalog.map((service)=>`<option value="${service.id}" ${service.id === onboarding.serviceId ? "selected" : ""}>${service.title}</option>`).join("")}</select></label><label>Plan<select id="onboard-plan"></select></label></div><div id="onboard-plan-summary" class="scope-account-note"></div></div>`;
  if (onboarding.step === 4) content.innerHTML = `<div class="onboarding-step"><h3>Propietario inicial</h3><p>Esta identidad obtiene la primera membresía con control total de la cuenta.</p><div class="form-grid"><label>Nombre completo<input id="onboard-owner-name" required maxlength="70" value="${htmlEscape(onboarding.ownerName)}"></label><label>Correo de acceso<input id="onboard-owner-email" required type="email" value="${htmlEscape(onboarding.ownerEmail || onboarding.contactEmail)}"></label></div><article class="account-boundary compact"><span>✓</span><div><strong>Membresía de propietario</strong><p>Podrá administrar miembros, servicios, ubicaciones y configuración de esta cuenta.</p></div></article></div>`;
  if (onboarding.step === 5) {
    const service = serviceById(onboarding.serviceId); const plan = planFor(onboarding.serviceId, onboarding.planId);
    content.innerHTML = `<div class="onboarding-step"><h3>Revisa la configuración</h3><p>Al confirmar se creará un tenant mock independiente y quedará seleccionado como cuenta activa.</p><div class="onboarding-review"><div><span>Modalidad</span><strong>${accountTypeLabel(onboarding.type)}</strong></div><div><span>Cuenta</span><strong>${htmlEscape(onboarding.name)}</strong></div><div><span>Contacto</span><strong>${htmlEscape(onboarding.contactEmail)}</strong></div><div><span>${onboarding.type === "organization" ? "Sede · Zona" : "Hogar · Espacio"}</span><strong>${htmlEscape(onboarding.locationName)} · ${htmlEscape(onboarding.zoneName)}</strong></div><div><span>Suscripción</span><strong>${service.title} · ${plan.name}</strong></div><div><span>Propietario</span><strong>${htmlEscape(onboarding.ownerName)}</strong></div></div><article class="tenant-id-preview"><span>El sistema generará</span><code>tn_${onboarding.type === "organization" ? "org" : "home"}_${String(Date.now()).slice(-6)}</code></article></div>`;
  }
  $("#onboarding-back").hidden = onboarding.step === 0;
  $("#onboarding-next").textContent = onboarding.step === 5 ? "Crear cuenta mock" : "Continuar";
  if (onboarding.step === 1) { $("#onboard-timezone").value = onboarding.timezone; $("#onboard-language").value = onboarding.language; }
  if (onboarding.step === 3) {
    const renderPlans = () => {
      const service = serviceById($("#onboard-service").value); const selected = service.plans.some((plan)=>plan.id===onboarding.planId) ? onboarding.planId : service.plans[0].id;
      $("#onboard-plan").innerHTML = service.plans.map((plan)=>`<option value="${plan.id}" ${plan.id === selected ? "selected" : ""}>${plan.name}</option>`).join("");
      const plan = planFor(service.id, $("#onboard-plan").value); $("#onboard-plan-summary").innerHTML = `<strong>${service.title} · ${plan.name}</strong><span>${plan.highlights.join(" · ")} · hasta ${plan.cameraLimit} cámaras</span>`;
    };
    $("#onboard-service").addEventListener("change", () => { onboarding.planId = serviceById($("#onboard-service").value).plans[0].id; renderPlans(); });
    $("#onboard-plan").addEventListener("change", renderPlans); renderPlans();
  }
}

function collectOnboardingStep() {
  if (onboarding.step === 0) onboarding.type = $('input[name="onboarding-type"]:checked').value;
  if (onboarding.step === 1) { onboarding.name=$("#onboard-name").value.trim(); onboarding.contactEmail=$("#onboard-contact").value.trim().toLowerCase(); onboarding.timezone=$("#onboard-timezone").value; onboarding.language=$("#onboard-language").value; }
  if (onboarding.step === 2) { onboarding.locationName=$("#onboard-location").value.trim(); onboarding.zoneName=$("#onboard-zone").value.trim(); }
  if (onboarding.step === 3) { onboarding.serviceId=$("#onboard-service").value; onboarding.planId=$("#onboard-plan").value; }
  if (onboarding.step === 4) { onboarding.ownerName=$("#onboard-owner-name").value.trim(); onboarding.ownerEmail=$("#onboard-owner-email").value.trim().toLowerCase(); }
}

function advanceOnboarding(event) {
  event.preventDefault(); collectOnboardingStep();
  if (onboarding.step < 5) { onboarding.step += 1; renderOnboardingStep(); return; }
  completeOnboarding();
}

function previousOnboardingStep() {
  if (!onboarding || onboarding.step === 0) return;
  collectOnboardingStep(); onboarding.step -= 1; renderOnboardingStep();
}

function completeOnboarding() {
  const stamp = Date.now(); const accountId = `${onboarding.type === "organization" ? "org" : "home"}-${stamp}`;
  const locationId = `loc-${stamp}`; const zoneId = `zone-${stamp}`;
  const account = {
    id: accountId, tenantId: `tn_${onboarding.type === "organization" ? "org" : "home"}_${String(stamp).slice(-8)}`,
    type: onboarding.type, name: onboarding.name, plan: `${serviceName(onboarding.serviceId)} ${planFor(onboarding.serviceId,onboarding.planId).name}`,
    status: "setup", contactEmail: onboarding.contactEmail, timezone: onboarding.timezone, language: onboarding.language, createdAt: chileDateIso(),
    subscriptions: [{serviceId:onboarding.serviceId,planId:onboarding.planId,status:"active"}],
    locations: [{id:locationId,name:onboarding.locationName,type:onboarding.type === "organization" ? "office" : "home",zones:[{id:zoneId,name:onboarding.zoneName,cameras:[]}]}],
    people: [{id:`member-${stamp}`,name:onboarding.ownerName,email:onboarding.ownerEmail,initials:initialsFor(onboarding.ownerName),roleId:"owner",status:"active",scope:{type:"account",locationIds:[],zoneIds:[],serviceIds:[onboarding.serviceId]}}], events: [], alerts: [], incidents: [], rules: [], ruleExecutions: []
  };
  state.accounts.push(account); state.activeAccountId = account.id; state.currentView = "account"; saveState();
  const select = $("#account-select"); select.insertAdjacentHTML("beforeend", `<option value="${account.id}">${htmlEscape(account.name)}</option>`); select.value=account.id;
  $("#onboarding-dialog").close(); onboarding=null; render(); showToast("Tenant mock creado y seleccionado.");
}

function findCameraContext(locationId, zoneId, cameraId) {
  const account=activeAccount();
  const location=account.locations.find((item)=>item.id===locationId);
  const zone=location?.zones.find((item)=>item.id===zoneId);
  const camera=zone?.cameras.find((item)=>item.id===cameraId);
  return { account, location, zone, camera };
}

function openCameraDialog(locationId, zoneId, cameraId="") {
  const {account, location, zone, camera}=findCameraContext(locationId,zoneId,cameraId);
  if(!location || !zone) return;
  $("#camera-location-id").value=locationId; $("#camera-zone-id").value=zoneId; $("#camera-id").value=cameraId;
  $("#camera-dialog-title").textContent=camera ? "Configurar cámara" : "Agregar cámara";
  $("#camera-dialog-context").textContent=`${location.name} · ${zone.name}`;
  $("#camera-name").value=camera?.name || ""; $("#camera-status").value=camera?.status || "setup";
  $("#camera-service").innerHTML=`<option value="">Sin servicio</option>${accountServices(account).map((service)=>`<option value="${service}">${serviceName(service)} · ${activePlan(account,service).name}</option>`).join("")}`;
  $("#camera-service").value=camera?.service || "";
  renderCameraServiceConfig(camera?.config || {}); $("#camera-dialog").showModal();
}

function renderCameraServiceConfig(existingConfig={}) {
  const service=$("#camera-service").value; const container=$("#service-config"); const account=activeAccount();
  if(service==="alpr") {
    const direction=existingConfig.direction || "entry"; const checked=existingConfig.manualConfirmation !== false;
    container.innerHTML=`<div class="config-box"><div class="config-title"><p class="eyebrow">CONFIGURACIÓN ALPR</p><span>${activePlan(account,service).name}</span></div><div class="form-grid"><label>Dirección<select id="alpr-direction"><option value="entry" ${direction==="entry"?"selected":""}>Entrada</option><option value="exit" ${direction==="exit"?"selected":""}>Salida</option></select></label><label class="check-field"><input type="checkbox" id="alpr-manual" ${checked?"checked":""}><span><strong>Confirmación manual</strong><small>Un operador autoriza o deniega.</small></span></label></div>${renderPlanEventControls(account,service,existingConfig.events)}</div>`;
  } else if(service==="care") {
    container.innerHTML=`<div class="config-box"><div class="config-title"><p class="eyebrow">EVENTOS CARE VISION</p><span>${activePlan(account,service).name}</span></div>${renderPlanEventControls(account,service,existingConfig.events)}</div>`;
  } else if(service==="security") {
    container.innerHTML=`<div class="config-box"><div class="config-title"><p class="eyebrow">EVENTOS DE SEGURIDAD</p><span>${activePlan(account,service).name}</span></div>${renderPlanEventControls(account,service,existingConfig.events)}</div>`;
  } else container.innerHTML=`<div class="config-empty">La cámara quedará registrada, pero no procesará ningún servicio.</div>`;
}

function renderPlanEventControls(account, serviceId, selectedEvents) {
  const service=serviceById(serviceId); const plan=activePlan(account,serviceId); const selected=selectedEvents || plan.eventIds;
  const enabled=service.events.filter((event)=>plan.eventIds.includes(event.id));
  const locked=plan.eventVisibility==="locked" ? service.events.filter((event)=>!plan.eventIds.includes(event.id)) : [];
  return `<div class="event-section"><span class="field-caption">Eventos habilitados por el plan</span><div class="event-checks">${enabled.map((event)=>`<label><input class="service-event" type="checkbox" value="${event.id}" ${selected.includes(event.id)?"checked":""}><span>${event.label}</span></label>`).join("")}${locked.map((event)=>`<label class="locked-event"><input type="checkbox" disabled><span>${event.label}<small>Plan superior</small></span></label>`).join("")}</div></div>`;
}

function saveCamera(event) {
  event.preventDefault();
  const locationId=$("#camera-location-id").value; const zoneId=$("#camera-zone-id").value; const cameraId=$("#camera-id").value;
  const {zone,camera}=findCameraContext(locationId,zoneId,cameraId); if(!zone) return;
  const service=$("#camera-service").value || null; let config={};
  const selectedEvents=$$("#service-config .service-event:checked").map((input)=>input.value);
  if(service==="alpr") config={direction:$("#alpr-direction").value,manualConfirmation:$("#alpr-manual").checked,events:selectedEvents};
  if(service==="care" || service==="security") config={events:selectedEvents};
  const payload={id:camera?.id || `cam-${Date.now()}`,name:$("#camera-name").value.trim(),status:$("#camera-status").value,service,config};
  if(camera) Object.assign(camera,payload); else zone.cameras.push(payload);
  saveState(); $("#camera-dialog").close(); render(); showToast(camera ? "Configuración de cámara actualizada." : "Cámara agregada a la zona.");
}
function showToast(message) { const toast=$("#toast"); toast.textContent=message; toast.hidden=false; clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>{toast.hidden=true;},3200); }

initialize();
