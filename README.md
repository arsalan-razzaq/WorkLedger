# Employee Work, Salary and Advance Management System

A frontend-only React application for recording employee work, approvals, salary payments, advances, repayments, bonuses, deductions and deterministic running balances.

## Stack

- React with Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- React Context API
- Browser localStorage
- Recharts
- Lucide React
- React Hot Toast

## Run locally

```bash
cd Desktop/employee-work-management-system/frontend
npm install
npm run dev
```

## Demo accounts

- Admin: `admin@example.com` / `Admin@123`
- Employee: `employee@example.com` / `Employee@123`

## Main features

- Mock role-based login and protected admin/employee routes
- Daily work drafts, submissions, approvals and rejections
- Approved-work earnings with hourly-rate snapshots
- Salary payments with automatic excess-to-advance splitting
- Salary advances, repayments and automatic work recovery
- Bonuses, deductions and generated running ledger
- CSV export and printable reports
- Employee profile, employment status and hourly-rate history
- Responsive sidebar, tables, forms, dialogs, loading and empty states

## Local data

All records are stored under `employee_system_*` keys in browser `localStorage`. Seed data is written only on first use. Admins can restore the original records from **Profile Settings → Reset Demo Data**.

## Structure

`src/services` owns persistence and financial calculations, `src/context` hydrates and exposes application state, reusable UI lives in `src/components`, and route modules live in `src/pages`.

## Frontend-only limitation

This phase has no server, database, real authentication, file upload or multi-device synchronization. Passwords are demo data stored locally and are not production-safe. The asynchronous service boundary is designed so a backend API can replace localStorage later without rebuilding page components.
