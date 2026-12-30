# Akankha platform architecture

## Current state
Static HTML/CSS/vanilla JS prototype (West Bengal only). No backend, auth, database or payments. Kept in place until the Next.js port reaches parity.

## Target stack
- Next.js (App Router, TypeScript) + Tailwind
- PostgreSQL + Prisma
- Auth.js with roles: CUSTOMER, VENDOR, ADMIN
- AI orchestrator + typed agents (Zod-validated inputs/outputs)
- Provider interfaces for hotels, flights, trains, maps, weather, currency, payments

## Rules
1. No fabricated availability, prices, reviews or booking confirmations. Demo adapters must be labelled DEMO.
2. Explicit user approval before payment, paid reservation, non-refundable purchase, sharing personal data with vendors, or changing confirmed bookings.
3. Pricing, tax, budget and booking validation are deterministic code, not LLM output.
4. Every important AI action is written to AiActionLog.
5. Festival dates carry a CONFIRMED or ESTIMATED flag; events are PUBLIC, INVITATION_ONLY or PERMISSION_REQUIRED.

## Phases
1 Inspect and plan (this commit) | 2-3 Next.js port, auth, dashboard, DB | 4 Orchestrator and voice | 5 Agents | 6 Festivals and destinations | 7 Hotels, transport, bookings, packages | 8 Marketplace, clothing, photography | 9 Admin, vendors, notifications, analytics | 10 Testing and optimisation
