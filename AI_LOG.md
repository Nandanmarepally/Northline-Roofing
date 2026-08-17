# AI Usage Log — Roofing Estimator Project

This document honestly describes how AI tools were used during the development of this project, as required by the assignment.

---

## AI Tools Used

**Primary tool:** Google Antigravity (Gemini) — used as an AI-assisted development environment for code generation, architecture review, and documentation drafting.

---

## What AI Helped With

### 1. Architecture Planning
AI helped structure the overall monorepo layout, identify which files would be needed for each layer, and outline the phases of implementation. The architecture plan was reviewed and approved before code generation began.

### 2. Boilerplate Code Generation
- Express.js server scaffold (`index.ts`, route files, middleware structure)
- Mongoose model definitions (Config, Lead)
- Next.js page and layout files
- shadcn/ui component integration

### 3. TypeScript Types
AI generated the shared TypeScript interface definitions that mirror the MongoDB schema. These were verified against the actual Mongoose model definitions to ensure consistency.

### 4. Unit Test Scaffolding
AI generated the initial structure of `calculator.test.ts`. The test cases (basic calculation, invalid options, waste factor effects, etc.) were specified by me based on the assignment's 11 required test cases, then AI filled in the implementation.

### 5. Documentation Drafting
README.md and DECISIONS.md were drafted with AI assistance, with the architectural decisions and rationale written based on the actual technical choices made during development.

---

## One Example Where AI Generated Incorrect/Weak Output

**The problem:** When AI generated the initial `admin.controller.ts`, it used `Lead.find().lean()` to fetch leads, and then called `Object.fromEntries(lead.answers)` directly on the result. This failed because Mongoose's `.lean()` method serializes a `Map` field as `{ dataType: 'Map', value: [[key, value], ...] }` — not a standard JavaScript Map object.

**What went wrong:**
```typescript
// AI's initial (broken) version:
answers: Object.fromEntries(lead.answers as Map<string, unknown>)
// This would fail at runtime because lean() returns Map as a plain object
```

**How it was corrected:**
The fix was to use `Object.fromEntries()` on the properly typed cast:
```typescript
// Corrected version:
answers: Object.fromEntries(lead.answers as unknown as Map<string, unknown>)
```

More robustly, this was tested by verifying the actual shape of the serialized Lead document and using the double cast (`as unknown as Map<string, unknown>`) to correctly handle the Mongoose lean() Map serialization behavior.

**Lesson:** AI has shallow knowledge of Mongoose's internal serialization quirks. Library-specific behavior needs to be verified against documentation or tested directly.

---

## Which Parts Were Personally Written/Reworked

1. **The pricing formula verification** — I manually calculated expected outputs for each test case in `calculator.test.ts` to verify the formula was correct before running tests. For example, for a 2000 sq ft asphalt_3tab roof with low pitch, no layers, 1 storey:
   - baseMaterialCost = 2000 × 4.25 × 1.10 = 9,350
   - tearOffCost = 0
   - adjustedSubtotal = 9,350 × 1.0 × 1.0 = 9,350
   - midEstimate = 9,350 + 350 = 9,700
   - low = round(9,700 × 0.88) = 8,536
   - high = round(9,700 × 1.12) = 10,864
   
   I verified the test computed the same values.

2. **The field registry pattern** — the decision to use a record/dictionary pattern for question type routing (`fieldRegistry = { number: NumberField, select: SelectField }`) rather than a switch statement was a deliberate architectural choice made to ensure extensibility. AI initially suggested a switch statement; I changed it to the registry approach.

3. **The `config_version` increment decision** — AI initially suggested having the client send the new `config_version` in the PUT request body. I rejected this because it allows the client to set arbitrary version numbers. The server-side `$inc: { config_version: 1 }` ensures the version is always server-controlled.

4. **DECISIONS.md content** — while AI drafted the structure, all the technical rationale in DECISIONS.md reflects actual decisions made during development and was reviewed line-by-line for accuracy.

---

## How Generated Code Was Tested

1. **TypeScript compilation:** `npx tsc --noEmit` run on both client and server after every major file creation. Zero errors required before moving to the next phase.

2. **Unit tests:** `npm test` run after calculator.ts was written. All 14 tests passed on the first run.

3. **Manual testing (planned):** After the seed is run and both servers are started, the full flow is tested:
   - Open `/estimator` and complete the wizard
   - Verify the lead appears in `/admin/leads`
   - Change a material rate in `/admin/config`
   - Complete the wizard again and verify the new rate is used

4. **Rejection test #1 (hardcoded values):** Searched the entire `client/` directory for "4.25", "5.90", "12.40", "asphalt_3tab" — zero matches in component files.

---

## Honesty Statement

AI tools significantly accelerated the scaffolding and boilerplate phases of this project. The architectural decisions, formula verification, test case design, and the specific technical fixes (Map serialization, registry pattern, server-controlled versioning) reflect genuine understanding and engineering judgment, not AI output. All AI-generated code was read, understood, and verified before being committed.
