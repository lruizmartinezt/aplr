# Nexo Vision POC

Prototipo frontend local para validar la arquitectura funcional de una plataforma SaaS modular de visión inteligente.

El eje central del proyecto es construir una estructura sólida, escalable y multiempresa. La interfaz actual sirve para probar conceptos y relaciones; no representa todavía la arquitectura técnica definitiva ni un producto conectado a servicios reales.

## Alcance actual de la POC

- Cuentas personales y organizaciones.
- Hogares o sedes y espacios o zonas.
- Servicios ALPR, Care Vision y Nexo Security.
- Cámaras individuales asociadas a zonas, con servicio y configuración simulada.
- Funciones ALPR de entrada y salida, y selección de eventos Care Vision.
- Catálogo mock de servicios, planes, eventos, límites y visibilidad por plan.
- Suscripciones por cuenta que referencian un plan de cada servicio.
- Alertas y actividad simuladas.
- Membresías con identidad, correo, estado, rol y alcance simulado.
- Matriz de permisos base por rol.
- Alcances configurables para toda la cuenta, ubicaciones específicas o zonas específicas.
- Restricción adicional por servicios contratados.
- Pantalla de configuración de cuenta y organización con datos visibles, preferencias y resumen estructural.
- Identificador interno del tenant visible como referencia, pero no editable.
- Asistente mock para crear una cuenta personal u organización con ubicación, zona, suscripción y propietario inicial.
- Centro operativo con separación explícita entre eventos, alertas, incidentes y respuestas.
- Correlación mock de eventos repetidos en una misma alerta abierta.
- Reconocimiento, asignación, escalamiento, comentarios, creación de incidentes, resolución y descarte.
- Línea temporal auditada para alertas e incidentes.
- Motor de reglas mock que evalúa cada evento antes de decidir si registra, agrupa o crea una alerta.
- Constructor de reglas con servicio, evento, alcance, severidad, responsable, agrupación, confirmación humana y escalamiento.
- Activación, pausa, edición y contador de ejecuciones por regla.
- Historial separado de `rule_executions` con resultado y evento de origen.
- Inventario central de dispositivos con ubicación, servicio, conexión y última comunicación.
- Salud operativa mock con disponibilidad, FPS y latencia.
- Ciclo de vida de dispositivos: pendiente, activo, suspendido y retirado.
- Suspensión, reactivación y retiro conservando configuración y trazabilidad.
- Persistencia exclusivamente en `localStorage` del navegador.

No incluye backend, base de datos real, autenticación, pagos, cámaras reales ni procesamiento de video. Todas las acciones son mocks ejecutados desde el frontend.

## Principios arquitectónicos

1. **Multiempresa desde el origen.** Todo dato operativo debe pertenecer a una cuenta o `tenant` y nunca quedar global sin una razón explícita.
2. **Una misma plataforma, múltiples servicios.** Una cuenta puede contratar uno o varios servicios de visión de manera independiente.
3. **Servicios desacoplados de cámaras y ubicaciones.** Una cámara es una fuente de video; las capacidades se obtienen mediante asignaciones de servicios.
4. **Planes configurables.** Los límites, eventos y funciones disponibles no se codifican directamente en la interfaz: se determinan mediante catálogo, plan y suscripción.
5. **Configuración efectiva trazable.** Debe ser posible conocer qué configuración proviene del plan, cuál fue personalizada y qué versión estaba vigente cuando ocurrió un evento.
6. **Contrato común de eventos.** Todos los servicios generan eventos bajo una estructura compartida, aunque cada tipo pueda contener datos especializados.
7. **Privacidad y mínimo acceso.** Usuarios, dispositivos y procesos solo acceden a la cuenta, ubicación y funciones que les corresponden.
8. **Auditoría por diseño.** Las acciones sensibles y cambios de configuración deben conservar actor, fecha, origen y resultado.
9. **IA reemplazable y versionada.** Los servicios no deben quedar acoplados permanentemente a un modelo, proveedor o versión de IA.
10. **El procesamiento local es opcional.** La plataforma no depende de un nodo Edge obligatorio.

## Jerarquía funcional

```text
Cuenta o tenant
├── Usuarios y membresías
├── Suscripciones a servicios y planes
├── Sedes, hogares o propiedades
│   └── Zonas o espacios
│       └── Dispositivos o fuentes de video
│           └── Servicios asignados
│               ├── Configuración efectiva
│               ├── Reglas y automatizaciones
│               └── Eventos
├── Personas protegidas o relacionadas
├── Vehículos y otros recursos administrados
└── Alertas
    └── Incidentes
        └── Respuestas y cierre
```

