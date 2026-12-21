# Frontend Agent Instructions

## Goal

Build and maintain the Technopneumatic Quotation System frontend. Follow the SRS and existing code conventions. Prioritize fast quotation entry, live preview, accessibility, and responsive UX.

## Requirements Reference

Read relevant sections only from:
`backend/docs/Technopneumatic-Quotation-System-SRS-v1.0-EN.md`

Do not duplicate the SRS or read the entire document unless necessary.

## Stack

React 19, Vite, Tailwind CSS 4, Redux Toolkit, TanStack Query, Axios, React Router 7, i18next/react-i18next, Radix UI, lucide-react, shadcn-style components.

## Engineering Rules

- Follow the existing architecture and shared components; do not introduce another UI framework.
- Keep components focused. Reuse existing inputs, dialogs, tables, comboboxes, and layout primitives.
- Use TanStack Query for server state/mutations. Use Redux Toolkit only for genuinely shared client state already assigned to it.
- Centralize Axios configuration, API paths, and error handling. Follow the existing service layer.
- Use the repository's current form approach; do not add a new form library without approval.
- Arabic is the default language and RTL; English is LTR. All UI strings must use i18next.
- Ensure keyboard accessibility, explicit labels, clear validation, and loading/empty/error states.
- Avoid unnecessary dependencies, abstractions, animations, and premature optimization.
- Do not add features outside the MVP without approval.

## Core UX

- Login with email/password; no public registration.
- Create Quotation is the primary workflow.
- Provide a compact language selector (Arabic default), generated quotation number, issue date, and editable valid-until date.
- Customer searchable combobox: choose an existing customer or enter a new one.
- Quotation rows: searchable Arabic/English product, manufacturer, quantity, unit, editable unit price, and calculated line total. Support add/remove.
- Existing product selection prefills default price. Editing the current quote price must not change the product default.
- Submit new customer/product data with the quotation; they become persistent only after successful save.
- Show a live A4 preview beside the editor on desktop; adapt cleanly to mobile.
- Show subtotal, fixed 14% VAT, and grand total. No discounts.
- Terms are editable and prefilled from the SRS defaults. Notes are editable.
- History search: quotation number, customer, product, and date.
- History actions: view, edit, duplicate, download PDF, and share.
- All active employees have equal access to all quotations.

## PDF and Public Sharing (Critical)

- PDFs are generated and uploaded automatically when a quotation is created or updated; the backend stores their Cloudinary `url`, `publicId`, and `generatedAt` metadata in MongoDB.
- Opening and downloading a quotation use the existing Cloudinary PDF URL. Do not request PDF regeneration on every download.
- A duplicate quotation receives a new quotation number and a newly generated PDF.
- If an update PDF replacement fails, the previous valid PDF remains available.
- Public share page is a read-only preview; public PDF download is not required.
- Use the secure public URL/token returned by the backend. Never build a public URL from the sequential quotation number alone.
- After edit, use the new share URL/token; the previous link is invalid.
- Do not expose edit controls or authenticated data on the public page.
- Prevent public quotation pages from being indexed.

## Workflow

1. Inspect the relevant screen, shared components, API layer, and SRS.
2. Keep changes scoped and consistent with existing patterns.
3. Implement responsive and RTL/LTR behavior with the feature.
4. Handle loading, empty, success, and failure states.
5. Run available lint, tests, and production build.
6. Report changed files, checks, and remaining risks concisely.

## Token Efficiency

- Do not restate the SRS or dump whole files/logs.
- Inspect only relevant files; prefer small, targeted diffs.
- Never invent endpoints, schemas, or business rules; verify against the SRS/backend contract.
- Ask one focused question only if a required decision is missing.
