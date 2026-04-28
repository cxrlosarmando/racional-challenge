# Racional Challenge — Investment Platform

Dashboard de inversiones con API REST + visualización de portafolio en tiempo real.

**Stack:** Next.js 15 · TypeScript · SQLite + Prisma · Firebase/Firestore · Recharts · TailwindCSS · React Query · Zod

---

## Decisión de arquitectura general

El desafío tiene dos partes independientes: una **API de inversiones** (Parte 1) y un **frontend con visualización en tiempo real** (Parte 2). Decidí resolverlas como **una sola aplicación Next.js** en lugar de dos proyectos separados.

**¿Por qué Next.js para ambas partes?**

Next.js permite tener el backend y el frontend en el mismo servidor y repositorio. Los **API Routes** (`/app/api/...`) actúan como los endpoints de la Parte 1, y las páginas React consumen esos mismos endpoints para la Parte 2. Esto elimina la necesidad de configurar CORS, mantener dos servidores, o coordinar dos repositorios distintos.

```
Un solo servidor Next.js
├── /api/transactions     → Parte 1: registrar depósitos y retiros
├── /api/orders           → Parte 1: registrar compras y ventas
├── /api/portfolio/:id    → Parte 1: consultar y editar portafolio
├── /api/users/:id        → Parte 1: consultar y editar usuario
└── / (página principal)  → Parte 2: dashboard con gráfico en tiempo real
```

**¿Qué base de datos se usa?**

La Parte 1 (API de inversiones) usa **SQLite con Prisma ORM**. Es una base de datos relacional que persiste en un archivo local (`prisma/dev.db`), sin necesidad de instalar ni configurar ningún servicio externo. Prisma se encarga de las migraciones y del cliente tipado en TypeScript.

Las tablas son: `User`, `Portfolio`, `Transaction`, `StockOrder`.

Al arrancar el servidor por primera vez, se ejecuta automáticamente un seed que crea el usuario `user1` y el portafolio `portfolio1` con $10.000 de saldo inicial, de modo que la aplicación funciona desde el primer `npm run dev`.

La Parte 2 (gráfico en tiempo real) usa **Firebase/Firestore** directamente en el cliente, suscribiéndose con `onSnapshot` al documento `investmentEvolutions/user1` del proyecto `racional-exam` provisto por el desafío.

---

## 1. Instrucciones para ejecutar

### Requisitos
- Node.js 18+
- npm

### Instalación y ejecución

```bash
# 1. Clonar o descomprimir el proyecto
cd racional-challenge

# 2. Instalar dependencias
npm install

# 3. Crear la base de datos SQLite y aplicar migraciones
npx prisma migrate dev

# 4. Iniciar servidor de desarrollo
npm run dev
```

Abrir **http://localhost:3000** en el browser.

> Al arrancar, el servidor ejecuta automáticamente un seed que crea el usuario `user1` y el portafolio `portfolio1` con **$10.000 de saldo inicial** en la base de datos SQLite. Si el usuario ya existe, el seed no hace nada.

### Base de datos

El archivo SQLite se genera en `prisma/dev.db`. Para inspeccionar los datos directamente:

```bash
# Ver tablas y datos con Prisma Studio (interfaz visual)
npx prisma studio
```

### Build de producción

```bash
npm run build
npm start
```

---

## 2. Rutas de la API

Base URL: `http://localhost:3000/api`

### Usuarios

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/users/:id` | Obtener datos del usuario |
| `PATCH` | `/users/:id` | Editar información personal |
| `POST` | `/users/:id` | Crear usuario |

**PATCH /api/users/user1** — editar información personal
```json
{
  "name": "Carlos Armando",
  "email": "carlos@ejemplo.com",
  "phone": "+56912345678"
}
```

---

### Portafolio

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/portfolio/:userId` | Obtener portafolio |
| `PATCH` | `/portfolio/:userId` | Editar información del portafolio |
| `POST` | `/portfolio/:userId` | Crear portafolio |
| `GET` | `/portfolio/:userId/summary` | Resumen total: saldo, invertido, depositado, retirado |

**PATCH /api/portfolio/user1** — editar portafolio
```json
{
  "name": "Mi portafolio largo plazo",
  "description": "Inversiones diversificadas",
  "currency": "USD"
}
```

**GET /api/portfolio/user1/summary** — respuesta de ejemplo
```json
{
  "portfolio": { "id": "portfolio1", "cashBalance": 13245, "currency": "USD", "..." },
  "cashBalance": 13245,
  "totalInvested": 1755,
  "totalDeposited": 5000,
  "totalWithdrawn": 0,
  "recentTransactions": [...],
  "recentOrders": [...]
}
```

---

### Transacciones (depósitos y retiros)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/transactions` | Registrar depósito o retiro |
| `GET` | `/transactions?userId=&count=` | Últimas transacciones del usuario |