La misma estructura debe soportar organizaciones y personas naturales:

- En una organización: `Cuenta → Sede → Zona`.
- En una cuenta personal: `Cuenta → Hogar o propiedad → Espacio`.

Los nombres pueden cambiar en la interfaz, pero las entidades y relaciones internas deben permanecer consistentes.

## Creación y configuración de la cuenta o tenant

El usuario inicia el proceso creando una **cuenta** y eligiendo su modalidad:

- **Cuenta personal:** para una persona, familia, hogar o propiedad particular.
- **Organización:** para una empresa, residencia, condominio, institución u otra entidad con sedes y equipos de trabajo.

Para el usuario, la entidad se presenta como su cuenta, familia u organización. Internamente, el sistema crea automáticamente un `tenant` con un identificador único e inmutable. El usuario no crea, escribe ni administra directamente el `tenant_id`.

El usuario propietario puede configurar información funcional y visible como:

- Nombre de la cuenta u organización.
- Tipo de cuenta.
- Datos generales y medios de contacto.
- Zona horaria, idioma y preferencias regionales.
- Sedes, hogares o propiedades.
- Zonas o espacios.
- Miembros, roles y alcances.
- Servicios y planes contratados.

El sistema administra exclusivamente los elementos técnicos y de seguridad:

- `tenant_id` y claves internas.
- Aislamiento de datos.
- Propietario inicial y membresía administrativa.
- Estados internos y auditoría.
- Derechos efectivos derivados de las suscripciones.
- Políticas de seguridad, integridad y retención obligatoria.

Una misma identidad puede crear una cuenta propia y también ser invitada a otras cuentas. Cada relación se representa mediante una membresía diferente, con rol y alcance independientes. Al iniciar sesión, el usuario selecciona la cuenta activa y todas las operaciones posteriores quedan limitadas a ese tenant.

```text
Identidad: usuario@ejemplo.cl
├── Membresía → Familia González → Propietario
├── Membresía → Residencia Los Aromos → Supervisor → Sede Providencia
└── Membresía → Empresa Ejemplo → Observador → Acceso principal
```

La selección entre cuenta personal y organización modifica etiquetas, datos solicitados y experiencia de configuración, pero ambas modalidades utilizan el mismo núcleo multi-tenant.

El cambio posterior de modalidad debe ser una operación controlada. Un ajuste simple de nombre no cambia el tenant; una conversión de cuenta personal a organización puede habilitarse si los datos existentes son compatibles y debe quedar auditada. Nunca se debe crear silenciosamente un tenant nuevo ni trasladar datos entre tenants sin un proceso explícito.

## Dominios obligatorios

### 1. Tenancy y aislamiento

- Toda entidad perteneciente a un cliente debe incluir `tenant_id` o una relación equivalente.
- El `tenant` se crea automáticamente al registrar una cuenta personal u organización; no es un dato editable directamente por el cliente.
- Las consultas y autorizaciones deben aplicar el aislamiento en el backend, no solamente en la interfaz.
- Los catálogos globales deben distinguirse claramente de los datos propios de una cuenta.

### 2. Identidad, membresías y permisos

- Una identidad puede pertenecer a varias cuentas.
- La membresía relaciona identidad, cuenta, rol, estado y alcance.
- Los alcances pueden limitar acceso por sede, zona, servicio o función.
- Los permisos deben basarse en capacidades concretas, no únicamente en nombres rígidos de roles.
- Acciones sensibles como configurar servicios, ver video, responder alertas o autorizar accesos requieren permisos independientes.

### 3. Personas, vehículos y recursos administrados

- Care Vision necesita personas protegidas, responsables, relaciones, contactos y consentimientos.
- ALPR necesita vehículos, patentes, propietarios o responsables, listas de acceso y vigencias.
- Nuevos servicios podrán incorporar otros recursos sin alterar las entidades centrales.

### 4. Dispositivos y fuentes de video

- Una cámara o fuente debe tener identidad propia, ubicación, estado, capacidades y ciclo de vida.
- Estados mínimos: pendiente, activa, desconectada, suspendida y retirada.
- Las credenciales nunca deben almacenarse directamente en configuraciones visibles ni enviarse al frontend.
- Una fuente puede conectarse directamente, mediante RTSP/ONVIF, API de fabricante, aplicación móvil o conector especializado.
- Un gateway o nodo Edge puede incorporarse en instalaciones que lo requieran por privacidad, latencia o conectividad, pero es opcional y no forma parte obligatoria de la jerarquía.

### 5. Catálogo versionado de servicios y planes

