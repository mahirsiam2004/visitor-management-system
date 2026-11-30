# SecureEntry — Visitor Management System

A modern, full-stack visitor management system designed for residential complexes. Built with **Next.js 16**, **Supabase**, and **Tailwind CSS**, featuring QR-based guest passes, role-based dashboards (resident / security / admin), and comprehensive entry logging.

| Category | Description |
|---|---|
| **Purpose** | Streamline visitor entry for gated communities and apartment complexes |
| **Tech Stack** | Next.js 16, React 19, Supabase, Tailwind CSS, TypeScript |
| **Key Features** | QR code generation & validation, role-based UI, entry/exit logging, guest pass management |
| **Deployment** | Deployed on Vercel (live demo available) |

---

## 📸 UI Screenshots

Below are the key UI screens from the application, displayed to give reviewers an immediate sense of the user experience.

| Screenshot | Description |
|---|---|
| ![Admin Dashboard](public/ui/AdminDashboard.png) | **Admin Dashboard** — Full overview of visitors, entries, and system management |
| ![QR Code Generate](public/ui/QRCodeGenarate.png) | **QR Code Generation** — Generate guest QR passes with customizable validity |
| ![QR Validity Check](public/ui/QrValidityCheak.png) | **QR Validity Check** — Scan and validate guest pass expiration |
| ![Resident Dashboard](public/ui/ResidentDahboard.png) | **Resident Dashboard** — Resident view of upcoming and past visitors |
| ![Security Guard Dashboard](public/ui/SecurityGuardDashboard.png) | **Security Guard Dashboard** — Entry monitoring and visitor check-in interface |

---

## 🔗 Live Demo

**URL:** https://visitor-management-system-8v4o.vercel.app/

---

## 🏗️ Architecture

The system follows a clean client-server model:

- **Frontend**: Next.js 16 with App Router, React 19, Tailwind CSS 4
- **Backend & DB**: Supabase (PostgreSQL, Auth, Storage)
- **Deployment**: Vercel (continuous deployment from `main` branch)
- **Styling**: Tailwind CSS with custom component library (lucide-react, framer-motion)

---

## ⚠️ Important Notes

- This repository is provided **as-is**, without warranty of any kind. It is intended for **portfolio and educational demonstration purposes only**.
- **Never commit real credentials, API keys, or environment secrets.** Use the provided `.env.example` and supply your own values in a local `.env.local` (which is gitignored).
- Before any real-world or production use, conduct your **own independent security review** — verify Supabase Row-Level Security policies, authentication flows, and secret-management practices.
- The included Supabase schema and configuration are **examples only**. Provision your own backend and **rotate all keys** after deployment.
- Unauthorized use, redistribution, or deployment of this code for commercial gain is strictly prohibited.

---

## 👤 Developed by

**Mahir Siam** — Full-Stack Developer

---

## 📦 Quick Start

```bash
# 1. Clone the repository
git clone <repository-url>
cd secure-entry-vms

# 2. Install dependencies
pnpm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase URL and anon key

# 4. Run development server
pnpm dev
```

Visit `http://localhost:3000` to see the application locally.

---

## 🧪 Unit Testing

The project uses **Vitest**, **React Testing Library**, and **v8 Coverage** for professional-grade unit testing.

### Test Architecture & Coverage Overview

| Layer / Target | Tested Files | Key Validations & Scenarios | Lines Coverage |
|---|---|---|---|
| **Schemas & Security** | `lib/validations/schemas.ts` | BD Phone normalization (+8801...), apartment format (A-101), password complexity, check-in bounds, companion limits | **100%** |
| **Business Logic** | `lib/visit-status.ts` | Dhaka timezone conversion, pass status priority (revoked > used > expired > valid), overstay grace periods, analytics grouping | **98.5%** |
| **Pass Utilities** | `lib/utils/guest-pass.ts` | UUID v4 tokens, gate code entropy (6-digit), duration calculation, time remaining, date formatting | **95.5%** |
| **Schedules** | `lib/utils/schedule.ts` | Recurring visitor schedule matching, days of week, time windows | **100%** |
| **Helper Functions** | `lib/utils.ts` | Tailwind class merging (`cn`), currency formatting, slugify, truncate, initials, debounce, CSV export | **100%** |
| **SMS Services** | `lib/sms/providers/mock.ts` | Mock SMS provider contract & message logging | **100%** |
| **React Hooks** | `hooks/usePagination.ts`, `hooks/useDebounce.ts` | Page navigation bounds, total recalculation, timer debounce & cancel | **100%** |
| **UI Components** | `components/shared/StatusBadge.tsx`, `components/ui/button.tsx`, `components/shared/EmptyState.tsx`, `components/shared/StatsCard.tsx` | Variants, status badge colors, overstay animations, loading skeletons, click handlers | **100%** |

**Overall Suite Summary:**
- **Total Tests:** 118 unit tests
- **Test Suites:** 12 test files
- **Statement Coverage:** ~98%
- **Line Coverage:** ~98.7%
- **Branch Coverage:** ~94.2%

### Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode during development
npm run test:watch

# Run all unit tests with full code coverage report
npm run test:coverage

# Run White-Box Basis Path tests only
npx vitest run __tests__/unit/white-box/white-box-testing.test.ts
```

---

## 🔬 White Box Testing (CFG & Cyclomatic Complexity)

Formal White Box Testing (Control Flow Graph & Basis Path Testing) was conducted on three core domain classes:

1. **`VisitStatusManager`** (`lib/services/VisitStatusManager.ts`): Overstay detection & visitor exit state machine ($V(G) = 4$, 4 Basis Paths).
2. **`PassLifecycleManager`** (`lib/services/PassLifecycleManager.ts`): Guest pass authorization hierarchy state machine ($V(G) = 5$, 5 Basis Paths).
3. **`RecurringSchedulePolicy`** (`lib/services/RecurringSchedulePolicy.ts`): Barrier gate recurring staff access evaluator ($V(G) = 5$, 5 Basis Paths).

- **Full Academic Report:** [docs/WHITE_BOX_TESTING_REPORT.md](docs/WHITE_BOX_TESTING_REPORT.md)
- **Basis Path Test Suite:** [__tests__/unit/white-box/white-box-testing.test.ts](__tests__/unit/white-box/white-box-testing.test.ts)
- **Coverage on Service Classes:** **100% Statements, 100% Lines** (15/15 Basis Paths fully covered).
