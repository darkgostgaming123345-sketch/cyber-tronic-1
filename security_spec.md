# CYBER TRONIC Security Specification

## 1. Data Invariants
- Only verified Super Admins (`darkgostgaming123345@gmail.com` or records in `/admins/{uid}` with `role == 'super_admin'`) can create, update, or delete `/admins/{uid}` documents or modify `/siteSettings/*`.
- Public visitors can only read `published == true` documents for `/banners`, `/themes`, `/effects`, `/products`, `/projects`, `/faqs`, and `status == 'published'` for `/pages`. Drafts are strictly restricted to Admins.
- `/orders` contain customer PII (`customerName`, `phone`, `email`, `address`): `get` and `list` are strictly restricted to `resource.data.userId == request.auth.uid` or `isAdmin()`.
- `/messages` contain customer PII (`name`, `phone`, `email`, `message`): `get` and `list` are strictly restricted to `resource.data.userId == request.auth.uid` or `isAdmin()`.
- `/users/{userId}/favorites/{favId}` is strictly scoped to `request.auth.uid == userId`.
- `/activityLogs` are append-only for admins; updates and deletes are unconditionally denied (`false`).
- Every document ID path variable is guarded by `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars), and every string and array has bounded `.size()` checks.
- Timestamps (`createdAt`, `updatedAt`) are verified against `request.time` on creation and update.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/siteSettings/main` to hijack `companyName` or `brandingLine1`.
2. Non-admin authenticated user creating `/admins/{uid}` to escalate to `super_admin`.
3. Spoofed email user with `email_verified: false` attempting admin write on `/products/{id}`.
4. Authenticated user writing a Shadow Field (`isVerified: true`) into `/orders/{id}`.
5. Authenticated user creating `/orders/{id}` with `userId` belonging to another user.
6. Non-admin authenticated user reading `/orders/{id}` owned by another user (PII leak).
7. Non-admin authenticated user listing `/messages` without `userId == request.auth.uid`.
8. Non-admin authenticated user reading a draft `/pages/{id}` (`status == 'draft'`).
9. Attacker creating `/products/{1500_char_id}` with oversized document ID (ID poisoning).
10. Attacker writing negative `priceLkr: -500` or oversized `title` (`> 180` chars) to `/products/{id}`.
11. Authenticated user updating or deleting an `/activityLogs/{id}` document (log tampering).
12. Authenticated user modifying `/circleConfigs/{id}` owned by another user.