- Un servicio define su propósito y capacidades generales.
- Un plan pertenece a un servicio y define límites y derechos contratables.
- Los eventos configurables pertenecen al servicio.
- La relación plan-evento determina disponibilidad, valores por defecto y visibilidad.
- Los cambios publicados deben crear versiones o vigencias; no deben modificar retroactivamente contratos ni eventos históricos.
- Las suscripciones deben apuntar a una versión o vigencia identificable del plan.

### 6. Configuración dinámica

- Cada servicio debe declarar un esquema de configuración validable.
- La configuración puede existir a nivel de cuenta, sede, zona, dispositivo o asignación de servicio.
- Deben existir reglas claras de herencia y precedencia.
- La interfaz debe generarse o validarse utilizando el esquema y los derechos efectivos del plan.
- Una capacidad no contratada puede ocultarse o mostrarse bloqueada, según la política definida por el plan.

### 7. Eventos normalizados

Todo servicio debe producir un evento con campos comunes como:

- Identificador y tipo.
- `tenant_id`.
- Servicio y versión.
- Sede, zona y dispositivo de origen.
- Fecha de ocurrencia y fecha de recepción.
- Severidad y confianza.
- Datos especializados o `payload`.
- Modelo o regla que lo originó.
- Estado de procesamiento.
- Referencias a evidencia, sujetas a permisos y retención.

Los eventos deben ser inmutables. Correcciones y enriquecimientos se agregan como nuevos registros o versiones asociadas.

### 8. Eventos, alertas, incidentes y respuestas

Estos conceptos no son equivalentes:

- **Evento:** hecho observado por un dispositivo, modelo o integración.
- **Alerta:** evento o conjunto de eventos que requiere atención.
- **Incidente:** caso operativo abierto para gestionar una situación.
- **Respuesta:** acción humana o automática ejecutada sobre una alerta o incidente.

Una alerta puede agrupar eventos repetidos. Un incidente puede agrupar varias alertas relacionadas y debe conservar responsables, prioridad, historial y resolución.

### 9. Flujo de atención y escalamiento

- Estados sugeridos: nueva, reconocida, en atención, escalada, resuelta y descartada.
- Deben registrarse responsable, tiempos de respuesta, comentarios, acciones y causa de cierre.
- El escalamiento debe admitir tiempos máximos, responsables alternativos y canales distintos.
- Las decisiones de acceso de ALPR deben quedar vinculadas a la patente, dispositivo, usuario y evidencia que las originaron.

### 10. Reglas y automatizaciones

- Las reglas relacionan condiciones, eventos y acciones.
- Deben poder limitarse por horario, ubicación, servicio, persona, vehículo u otros atributos.
- Toda ejecución automática debe quedar auditada.
- Las acciones de alto impacto deben permitir aprobación humana cuando corresponda.

#### Relación entre reglas, servicios y planes

Las reglas operativas pertenecen al tenant, pero solo pueden utilizar capacidades habilitadas por el servicio, plan y suscripción vigentes:

```text
Servicio
→ plan contratado
→ derechos efectivos
→ plantillas y capacidades disponibles
→ reglas configuradas por el tenant
```

El plan puede controlar, entre otros aspectos:

- Tipos de eventos utilizables como disparadores.
- Acciones disponibles.
- Cantidad máxima de reglas activas.
- Agrupación y correlación de eventos.
- Asignación automática de responsables.
- Confirmación humana.
- Cantidad y niveles de escalamiento.
- Canales de notificación.
- Horarios, turnos y alcances avanzados.
- Integraciones y automatizaciones externas.
- Retención del historial de ejecuciones.

Cada regla debe mantener referencias a `tenant_id`, `service_id`, `subscription_id`, `required_entitlements` y, cuando corresponda, `template_id` y versión. El backend deberá validar los derechos efectivos al crear, modificar, activar y ejecutar una regla; ocultar o deshabilitar controles en el frontend no será una medida de autorización suficiente.

Nexo Vision puede ofrecer plantillas versionadas según servicio y plan. Al utilizarlas se crea una copia dentro del tenant, que el propietario o administrador autorizado puede personalizar. Una actualización de la plantilla global no debe modificar silenciosamente las reglas ya configuradas por el cliente.

Las reglas deben distinguir además:

- `ownership`: `platform` o `tenant`.
- `origin`: `template`, `custom` o `system`.
- `managed_by`: `platform` o `tenant`.
- `created_by`: identidad humana o técnica que la creó.
- `status`: `draft`, `active`, `paused`, `blocked_by_plan` o `archived`.

Ante cambios de plan:

