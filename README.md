# HelloFit — Admin Panel

React 19 and Vite admin panel for the HelloFit platform: customers, trainers, bookings, catalogue, coupons, payments and earnings.

**Stack:** React 19 · TypeScript · Vite · React Router 7 · Reactstrap / Bootstrap SCSS · i18next

## Overview

The operator-facing surface of the HelloFit platform. Administrators manage the service catalogue, approve and manage trainers, oversee bookings and reviews, run coupons and reconcile payments, earnings and payouts — all against the shared NestJS API.

## Features

- Customer and trainer management, including trainer approval and profile review
- Booking oversight and status management
- Service catalogue creation and editing
- Coupons, payments, earnings and payout reconciliation
- Reviews moderation and an operations dashboard
- Multi-language interface via i18next with browser language detection

## Technical highlights

- React 19 with Vite and TypeScript; linted with oxlint
- React Router 7 for routing, Reactstrap and Bootstrap SCSS for the component layer
- Toast notifications and transition groups for interface feedback
- Shares the same REST contract as the Flutter apps and the Next.js website

## Related repositories

- [`hello_fit_backend`](https://github.com/riteshlahabar/hello_fit_backend) — NestJS 12 + Prisma + PostgreSQL API
- [`hello_fit_customer_web`](https://github.com/riteshlahabar/hello_fit_customer_web) — Next.js 16 customer website

---

Built with **Claude Code (Claude Max)** as the primary development workflow — agent-driven feature delivery, specification and documentation-first development, AI code review and automated test generation.

**Ritesh Lahabar** — Flutter & Laravel developer, Amravati, India  
[GitHub](https://github.com/riteshlahabar) · [LinkedIn](https://www.linkedin.com/in/ritesh-lahabar-0a674b170)