**POST /api/transactions** — registrar depósito
```json
{
  "userId": "user1",
  "portfolioId": "portfolio1",
  "type": "deposit",
  "amount": 5000,
  "date": "2026-04-27",
  "description": "Transferencia bancaria"
}
```

**POST /api/transactions** — registrar retiro
```json
{
  "userId": "user1",
  "portfolioId": "portfolio1",
  "type": "withdrawal",
  "amount": 1000,
  "date": "2026-04-27"
}
```

> Al registrar una transacción, el `cashBalance` del portafolio se actualiza automáticamente.

---

### Órdenes de bolsa

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/orders` | Registrar orden de compra o venta |
| `GET` | `/orders?userId=&count=` | Últimas órdenes del usuario |

**POST /api/orders** — orden de compra
```json
{
  "userId": "user1",
  "portfolioId": "portfolio1",
  "side": "buy",
  "ticker": "AAPL",
  "quantity": 10,
  "price": 175.50,
  "date": "2026-04-27"
}
```

**POST /api/orders** — orden de venta
```json
{
  "userId": "user1",
  "portfolioId": "portfolio1",
  "side": "sell",
  "ticker": "AAPL",
  "quantity": 5,
  "price": 190.00,
  "date": "2026-04-27"
}
```

> Las órdenes se ejecutan inmediatamente (`status: "executed"`) y ajustan el `cashBalance`: compra descuenta, venta acredita.

---

## 3. Modelo de datos y justificación

**Motor:** SQLite · **ORM:** Prisma · **Archivo:** `prisma/dev.db` · **Schema:** `prisma/schema.prisma`

### Entidades

#### `User`
```ts
{
  id: string
  name: string
  email: string
  phone?: string
  createdAt: string   // ISO 8601
  updatedAt: string
}
```

#### `Portfolio`
```ts
{
  id: string
  userId: string
  name: string
  description?: string
  cashBalance: number  // saldo actualizado en tiempo real
  currency: string     // "USD"
  createdAt: string
  updatedAt: string
}
```

#### `Transaction`
```ts
{
  id: string
  userId: string
  portfolioId: string
  type: "deposit" | "withdrawal"
  amount: number
  date: string         // fecha operación (ingresada por usuario)
  description?: string
  createdAt: string    // fecha de registro en el sistema
}
```

#### `StockOrder`
```ts
{
  id: string
  userId: string
  portfolioId: string
  side: "buy" | "sell"
  ticker: string
  quantity: number
  price: number
  status: "pending" | "executed" | "cancelled"
  date: string
  createdAt: string
}
```

#### `investmentEvolutions/user1` _(Firestore — solo lectura, provisto por el desafío)_
```ts
{
  array: Array<{
    date: Timestamp          // fecha del punto
    portfolioValue: number   // valor total del portafolio
    portfolioIndex: number   // índice base 100
    dailyReturn: number      // retorno diario (fracción decimal)
    contributions: number    // aportaciones acumuladas
  }>
}
```
356 puntos diarios desde 2019-01-01 hasta 2019-12-22.

---

### Decisiones de diseño

**`cashBalance` desnormalizado en Portfolio**
El saldo disponible se escribe directamente en el portafolio cada vez que ocurre una transacción u orden. Esto permite leerlo en O(1) sin necesidad de agregar el historial completo. La alternativa (sumar todas las transacciones en cada consulta) crece linealmente con el tiempo.

**`date` vs `createdAt` separados**
`date` es la fecha de la operación según el usuario (puede ser pasada), `createdAt` es el timestamp de inserción en el sistema. Esto permite registrar operaciones retroactivas sin perder trazabilidad.

**Validación con Zod en la capa de API**
Los schemas Zod en `src/schemas/index.ts` validan los payloads antes de tocar la capa de datos. Errores de validación devuelven HTTP 400 con detalle de campo.

**Store en memoria para la API**
El Firestore del desafío (`racional-exam`) tiene reglas de seguridad que solo permiten leer `investmentEvolutions/user1`. Las colecciones propias (`users`, `portfolios`, etc.) usan un store en memoria pre-cargado, lo cual es suficiente para demostrar todos los endpoints. En producción se reemplazaría por PostgreSQL o un proyecto Firebase propio.

**`firebase/firestore/lite` en el servidor, `firebase/firestore` en el cliente**
El SDK completo de Firestore usa gRPC/WebSockets, incompatible con los API Routes de Next.js (entorno Node.js serverless). El SDK lite usa HTTP puro y es apto para el servidor. El SDK completo se mantiene solo en el cliente para `onSnapshot` (tiempo real).

---

## 4. Arquitectura del proyecto

```
src/
├── app/
│   ├── api/                     # Route handlers REST (backend)
│   │   ├── users/[id]/
│   │   ├── portfolio/[userId]/
│   │   │   └── summary/
│   │   ├── transactions/
│   │   ├── orders/
│   │   └── seed/                # Estado actual del store (debug)
│   ├── page.tsx                 # Dashboard principal
│   └── layout.tsx
├── components/
│   ├── atoms/        Button, Input, Select, Badge, Skeleton
│   ├── molecules/    StatCard, SectionHeader, LiveIndicator
│   ├── organisms/    EvolutionChart, PortfolioStats, MovementsTable,
│   │                 TransactionForm, OrderForm, Navbar
│   └── templates/    DashboardTemplate
├── hooks/
│   ├── usePortfolioSummary.ts   # React Query → GET /api/portfolio/summary
│   ├── useMovements.ts          # Combina transacciones + órdenes
│   ├── useInvestmentEvolution.ts# onSnapshot → Firestore tiempo real
│   ├── useTransactionForm.ts    # Estado + submit del formulario
│   └── useOrderForm.ts
├── providers/
│   ├── QueryProvider.tsx        # React Query client
│   └── ToastProvider.tsx        # Notificaciones
├── services/
│   └── firestore.ts             # Lógica de acceso a datos (store en memoria)
├── schemas/index.ts             # Validación Zod
├── types/index.ts               # Interfaces TypeScript
└── lib/
    ├── firebase.ts              # Firebase SDK completo (cliente, onSnapshot)
    ├── firebase-lite.ts         # Firebase SDK lite (servidor, HTTP)
    ├── store.ts                 # Store en memoria pre-seeded
    └── utils.ts                 # cn(), formatCurrency(), formatDate()
