# Security Specification - Caderno do Pregador

## 1. Data Invariants
- A sermon must always have an `ownerId` that matches the creator's UID.
- Timestamps `createdAt` and `updatedAt` must be managed by the server.
- The `ownerId` of a sermon is immutable.
- A user can only see and edit their own sermons.

## 2. The Dirty Dozen Payloads (Targeting Rejection)

1. **Identity Spoofing**: Attempt to create a sermon with another user's `ownerId`.
2. **Path Poisoning**: Attempt to use a 2MB string as a document ID.
3. **Ghost Field**: Attempt to inject `isPremium: true` into a sermon document.
4. **Timestamp Fraud**: Attempt to set `createdAt` to a date in the past.
5. **Immutability Breach**: Attempt to update `ownerId` of an existing sermon.
6. **Relational Leak**: Attempt to `list` sermons without filtering by `ownerId`.
7. **PII Scraping**: Attempt to `get` another user's profile.
8. **Size Attack**: Attempt to save a sermon with 10,000 divisions.
9. **Type Confusion**: Attempt to save `title` as a Boolean.
10. **Unauthenticated Write**: Attempt to create a sermon without being logged in.
11. **Update Hijack**: Attempt to update a sermon belonging to another user.
12. **Recursive Cost Attack**: Attempt a complex query that forces deep `get()` calls in a `list` rule (prevented by design).

## 3. Deployment Plan
1. Deploy `firestore.rules`.
2. Verify with `firestore.rules.test.ts` (conceptual validation).
