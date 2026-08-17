# Architecture Decision Records — Roofing Estimator

This document explains every significant technical decision made during development. It is written to support a live technical interview where each choice must be defensible.

---

## 1. Why Next.js?

**Decision:** Next.js 15 with App Router.

**Reasoning:**
- Server Components allow the estimator page to fetch the config on the server and pass it to the client wizard. This means the first render is fully populated — no loading spinner for the initial config fetch.
- ISR (`revalidate = 60`) means admin config changes propagate to the public estimator within 60 seconds without a redeploy.
- API routes could have been used but were intentionally avoided to keep the Express backend separate (per the assignment requirement).
- Next.js is the industry standard for React applications requiring SEO and SSR.

---

## 2. Why Express.js (not Next.js API routes)?

**Decision:** Separate Express.js server on port 4000.

**Reasoning:**
- The assignment explicitly required a separate Express backend.
- Keeping the API server independent of the frontend means it can be deployed, scaled, and replaced independently.
- Express is the most widely understood Node.js framework — important for interview explainability.
- The separation enforces a clean architectural boundary: the frontend is a client, not an internal caller.

---

## 3. Why MongoDB?

**Decision:** MongoDB Atlas with Mongoose.

**Reasoning:**
- The configuration is a document (nested business info, questions, options, modifiers). A document database maps naturally to this structure — no foreign key joins needed.
- The `answers` field on a Lead needs to store arbitrary key-value pairs. A Mongoose Map field handles this cleanly without a rigid schema.
- MongoDB Atlas offers a free tier suitable for this project.
- JSON-native storage simplifies the API response — the document shape is the response shape.

**Alternative considered:** PostgreSQL with JSONB — would also work, but adds an ORM (Prisma/TypeORM) and requires schema migrations for config changes.

---

## 4. Why Configuration-Driven Architecture?

**Decision:** All questions, labels, options, rates, multipliers, and validation rules live in MongoDB.

**Reasoning:** This is the core business requirement. A roofing company's pricing changes frequently:
- Material costs change seasonally.
- Permit fees vary by municipality.
- The business may add/remove service offerings.

If these values were hardcoded in the frontend, every pricing change would require a developer, a PR, a deployment, and downtime risk. By making them config-driven, the owner can update prices through the admin panel and every new estimate immediately uses the new rates.

**Interview answer for "How does a config change reach the estimator?"**
1. Admin saves new rate in the Owner Panel.
2. `PUT /api/admin/config` is called → server updates MongoDB and increments `config_version`.
3. Next.js ISR revalidates the estimator page within 60 seconds.
4. Next visit to `/estimator` fetches new config from server.
5. All subsequent estimates use the new rate.

---

## 5. Pricing Formula

**Formula chosen:**

```
baseMaterialCost = area × rate_per_sqft × (1 + waste_factor)
tearOffCost      = area × tear_off_per_sqft
adjustedSubtotal = (baseMaterialCost + tearOffCost) × pitch_multiplier × stories_multiplier
midEstimate      = adjustedSubtotal + permit_flat_fee
estimate_low     = round(midEstimate × (1 - range_spread_pct/100))
estimate_high    = round(midEstimate × (1 + range_spread_pct/100))
```

**Reasoning:**
- Multipliers are applied AFTER summing material + tear-off costs because pitch and height affect the total labour cost, not just material.
- The permit fee is a flat add-on, not multiplied by pitch/height.
- `Math.round()` produces whole currency units — appropriate for rough estimates.
- The calculator is a pure function (`calculator.ts`) with no DB dependencies, making it trivially testable.

---

## 6. Validation Decisions

**Decision:** Validate on both frontend and backend. Backend is authoritative.

**Reasoning:**
- Frontend validation (Zod + React Hook Form) provides instant user feedback without a network round-trip.
- Backend validation is mandatory because browsers can be manipulated — a user could POST arbitrary values directly to the API.
- The backend validates answers against the *live* config, not the config the user loaded. This prevents submitting stale option values.
- Zod is used on both sides for the same validation DSL.

