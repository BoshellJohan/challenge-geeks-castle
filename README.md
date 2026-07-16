# Challenge Geeks Castle — API de Usuarios

API REST de gestión de usuarios construida con [NestJS](https://nestjs.com/) 11 y TypeScript, persistida en [Firestore](https://firebase.google.com/docs/firestore) y organizada siguiendo Clean Architecture (dominio, aplicación, infraestructura y presentación).

El caso de uso central es la creación de usuarios: si el cliente no envía una contraseña, la API la genera automáticamente de forma asíncrona a través de un evento interno (`user.created`), la hashea y actualiza el registro en Firestore, devolviendo la contraseña en texto plano una única vez en la respuesta del `POST`.

## Contenido

1. [Requisitos](#requisitos)
2. [Instalación](#instalación)
3. [Ejecución](#ejecución)
4. [Endpoints](#endpoints)
   - [Documentación en Postman](#documentación-en-postman)
   - [`POST /users` — con contraseña propia](#post-users--con-contraseña-propia)
   - [`POST /users` — sin contraseña (se genera automáticamente)](#post-users--sin-contraseña-se-genera-automáticamente)
   - [`POST /users` — email duplicado](#post-users--email-duplicado)
   - [`GET /users/:id`](#get-usersid)
   - [`GET /users`](#get-users)
   - [`POST /auth/login`](#post-authlogin)
5. [Flujo del evento de generación de contraseña](#flujo-del-evento-de-generación-de-contraseña)
   - [Diagramas de secuencia](#diagramas-de-secuencia)
6. [Arquitectura](#arquitectura)
7. [Decisiones de diseño](#decisiones-de-diseño)
8. [Pruebas](#pruebas)
9. [Despliegue en GCP (propuesta)](#despliegue-en-gcp-propuesta)

## Requisitos

- [Node.js](https://nodejs.org/) 20 o superior
- npm
- [firebase-tools](https://firebase.google.com/docs/cli), para ejecutar el emulador de Firestore:
  ```bash
  npm install -g firebase-tools
  ```
- Java 11 o superior (requerido internamente por el emulador de Firestore)

## Instalación

```bash
npm install
cp .env.example .env
```

Variables definidas en `.env.example`:

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto donde escucha la API | `3000` |
| `FIRESTORE_EMULATOR_HOST` | Host:puerto del emulador de Firestore | `localhost:8080` |
| `GOOGLE_CLOUD_PROJECT` | Id de proyecto usado por el SDK de Firebase | `demo-challenge-geeks-castle` |

## Ejecución

La API requiere el emulador de Firestore corriendo en paralelo (nunca se conecta a un proyecto de Firebase real).

**Terminal 1 — emulador de Firestore:**

```bash
firebase emulators:start --only firestore --project demo-challenge-geeks-castle
```

La UI del emulador queda disponible en `http://localhost:4000`.

**Terminal 2 — API en modo watch:**

```bash
npm run start:dev
```

La API queda disponible en `http://localhost:3000`.

## Endpoints

| Método | Ruta | Descripción | Respuesta |
| --- | --- | --- | --- |
| `POST` | `/users` | Crea un usuario | `201 Created` / `409 Conflict` |
| `GET` | `/users/:id` | Obtiene un usuario por id | `200 OK` / `404 Not Found` |
| `GET` | `/users` | Lista todos los usuarios | `200 OK` |
| `POST` | `/auth/login` | Valida credenciales (email + contraseña) | `200 OK` / `401 Unauthorized` |

### Documentación en Postman

Como alternativa a los ejemplos con `curl` de las secciones siguientes, la colección completa está documentada en Postman:

**[Documentación de Postman — Users API](https://documenter.getpostman.com/view/28554525/2sBY4Mugb9#a6cf3e08-d431-4f2f-abab-c535a0d1c84c)**

> **Importante:** las peticiones de la colección apuntan a `http://localhost:3000`, por lo que antes de ejecutarlas es necesario levantar el emulador de Firestore y la API en local (ver [Ejecución](#ejecución)): primero `firebase emulators:start --only firestore --project demo-challenge-geeks-castle` y luego `npm run start:dev`.

Validaciones del `POST /users` (`CreateUserDto`):

- `username`: string, requerido.
- `email`: string, debe ser un email válido y no estar registrado por otro usuario (si ya existe, responde `409 Conflict`).
- `password`: opcional; si se envía, debe tener al menos 8 caracteres.

### `POST /users` — con contraseña propia

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"jdoe","email":"jdoe@example.com","password":"MiClaveSegura1!"}'
```

```json
{
  "id": "Kx3mP9qLzR2tYw8vBn4c",
  "username": "jdoe",
  "email": "jdoe@example.com"
}
```

### `POST /users` — sin contraseña (se genera automáticamente)

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"asmith","email":"asmith@example.com"}'
```

```json
{
  "id": "Tz8Nq1WdEo5jHc3fRk9L",
  "username": "asmith",
  "email": "asmith@example.com",
  "generatedPassword": "kT7#mQ2pL9xR!aZ4"
}
```

`generatedPassword` solo aparece en la respuesta cuando no se envió `password` en la petición, y únicamente en esa misma respuesta: no vuelve a exponerse en `GET /users/:id` ni en `GET /users`, y el hash de la contraseña nunca se devuelve al cliente.

### `POST /users` — email duplicado

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"otro","email":"asmith@example.com"}'
```

```json
{
  "statusCode": 409,
  "message": "Email \"asmith@example.com\" is already in use",
  "error": "Conflict"
}
```

### `GET /users/:id`

```bash
curl http://localhost:3000/users/Tz8Nq1WdEo5jHc3fRk9L
```

```json
{
  "id": "Tz8Nq1WdEo5jHc3fRk9L",
  "username": "asmith",
  "email": "asmith@example.com"
}
```

Si el id no existe, responde `404 Not Found`.

### `GET /users`

```bash
curl http://localhost:3000/users
```

```json
[
  { "id": "Tz8Nq1WdEo5jHc3fRk9L", "username": "asmith", "email": "asmith@example.com" },
  { "id": "Kx3mP9qLzR2tYw8vBn4c", "username": "jdoe", "email": "jdoe@example.com" }
]
```

### `POST /auth/login`

Valida las credenciales de un usuario: busca el usuario por email y compara la contraseña contra el hash bcrypt almacenado.

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jdoe@example.com","password":"MiClaveSegura1!"}'
```

```json
{
  "id": "Kx3mP9qLzR2tYw8vBn4c",
  "username": "jdoe",
  "email": "jdoe@example.com"
}
```

Si las credenciales no son válidas responde `401 Unauthorized` con un mensaje genérico — deliberadamente idéntico tanto si el email no está registrado como si la contraseña no coincide, para no permitir enumerar qué emails existen:

```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

Los usuarios cuya contraseña fue autogenerada inician sesión con el `generatedPassword` que recibieron al crearse. El login lanza `InvalidCredentialsError` (error de dominio, traducido a 401 por `DomainExceptionFilter`), y `LoginUseCase` reutiliza los puertos existentes `UserRepository.findByEmail` y `PasswordHasher.compare` — sin cambios en domain ni en infraestructura.

## Flujo del evento de generación de contraseña

Cuando se crea un usuario sin contraseña, la asignación ocurre de forma desacoplada mediante un evento interno:

```
POST /users
  -> CreateUserUseCase
       -> Firestore: insert (password: null)
       -> emite "user.created" (userId, hasPassword=false)
            -> UserCreatedListener (@OnEvent, promisify: true)
                 -> AssignPasswordUseCase
                      -> PasswordGenerator: genera 16 caracteres (crypto.randomInt)
                      -> PasswordHasher: bcrypt.hash (10 salt rounds)
                      -> Firestore: update (password: hash)
                 <- devuelve la contraseña en texto plano
       <- CreateUserUseCase recoge el resultado del listener (emitAsync)
  <- responde 201 con generatedPassword incluida
```

`CreateUserUseCase` usa `eventBus.emitAsync` y espera el resultado del listener antes de responder, por lo que el `POST` no retorna hasta que la contraseña generada ya fue hasheada y persistida en Firestore. Si el cliente sí envió una contraseña, `AssignPasswordUseCase` no hace nada (`hasPassword=true`) y el evento no produce cambios adicionales.

El diseño evita duplicados, ejecuciones repetidas y ciclos:

- **Sin ciclos**: el evento se emite explícitamente en `CreateUserUseCase` (al crear), nunca como reacción a escrituras en la base de datos. La actualización del password (`updatePassword`) es una escritura normal que no emite ningún evento, por lo que no puede re-disparar el flujo.
- **Sin ejecuciones repetidas (idempotencia)**: además del flag `hasPassword` del evento, `AssignPasswordUseCase` verifica el estado real del usuario en Firestore antes de actuar — si el usuario ya tiene contraseña (o ya no existe), no genera ni actualiza nada. Una entrega duplicada del evento es un no-op.
- **Un solo listener por evento**: `user.created` tiene un único manejador registrado (`UserCreatedListener`), y `CreateUserUseCase` toma el resultado del listener sin asumir cuántos hay.

### Diagramas de secuencia

Diagramas visuales interactivos del flujo por endpoint, mostrando el paso por cada capa (`presentation` → `application` → `domain` → `infrastructure`):

- [`POST /users` — Crear usuario](https://mermaidviewer.com/diagrams/ayCvkbcd8b8cmukOJtzzZ) (incluye el flujo interno del evento y la asignación de contraseña)
- [`GET /users/:id` — Obtener usuario por id](https://mermaidviewer.com/diagrams/i9bGurD3M79DtsV4eyMMR)
- [`GET /users` — Listar todos los usuarios](https://mermaidviewer.com/diagrams/N16FTky7isqh4C5ue267B)

## Arquitectura

```
src/
├── domain/            # Entidades, errores y puertos (interfaces). No depende de nada más.
│   ├── entities/       User
│   ├── errors/          UserNotFoundError, EmailAlreadyInUseError, InvalidCredentialsError
│   ├── repositories/   UserRepository (token USER_REPOSITORY)
│   └── services/        EventBus (EVENT_BUS), PasswordGenerator (PASSWORD_GENERATOR), PasswordHasher (PASSWORD_HASHER)
├── application/        # Casos de uso y DTOs internos. Depende solo de domain (vía los puertos, nunca de infraestructura).
│   ├── use-cases/       CreateUserUseCase, AssignPasswordUseCase, GetUserUseCase, ListUsersUseCase
│   ├── dtos/            CreateUserCommand, UserResult
│   └── events/          UserCreatedEvent
├── infrastructure/     # Implementaciones concretas de los puertos de domain. Depende de domain y application.
│   ├── repositories/    FirestoreUserRepository (implementa UserRepository)
│   ├── services/         CryptoPasswordGenerator, BcryptPasswordHasher
│   ├── events/           NestEventBus (implementa EventBus sobre @nestjs/event-emitter)
│   ├── listeners/        UserCreatedListener (@OnEvent -> AssignPasswordUseCase)
│   └── firebase/         FirebaseModule (inicializa firebase-admin y expone el token FIRESTORE)
├── presentation/        # Capa HTTP. Depende de application (nunca de infraestructura).
│   ├── controllers/      UsersController, AuthController
│   ├── dtos/              CreateUserDto, LoginDto (validación con class-validator)
│   └── filters/           DomainExceptionFilter (traduce errores de dominio -> 404 / 409 / 401)
└── users.module.ts     # Conecta los puertos de domain con sus implementaciones de infraestructure vía tokens Symbol
```

Regla de dependencia: las capas internas (`domain`, `application`) nunca importan de las capas externas (`infrastructure`, `presentation`). La comunicación entre capas se hace a través de interfaces definidas en `domain` (`UserRepository`, `EventBus`, `PasswordGenerator`, `PasswordHasher`), y `users.module.ts` es el único lugar que sabe qué implementación concreta corresponde a cada puerto, inyectándola mediante tokens `Symbol` (`USER_REPOSITORY`, `PASSWORD_GENERATOR`, `PASSWORD_HASHER`, `EVENT_BUS`).

## Decisiones de diseño

- **Event-emitter in-process (`@nestjs/event-emitter`)**: la generación de contraseña es un efecto secundario del alta de usuario, no el propósito principal del endpoint. Modelarlo como evento (`user.created`) desacopla `CreateUserUseCase` de `AssignPasswordUseCase` y respeta la regla de dependencia de Clean Architecture: `application` solo conoce el puerto `EventBus`, no a NestJS ni a `@nestjs/event-emitter` directamente (eso vive en `NestEventBus`, en `infrastructure`). Se usa `emitAsync` con listener `promisify: true` para que la respuesta HTTP incluya la contraseña generada solo cuando la asignación ya terminó.
- **Contraseña siempre hasheada con bcrypt, generada siempre con crypto**: independientemente de si la contraseña la entrega el cliente o la genera el sistema, nunca se persiste en texto plano (`BcryptPasswordHasher`, 10 salt rounds). Para la generación automática se usa `crypto.randomInt` (criptográficamente seguro, a diferencia de `Math.random`) y se garantiza al menos una mayúscula, una minúscula, un dígito y un símbolo en los 16 caracteres resultantes.
- **Solo emulador de Firestore**: el proyecto está configurado exclusivamente contra el emulador local (`firebase.json`, `.firebaserc`, `FIRESTORE_EMULATOR_HOST`) para que el challenge se pueda ejecutar y evaluar sin credenciales ni un proyecto real de Firebase/GCP, evitando costos y dependencias externas.
- **Errores de dominio traducidos en presentation**: las reglas de negocio lanzan excepciones propias del dominio (`UserNotFoundError`, `EmailAlreadyInUseError` cuando el email ya está registrado), sin acoplar `application` a HTTP. `DomainExceptionFilter` (capa de presentación) es el único punto que las traduce a respuestas HTTP (`404`, `409`). La unicidad del email se verifica en `CreateUserUseCase` a través del puerto `UserRepository.findByEmail`, de modo que la regla vive en el caso de uso y no en la infraestructura ni en el controller.
  - **Limitación conocida**: la verificación `findByEmail` + `create` no es atómica, por lo que dos peticiones simultáneas con el mismo email podrían pasar la validación a la vez (condición de carrera). Se deja así deliberadamente para no agregar complejidad innecesaria al alcance del challenge. En producción la unicidad se garantizaría con una transacción de Firestore (`runTransaction`) o con un documento índice cuyo id sea el email (p. ej. `emails/{email}`), haciendo que la escritura concurrente falle de forma atómica.

## Pruebas

```bash
npm test        # pruebas unitarias
npm run test:cov  # pruebas unitarias con reporte de cobertura
```

Suite actual: 12 archivos de spec, 34 pruebas unitarias.

| Spec | Cubre |
| --- | --- |
| `create-user.use-case.spec.ts` | Creación con y sin contraseña, hasheo previo, emisión del evento, armado de `generatedPassword` y rechazo de email duplicado (`EmailAlreadyInUseError`) |
| `get-user.use-case.spec.ts` | Búsqueda por id y `UserNotFoundError` cuando no existe |
| `list-users.use-case.spec.ts` | Listado completo de usuarios |
| `assign-password.use-case.spec.ts` | Generación y hasheo de contraseña, no-op cuando el usuario ya tenía contraseña e idempotencia ante entregas repetidas del evento |
| `crypto-password-generator.spec.ts` | Longitud, variedad de caracteres y aleatoriedad de la contraseña generada |
| `bcrypt-password-hasher.spec.ts` | Hasheo y comparación de contraseñas |
| `firestore-user.repository.spec.ts` | Mapeo de documentos de Firestore a la entidad `User` y búsqueda por email, con Firestore stubbeado |
| `user-created.listener.spec.ts` | Delegación del evento `user.created` hacia `AssignPasswordUseCase` |
| `users.controller.spec.ts` | Enrutamiento de los tres endpoints hacia sus casos de uso |
| `login.use-case.spec.ts` | Login exitoso, email inexistente, contraseña incorrecta (mismo error y mensaje en ambos fallos) y usuario sin contraseña asignada |
| `auth.controller.spec.ts` | Enrutamiento del login hacia su caso de uso sin exponer el hash |
| `domain-exception.filter.spec.ts` | Traducción de `UserNotFoundError` a 404, `EmailAlreadyInUseError` a 409 e `InvalidCredentialsError` a 401 |

## Despliegue en GCP (propuesta)

No se realizó el despliegue (fuera del alcance del challenge), pero así llevaría esta solución a un entorno productivo en GCP:

### API en Cloud Run

- Contenerizar la app con un `Dockerfile` multi-stage (build con `nest build`, imagen final ligera solo con `dist/` y dependencias de producción) y desplegarla en **Cloud Run**: escala a cero cuando no hay tráfico, escala horizontal automática bajo carga y HTTPS administrado.
- Conexión a **Firestore nativo** (sin emulador): la service account asociada al servicio de Cloud Run obtiene credenciales automáticamente vía Application Default Credentials — sin llaves en el código ni en variables de entorno. Configuración sensible adicional en **Secret Manager**.
- CI/CD con **Cloud Build** (o GitHub Actions) construyendo la imagen, corriendo la suite de pruebas y desplegando a Cloud Run en cada merge a `master`.

### Evento con Pub/Sub

En producción reemplazaría el event emitter in-process por **Pub/Sub**, y la arquitectura ya lo permite sin tocar la lógica de negocio: `application` depende del puerto `EventBus`, así que basta con escribir un adapter `PubSubEventBus` en `infrastructure` y cambiar el binding del token `EVENT_BUS` en `users.module.ts`.

- `CreateUserUseCase` publicaría `user.created` en un topic; un suscriptor (otro servicio de Cloud Run con push subscription, o una **Cloud Function 2ª gen**) consumiría el mensaje y ejecutaría `AssignPasswordUseCase`.
- Ventajas sobre el evento in-process: reintentos automáticos con backoff, dead-letter queue para mensajes fallidos, y desacoplamiento real entre servicios (el alta de usuarios no se cae si el consumidor está caído).
- El guard de idempotencia de `AssignPasswordUseCase` se vuelve esencial aquí: Pub/Sub garantiza entrega *at-least-once*, por lo que el consumidor debe tolerar mensajes duplicados — que es exactamente lo que ya hace (verifica el estado del usuario antes de actuar).
- Cambio de contrato: al ser asíncrono, el `POST` ya no podría devolver `generatedPassword` en la respuesta; la contraseña generada se entregaría por otro canal (por ejemplo, email de bienvenida con enlace de restablecimiento, que además es más seguro que exponerla en la respuesta HTTP).

### Alternativa: trigger de Firestore con Cloud Functions

El evento también podría implementarse como una **Cloud Function** disparada por Firestore (`onDocumentCreated` en `users/{id}` vía Eventarc), lo más literal a "evento al insertar en la base de datos". Usaría `onDocumentCreated` (no `onDocumentWritten`) precisamente para que el `update` del password no re-dispare la función y se genere un ciclo — la misma precaución que este proyecto resuelve emitiendo el evento solo en la creación.

### Operación

- **Observabilidad**: logs estructurados en Cloud Logging, métricas y alertas en Cloud Monitoring, y trazas con Cloud Trace para seguir el flujo `POST → Pub/Sub → consumidor → update`.
- **Unicidad del email en producción**: con tráfico concurrente real, reemplazaría la verificación `findByEmail` por una transacción de Firestore o un documento índice `emails/{email}` (ver limitación conocida en Decisiones de diseño).
