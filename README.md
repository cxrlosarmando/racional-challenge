# Racional Challenge — Investment Platform

API de inversiones + visualización en tiempo real, construida con **Next.js 15**, **TypeScript** y **Firebase/Firestore**.

---

## Cómo ejecutar

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## Rutas de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/users/[id]` | Obtener usuario |
| `PATCH` | `/api/users/[id]` | Editar información personal |
| `POST` | `/api/users/[id]` | Crear usuario |
| `GET` | `/api/portfolio/[userId]` | Obtener portafolio |
| `PATCH` | `/api/portfolio/[userId]` | Editar portafolio |
| `POST` | `/api/portfolio/[userId]` | Crear portafolio |
| `GET` | `/api/portfolio/[userId]/summary` | Resumen total del portafolio |
| `POST` | `/api/transactions` | Registrar depósito o retiro |
| `GET` | `/api/transactions?userId=&count=` | Últimas transacciones |
| `POST` | `/api/orders` | Registrar orden de compra/venta |
| `GET` | `/api/orders?userId=&count=` | Últimas órdenes |

### Ejemplos de payload

**POST /api/transactions**
```json
{
  "userId": "user1",
  "portfolioId": "portfolio1",
  "type": "deposit",
  "amount": 5000,
  "date": "2026-04-27",
  "description": "Transferencia inicial"
}
```

**POST /api/orders**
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

**PATCH /api/users/[id]**
```json
{ "name": "Carlos Armando", "phone": "+56912345678" }
```

**PATCH /api/portfolio/[userId]**
```json
{ "name": "Mi portafolio", "description": "Inversiones de largo plazo" }
```

---

## Modelo de datos

### `users/{userId}`
```
name: string
email: string
phone?: string
createdAt: ISO string
updatedAt: ISO string
```

### `portfolios/{portfolioId}`
```
userId: string
name: string
description?: string
cashBalance: number       ← se actualiza automáticamente con cada tx/orden
currency: string          ← "USD"
createdAt: ISO string
updatedAt: ISO string
```

### `transactions/{txId}`
```
userId: string
portfolioId: string
type: "deposit" | "withdrawal"
amount: number
date: string              ← fecha ingresada por el usuario
description?: string
createdAt: ISO string
```

### `orders/{orderId}`
```
userId: string
portfolioId: string
side: "buy" | "sell"
ticker: string
quantity: number
price: number
status: "pending" | "executed" | "cancelled"
date: string
createdAt: ISO string
```

### `investmentEvolutions/user1` _(solo lectura — provisto por el desafío)_
```
labels: string[]    ← eje X del gráfico
values: number[]    ← eje Y (valor del portafolio)
currency?: string
updatedAt?: string
```

### Decisiones de diseño

- **Una colección por entidad** en lugar de subcolecciones para facilitar queries globales y evitar deep-nesting.
- **`cashBalance` desnormalizado** en el portafolio: se actualiza en cada operación para que la lectura del saldo sea O(1) sin necesidad de agregar transacciones.
- **`createdAt` como ISO string** (no Timestamp): simplifica la serialización en la API sin perder precisión.
- **Firestore único** para back y front: el frontend puede suscribirse en tiempo real al documento `investmentEvolutions/user1` y la API escribe en las mismas colecciones.

---

## Arquitectura frontend

```
src/
├── app/
│   ├── api/                    # Route handlers — backend
│   │   ├── users/[id]/
│   │   ├── portfolio/[userId]/
│   │   │   └── summary/
│   │   ├── transactions/
│   │   └── orders/
│   ├── page.tsx                # Dashboard principal
│   └── layout.tsx
├── components/
│   ├── atoms/                  # Button, Input, Select, Badge, Skeleton
│   ├── molecules/              # StatCard, SectionHeader, LiveIndicator
│   ├── organisms/              # EvolutionChart, MovementsTable, PortfolioStats,
│   │                           # TransactionForm, OrderForm, Navbar
│   └── templates/              # DashboardTemplate
├── hooks/                      # usePortfolioSummary, useMovements,
│                               # useInvestmentEvolution, useTransactionForm, useOrderForm
├── providers/                  # QueryProvider, ToastProvider
├── services/                   # firestore.ts (lógica de acceso a datos)
├── schemas/                    # Validación Zod
├── types/                      # Interfaces TypeScript
└── lib/                        # firebase.ts, utils.ts
```

**Atomic Design**: átomos sin lógica de negocio → moléculas componen átomos → organismos tienen lógica de dominio → templates solo definen layout.

**Separación de concerns**:
- La lógica de negocio vive en `services/firestore.ts` (server-side)
- La lógica de estado/fetching en `hooks/` (client-side, React Query)
- La validación en `schemas/` con Zod (compartida entre API y formularios)

---

## Parte 2 — Tiempo real

El hook `useInvestmentEvolution` se suscribe con `onSnapshot` de Firestore al documento `investmentEvolutions/user1`. Cada cambio en Firestore actualiza automáticamente el gráfico `EvolutionChart` (Recharts `AreaChart`) sin recargar la página.

---

## Uso de IA

Claude Code (claude-sonnet-4-6) fue utilizado como asistente de desarrollo para:
- Diseñar el modelo de datos y justificar decisiones arquitectónicas
- Generar la estructura del proyecto con atomic design
- Implementar los route handlers con validación Zod
- Construir los hooks de React Query y suscripciones en tiempo real
- Estilizar con Tailwind en tema dark

El flujo fue iterativo: propuesta de arquitectura → aprobación → generación de código → verificación de tipos → ajuste fino.

---

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
