# Security Specification & Red-Team Payloads — Franato Cards Impressos

## 1. Data Invariants
1. Public visitors (`unauthenticated` or non-admin authenticated users) have **read-only** access (`get` and `list`) to `/categories`, `/products`, and `/settings`. They may **never** create, update, or delete catalog documents or settings.
2. Only verified admins (`request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email `bemvindoardsbh@gmail.com` or an existing `/admins/{uid}` document) may write to `/categories`, `/products`, `/settings`, or `/admins`.
3. Every document ID in single-document reads/writes must pass `isValidId(id)` (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`).
4. Every string field must pass strict `.size()` bounds; every option array (`formats`, `materials`, `finishes`, `quantities`) must be non-empty and bounded (`>= 1 && <= 20`).
5. Every `updatedAt` / `addedAt` timestamp must equal `request.time`.
6. `/admins/{adminUid}` contains PII (`email`) and must never be readable by non-admins.
7. Unknown/shadow keys are rejected via `keys().hasAll(...) && keys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Anonymous client writes to `/products/fake-prod`.
2. **Non-Admin Authenticated Category Create**: Random signed-in Gmail user writes to `/categories/hacked`.
3. **Unverified Admin Email Spoof**: Signed-in user with `email: "bemvindoardsbh@gmail.com"` and `email_verified: false` writes to `/products/cartao`.
4. **Shadow Field Injection on Product**: Admin writes valid product plus ghost field `isVerified: true`.
5. **Client Timestamp Forgery**: Admin writes product with `updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
6. **ID Poisoning Attack**: Admin writes to `/products/bad..id$123`.
7. **Resource Exhaustion String Attack**: Admin writes product `title` with 500 characters (`> 120`).
8. **Empty Option Array Attack**: Admin writes product with `formats: []`.
9. **Unbounded Array Attack**: Admin writes product with 25 items in `formats` (`> 20`).
10. **Negative Base Price Attack**: Admin writes product with `basePrice: -10`.
11. **Non-Admin Reading `/admins`**: Non-admin signed-in user calls `getDoc('/admins/someUid')`.
12. **Self-Privilege Escalation**: Non-admin user attempts `setDoc('/admins/' + uid, { email: user.email, addedAt: serverTimestamp() })`.
