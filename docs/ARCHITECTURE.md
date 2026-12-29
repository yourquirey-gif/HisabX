# Architecture and plan

## Stack
React, TypeScript, Vite, Tailwind. Backend: AWS Amplify Gen 3 (PostgreSQL 17, Better Auth, PostgREST Data API).
To verify with a spike before relying on them: Drizzle, server functions, S3 uploads.

## Schema plan
companies, members, roles, invoice_series, godowns; parties, products, units, unit_conversions, tax_rates (effective dated);
invoices, invoice_lines, purchases, payments, credit_debit_notes, stock_movements;
accounts, journal_entries, journal_lines; documents, imports, audit_logs.
Every business table carries company_id. Money is NUMERIC.

## Rules
- Frontend grouped by feature, with shared components.
- Invoice, stock and ledger posting happens server-side in one transaction; corrections are reversals.
- Row Level Security per company; server-side role checks; secrets never committed.

## Roadmap
1 Foundation, login, companies. 2 Masters. 3 Billing and PDF. 4 Accounting and payments.
5 Purchases and inventory. 6 Reports and dashboard. 7 Imports and OCR. 8 Security review and launch.

## Testing
Vitest (calculations), database tests (isolation, permissions, balanced journals), Playwright (flows).

## Deployment
Local, preview, production. Production only with owner approval. Take a backup before migrations.

## Known limits of the GST engine
UTGST is not labelled separately; specific (per-unit) cess, reverse charge and exports are not handled.
Tax is rounded per line. Confirm rounding and rates with a CA before real use.