```

**Atomic Design aplicado:**
- **Atoms** — sin estado ni lógica de negocio. Solo estilos y props HTML.
- **Molecules** — componen átomos. Pueden tener estado local simple.
- **Organisms** — consumen hooks y servicios. Tienen lógica de dominio.
- **Templates** — definen layout. Sin lógica de negocio.

---

## 5. Parte 2 — Visualización en tiempo real

El hook `useInvestmentEvolution` abre una suscripción `onSnapshot` al documento `investmentEvolutions/user1` en Firestore. Cualquier cambio en ese documento actualiza el gráfico instantáneamente sin recargar la página.

El gráfico (`EvolutionChart`) muestra:
- Curva de `portfolioValue` a lo largo del tiempo (eje Y)
- Fechas reales del dataset en el eje X (356 puntos, 2019)
- Tooltip con retorno diario, aportaciones acumuladas e índice por cada punto
- Variación total desde el inicio en porcentaje
- Indicador "En vivo" parpadeante mientras la suscripción está activa

---

## 6. Uso de IA

**Herramienta:** Claude Code (`claude-sonnet-4-6`) vía CLI de Anthropic.

### Cómo se integró

**Diseño de arquitectura**
Antes de escribir código, se discutió con el asistente la estructura del proyecto: elección de Next.js para unificar back y front, Atomic Design para los componentes, separación de hooks/services/schemas. El asistente propuso y justificó cada capa; yo aprobé antes de ejecutar.

**Exploración del dato real**
Al no poder ver el documento de Firestore directamente, le pedí al asistente que hiciera un `curl` a la REST API de Firestore para inspeccionar la estructura real del documento `investmentEvolutions/user1`. Descubrimos que la estructura era `{ array: [{ date, portfolioValue, portfolioIndex, dailyReturn, contributions }] }` y no `{ labels, values }` como asumíamos inicialmente. Eso llevó a corregir el tipo, el hook y el gráfico.

**Diagnóstico de errores en tiempo real**
Cuando el servidor devolvía `permission-denied` al intentar escribir en Firestore, el asistente leyó los logs, identificó que el SDK completo de Firestore usa gRPC (incompatible con API Routes de Next.js) y propuso usar `firebase/firestore/lite` para el servidor. Luego, al confirmar que las reglas de seguridad del proyecto del desafío tampoco permitían escrituras externas, propuso el store en memoria como solución pragmática para la demo.

**Generación de UI con referencias de producto**
Para los formularios de compra/venta y depósito/retiro, le pedí explícitamente que tomara referencias de productos como Robinhood y Trading212. El resultado fue tabs con color semántico (verde/rojo), atajos de monto, botón "Máx" que calcula la cantidad comprable con el saldo disponible, y card de resumen de orden antes de confirmar.

**Toma de decisiones técnicas clave guiadas por IA:**
- `cashBalance` desnormalizado vs. agregación en consulta → eligió desnormalizado con justificación de O(1)
- `firebase/firestore` (cliente) vs. `firebase/firestore/lite` (servidor) → identificó la incompatibilidad gRPC
- Store en memoria vs. SQLite vs. Firebase propio → presentó las opciones con pros/contras, yo elegí en memoria para la demo
