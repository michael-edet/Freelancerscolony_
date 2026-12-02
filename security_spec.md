# Security Specification — Freelancer's Colony Firestore Rules

## Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}`, `/users/{userId}/private/info`, `/users/{userId}/cart/{itemId}`, and `/users/{userId}/chatSessions/{sessionId}` can only be read, queried (`list`), created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email, location, and website live under `/users/{userId}/private/info` rather than public profiles, and no `list` operation is exposed on `/users` or `/users/{userId}/private`.
3. **Immutable Ownership & Timestamps**: `uid` / `authorUid` and `createdAt` cannot change on update, `createdAt == request.time` on create, and `updatedAt == request.time` on both create and update.
4. **Strict Field & Bounds Checking**: Unknown/ghost fields are blocked via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update; `role` is restricted to `'member'` on self-create and immutable thereafter; `skills` is capped at 10 strings; `messages` in a chat session is capped at 60 items; `qty` in cart is bounded `1..99`; community posts enforce strict attachment caps (`<= 8` metadata items), tag caps (`<= 8`), and `visibility == 'public'`.
5. **Community Relational & Engagement Integrity**: Community comments under `/communityPosts/{postId}/comments/{commentId}` verify the parent post exists on create and enforce `authorUid == request.auth.uid` on create/delete; post updates split cleanly between author content edits and verified-member reaction/share/comment counter updates.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/users/userA` or `/communityPosts/post1`.
2. Cross-user read or write by `userB` on `/users/userA`.
3. Unverified email account (`email_verified == false`) attempting to write `/users/userA` or `/communityPosts/post1`.
4. Privilege escalation: creating `/users/userA` with `"role": "admin"` or `"isAdmin": true`.
5. Shadow/ghost field injection on `/users/userA` or `/communityPosts/post1` update (`{ displayName: "A", verifiedBadge: true }`).
6. Spoofing `uid` in `/users/userA/cart/item1` (`uid: "userB"`) or `authorUid` in `/communityPosts/post1`.
7. Oversized path variable ID (>128 chars or invalid characters like `../bad`) on cart, chat session, or community post/comment.
8. Client timestamp forgery (`createdAt` set to past date instead of `request.time`).
9. Mutating `createdAt` or `authorUid` on `/communityPosts/post1` update.
10. Excessive `qty` in cart (`qty: 9999` or `qty: 0` or `qty: 1.5`) or non-author attempting to edit `title`/`body` of another user's community post.
11. Unbounded `messages` array (`messages.size() > 60`), invalid `role` (`"superadmin"`), or oversized `attachments` (`size() > 8`).
12. Querying `list` on `/users`, `/users/userB/cart`, or orphaned comment creation on a non-existent parent `postId`.