**Two-layer validation:**
1. Shape validation (Zod): is the request body structurally correct?
2. Semantic validation (controller code): are the answer values valid options in the current config?

---

## 7. Authentication Approach

**Decision:** JWT stored in HTTP-only, SameSite=Strict cookie.

**Reasoning:**
- HTTP-only: the token is not accessible to JavaScript, preventing XSS attacks from stealing it.
- SameSite=Strict: the cookie is not sent on cross-site requests, preventing CSRF.
- No token in `localStorage` or `sessionStorage`.
- Single admin user — no database-backed user table needed. Credentials in environment variables.
- bcrypt comparison used when password is pre-hashed (production). Plain-text comparison supported for development convenience.

**Why not sessions?** Sessions require server-side storage (Redis or DB). JWT in a cookie is stateless and works across horizontal scaling without a session store.

---

## 8. Currency Handling

**Decision:** Currency code (ISO 4217) stored in the Config document. `Intl.NumberFormat` used for display. No hardcoded "USD" anywhere in the frontend.

**Reasoning:**
- The client (Northline Roofing) uses USD today. But the application is designed to support any currency without code changes.
- `Intl.NumberFormat(undefined, { style: 'currency', currency })` automatically handles the correct symbol, decimal separator, and grouping for any ISO currency code.
- If a future client uses INR, they set their config with `currency: "INR"` and their own market-specific pricing. No exchange rate conversion — the pricing is configured for that market.
- Each Lead snapshots the currency at submission time, so historical leads display correctly even if the business changes currency.

---

## 9. What Was Intentionally NOT Built

| Feature | Reason not built |
|---------|-----------------|
| Immutable config version history | Adds significant complexity (new document per save). Single mutable document with incrementing version is sufficient for the lead audit requirement. Documented here as a known limitation. |
| Email notifications | Outside assignment scope. |
| CSV export | Stretch goal — would add `json2csv` package and a download endpoint. |
| Customer accounts | Outside scope. |
| Multi-tenancy | Outside scope — this is a single-business application. |
| Complex RBAC | Single admin credential is sufficient. |
| Webhook on lead creation | Stretch goal. Would POST to a configurable URL in the config document. |
| Config version history UI | Would store past config documents in a separate collection for comparison. |

---

## 10. Seed-Data Oddities

- The seed stores `tear_off_per_sqft: 0` for the "None — new build" layers option. Zero is a valid value and the formula handles it correctly (tear-off cost = 0).
- All numeric values are stored as JavaScript `number` type (not strings), as required by the specification.
- The `layers` option values are string `"0"`, `"1"`, `"2"` (not integers) because they are select option values — consistently string-typed across all select questions.

---

## 11. Questions for the Real Client

These questions would be asked before production deployment:

1. Is the pricing formula accurate for your local market? The formula was specified in the assignment — a real engagement would verify against actual project data.
2. Do you want email notifications when a lead submits?
3. Should leads be exportable to CSV or integrated with a CRM (HubSpot, Salesforce)?
4. Should the estimate be emailed to the homeowner automatically?
5. What constitutes a "valid" phone number? The current validation accepts any 7+ character string.
6. Should the admin be able to create entirely new questions, or only edit existing ones?
7. Is the $350 permit fee constant across Columbus, or does it vary by suburb?
8. Should tear-off costs and material costs be split out in the estimate result?

---

## 12. What Would Be Built With Another Week

1. **Immutable config version history** — store each config update as a new document; allow admins to view the pricing history for any lead.
2. **CSV lead export** — add a "Download CSV" button in the admin leads page.
3. **Email notification** — Nodemailer integration: notify the owner on new lead, send the estimate to the homeowner.
4. **Webhook** — configurable URL in the config document; POST lead data on submission (CRM integration).
5. **Admin question creation** — allow the owner to add entirely new questions, not just edit existing ones.
6. **Integration tests** — Supertest tests for all API routes (currently only calculator unit tests exist).
7. **Lead status management** — allow the admin to mark leads as "Contacted", "Quoted", "Won", "Lost".
8. **Rate limiting on all endpoints** — currently only the estimate endpoint is rate-limited.
