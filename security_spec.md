# Security Specification — Freelancer's Colony Firestore Rules

## Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}`, `/users/{userId}/private/info`, `/users/{userId}/cart/{itemId}`, and `/users/{userId}/chatSessions/{sessionId}` can only be read, queried (`list`), created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email, location, and website live under `/users/{userId}/private/info` rather than public profiles, and no `list` operation is exposed on `/users` or `/users/{userId}/private`.
3. **Immutable Ownership & Timestamps**: `uid` and `createdAt` cannot change on update, `createdAt == request.time` on create, and `updatedAt == request.time` on both create and update.
4. **Strict Field & Bounds Checking**: Unknown/ghost fields are blocked via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update; `role` is restricted to `'member'` on self-create and immutable thereafter; `skills` is capped at 10 strings; `messages` in a chat session is capped at 60 items; `qty` in cart is bounded `1..99`.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/users/userA`.
2. Cross-user read or write by `userB` on `/users/userA`.
3. Unverified email account (`email_verified == false`) attempting to write `/users/userA`.
4. Privilege escalation: creating `/users/userA` with `"role": "admin"` or `"isAdmin": true`.
5. Shadow/ghost field injection on `/users/userA` update (`{ displayName: "A", verifiedBadge: true }`).
6. Spoofing `uid` in `/users/userA/cart/item1` (`uid: "userB"`).
7. Oversized path variable ID (>128 chars or invalid characters like `../bad`) on cart or chat session.
8. Client timestamp forgery (`createdAt` set to past date instead of `request.time`).
9. Mutating `createdAt` or `uid` on `/users/userA` update.
10. Excessive `qty` in cart (`qty: 9999` or `qty: 0` or `qty: 1.5`).
11. Unbounded `messages` array (`messages.size() > 60`) or invalid `role` (`"superadmin"`) in `/users/userA/chatSessions/s1`.
12. Querying `list` on `/users` or `/users/userB/cart` across accounts.