- Un **upgrade** habilita nuevas capacidades y plantillas, pero no activa automáticamente reglas de impacto sin conocimiento del cliente.
- Un **downgrade** no elimina reglas ni su historial.
- Las reglas que pierdan derechos quedan pausadas o en estado `blocked_by_plan`.
- La interfaz debe indicar qué capacidad falta y qué plan la habilita.
- La configuración se conserva para permitir recuperación si el cliente vuelve a contratar un plan compatible.
- Una regla bloqueada no puede ejecutarse aunque continúe almacenada.

Las reglas técnicas internas de seguridad, integridad, consumo o salud de plataforma pueden ser propiedad de Nexo Vision y no editables por el cliente. Deben mostrarse separadas de las reglas operativas del tenant cuando resulte útil para la transparencia.

### 11. Auditoría inmutable

- Registrar actor humano o técnico, acción, entidad afectada, valores relevantes, fecha, origen y resultado.
- No sobrescribir ni borrar silenciosamente registros de auditoría.
- Distinguir actividad de negocio, registros técnicos y auditoría de seguridad.

### 12. Privacidad, consentimiento y retención

- Definir propósito y base de tratamiento para video, imágenes, patentes y datos personales.
- Registrar consentimientos cuando sean necesarios.
- Aplicar retención configurable por tipo de evidencia y plan.
- Permitir anonimización o eliminación controlada sin destruir la integridad de auditorías obligatorias.
- La visualización y descarga de evidencia requieren permisos explícitos.

### 13. Suscripciones, límites y derechos efectivos

- Separar producto comercial, plan, suscripción y derecho efectivo (`entitlement`).
- Los derechos efectivos determinan cámaras permitidas, eventos, retención, usuarios, integraciones y otras capacidades.
- Una suscripción puede estar en prueba, activa, suspendida, vencida o cancelada.
- Los cambios de plan deben validar límites y definir qué ocurre con configuraciones que dejan de estar disponibles.

### 14. Observabilidad y estado operativo

- Registrar salud de cámaras, conectores, procesamiento, modelos y canales de notificación.
- Medir disponibilidad, latencia, errores, pérdida de fotogramas y atraso de eventos.
- Diferenciar métricas internas de información operativa visible para el cliente.
- Alertar por desconexión o degradación antes de perder silenciosamente cobertura.

### 15. Modelos de IA

- Cada inferencia debe poder asociarse a modelo, versión, umbral y configuración.
- Registrar despliegues, compatibilidad, métricas y posibilidad de reversión.
- Separar detección, clasificación, OCR, reglas y decisión final.
- Un cambio de modelo no debe obligar a rediseñar el servicio ni sus eventos públicos.

### 16. Integraciones y notificaciones

- Admitir canales como notificación web, correo, aplicación móvil, SMS, mensajería o webhook.
- Las preferencias deben poder definirse por usuario, evento, severidad, horario y ubicación.
- Registrar entrega, reintentos, errores y confirmación cuando aplique.
- Las integraciones externas deben usar credenciales protegidas, permisos mínimos y mecanismos de revocación.

### 17. Seguridad técnica

- Autenticación fuerte y sesiones revocables.
- Autorización validada en servidor en cada operación.
- Cifrado en tránsito y en reposo para datos sensibles.
- Gestión segura y rotación de secretos.
- Protección contra abuso, límites de solicitudes y trazabilidad.
- Separación de ambientes y prohibición de usar datos reales sensibles en desarrollo sin controles apropiados.

## Modelo futuro de datos

El catálogo mock actual representa una parte de las futuras entidades persistentes:

- `tenants`: cuentas personales u organizaciones.
- `identities`: identidades de autenticación.
- `memberships`: relación entre identidad, cuenta, rol y alcance.
- `roles`, `permissions` y `role_permissions`: autorización.
- `locations`: sedes, hogares o propiedades.
- `zones`: zonas o espacios dentro de una ubicación.
- `devices`: cámaras y otras fuentes.
- `services`: módulos como ALPR, Care Vision y Nexo Security.
- `service_versions`: versiones publicadas de un servicio.
- `service_plans`: planes disponibles, límites y políticas de visibilidad.
- `service_events`: eventos configurables de cada servicio.
- `plan_events`: eventos habilitados por plan.
- `account_subscriptions`: plan contratado por cada cuenta.
- `entitlements`: derechos efectivos derivados de la suscripción.
- `device_services`: servicio, configuración y estado de la asignación en cada dispositivo.
- `configuration_schemas` y `configuration_values`: definición y valores de configuración.
- `people`, `care_relationships` y `consents`: dominio de personas protegidas.
- `vehicles`, `license_plates` y `access_lists`: dominio vehicular.
- `events`: hechos normalizados e inmutables.
- `alerts`: situaciones que requieren atención.
- `incidents`: casos operativos.
- `responses`: acciones humanas o automáticas.
- `rules` y `rule_executions`: automatizaciones y su trazabilidad.
- `audit_log`: auditoría inmutable.
- `model_versions` y `model_deployments`: ciclo de vida de IA.
- `notification_channels` y `notification_deliveries`: comunicaciones.

Los nombres son convenciones iniciales y podrán ajustarse durante el diseño del backend. Las relaciones, el aislamiento y las responsabilidades descritas sí son requisitos estructurales.

## Convenciones de modelado

- Identificadores internos independientes de nombres visibles.
- Fechas almacenadas en UTC y presentadas en la zona horaria de la cuenta o ubicación.
- Estados expresados mediante valores controlados y transiciones válidas.
- Borrado lógico para entidades operativas cuando la trazabilidad deba conservarse.
- Historial o vigencias para planes, configuraciones, membresías y asignaciones importantes.
- Datos extensibles en `payload` solo para atributos propios de un tipo; las relaciones esenciales deben permanecer normalizadas.
- No colocar reglas comerciales críticas exclusivamente en el frontend.
- Los permisos y derechos efectivos siempre se recalculan o verifican en el backend.
- Las evidencias pesadas se almacenan separadas de los metadatos, con referencias y políticas de acceso.

## Flujo esperado de incorporación

```text
Crear cuenta
→ contratar servicio y plan
→ crear sede, hogar o propiedad
→ crear zonas o espacios
→ registrar dispositivos o fuentes
→ asignar servicios
→ configurar eventos y reglas
→ invitar responsables y definir alcances
→ comenzar la operación
```

El orden puede adaptarse en la interfaz, pero el sistema no debe iniciar operación real sin suscripción válida, dispositivo habilitado, servicio asignado y responsables correctamente autorizados.

## Prioridad de implementación

Antes de ampliar la cantidad de pantallas o servicios, se deben formalizar estos bloques:

1. Multi-tenancy, identidades y membresías.
2. Catálogo versionado, planes, suscripciones y derechos efectivos.
3. Dispositivos y fuentes de video con ciclo de vida completo.
4. Contrato común para eventos, alertas, incidentes y respuestas.
5. Permisos, auditoría, privacidad y retención.

Después se incorporarán reglas, automatizaciones, integraciones, observabilidad y gobierno de modelos de IA sobre esa base.

## Estado de persistencia

En esta POC las entidades viven en JavaScript y `localStorage`. Posteriormente deberán provenir de un backend y una base de datos. El estado local actual no se considera una fuente confiable ni migrable a producción.

La pantalla **Personas y acceso** ya representa la separación entre identidad, membresía, rol y alcance. Sus permisos son demostrativos: el futuro backend deberá calcularlos y validarlos en cada operación; nunca se confiará únicamente en lo que oculte o habilite el frontend.

La pantalla **Cuenta y organización** permite modificar los datos visibles del tenant activo y crear otra cuenta mediante un asistente local. Al finalizar el asistente se genera un identificador mock, una membresía de propietario, la primera ubicación y zona, y una suscripción inicial. No crea identidades, contratos ni tenants reales fuera del navegador.

El **Centro operativo** mantiene colecciones mock separadas para `events`, `alerts` e `incidents`. Un evento informativo puede quedar únicamente registrado; un evento accionable genera una alerta y los eventos repetidos del mismo tipo y lugar se correlacionan con una alerta abierta. Las acciones humanas se agregan a una línea temporal y no modifican el evento original.

La pantalla **Reglas** representa `rules` y `rule_executions`. La simulación de eventos consulta únicamente reglas activas compatibles con el servicio, tipo de evento y alcance. Una regla puede registrar el evento, crear o agrupar una alerta, asignar un responsable, exigir confirmación humana y dejar programado un escalamiento mock. Toda evaluación queda registrada como ejecución independiente.

La pantalla **Dispositivos** consolida las cámaras registradas en las distintas ubicaciones y zonas. Distingue conectividad de ciclo de vida: una cámara puede estar activa pero temporalmente desconectada, o conectada técnicamente pero suspendida para procesamiento. Suspender o retirar no elimina su configuración ni sus referencias históricas.

## Ejecutar

Desde PowerShell:

```powershell
cd C:\proyectos\pp\nexo-vision-poc
node dev-server.js
```

Luego abre `http://127.0.0.1:4173`.
