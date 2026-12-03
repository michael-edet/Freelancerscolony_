# Security Specification — Freelancer's Colony Firestore Rules

## Data Invariants
1. **Strict Ownership & PII Isolation**: Every document in `/users/{userId}`, `/users/{userId}/private/info`, `/users/{userId}/cart/{itemId}`, and `/users/{userId}/chatSessions/{sessionId}` can only be read, queried (`list`), created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`. All PII (`email`, private `location`, private `website`) lives strictly under `/users/{userId}/private/info`.
2. **Immutable Ownership & Timestamps**: `uid`, `authorUid`, `ownerUid`, `senderUid`, `createdByUid`, and `createdAt` cannot change on update; `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
3. **Public Showcase Directory (`/publicProfiles/{userId}`) & Star Reviews (`/reviews/{reviewId}`)**:
   - Visitor-readable profiles expose non-PII portfolio, capacity (`capacityHoursPerWeek`, `capacityNote`), career, and `accountType` (`freelancer`, `client`, `hybrid`) gated by `visibility == 'public'`. Only `isOwner(userId)` can create or update.
   - Reviews (`/publicProfiles/{userId}/reviews/{reviewId}`) require parent `/publicProfiles/{userId}` to exist on create, forbid self-rating (`request.auth.uid != userId`), enforce integer `rating` in `1..5`, and restrict edit/delete strictly to `existing().authorUid == request.auth.uid`.
4. **Dual Client/Freelancer Marketplace (`/marketplaceJobs/{listingId}` & `/proposals/{proposalId}`)**:
   - Listings support `client_job` and `freelancer_capacity` with public read gated by `visibility == 'public'`. Creating requires verified ownership (`ownerUid == request.auth.uid`), `status == 'open'`, and `applicantsCount == 0`. Updates lock terminal `status == 'closed'`, separating owner edits from verified non-owner single-increment `applicantsCount` during proposal creation.
   - Proposals verify parent listing exists via `get()` on create, verify `listingOwnerUid == parent.ownerUid`, restrict `list` via `resource.data` to either applicant or listing owner (no `get()` in `allow list`), allow only the listing owner to accept/decline pending proposals, and allow only the applicant to withdraw.
5. **1-on-1 Direct Messaging (`/directChats/{chatId}` & `/messages/{messageId}`)**:
   - Strictly bounded to `participantUids.size() == 2` with `participantUids[0] != participantUids[1]`.
   - Reads (`get`, `list`) and writes require verified membership in `participantUids`.
   - Messages verify parent `/directChats/{chatId}` membership via `get()` on create and copy bounded `participantUids` onto the message document so `allow list` enforces `request.auth.uid in resource.data.participantUids` directly without `get()`.
6. **Multi-User Group Chats & Granular RBAC (`/groupChats/{groupId}`, `/members/{memberUid}`, `/messages/{messageId}`)**:
   - Every group role check reads the trusted subcollection document `/groupChats/{groupId}/members/{request.auth.uid}.data.groupRole`.
   - Creator initializes the group and can claim initial `admin` role ONLY when `group.createdByUid == request.auth.uid`. Users joining a `public` group can ONLY self-register with `groupRole == 'member'`; no user can self-elevate to `admin`, `editor`, `moderator`, or `contributor`.
   - `admin`: full membership role assignment (`admin`, `editor`, `moderator`, `contributor`, `member`), member removal, group settings/pinned notices, message moderation.
   - `editor`: update group `topic` & `pinnedNotice`, pin/unpin messages (`isPinned`).
   - `moderator`: delete offending messages and remove `member`/`contributor` participants (cannot demote or remove `admin`/`editor`).
   - `contributor` / `member`: send messages while active member, edit/delete only their own messages, leave the group voluntarily.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/users/userA`, `/publicProfiles/userA/reviews/r1`, `/marketplaceJobs/job1`, `/directChats/dm_a_b`, or `/groupChats/g1`.
2. Self-rating fraud: `userA` attempting to create `/publicProfiles/userA/reviews/r1` to boost their own star score.
3. Out-of-bounds star rating (`rating: 6` or `rating: 0` or `rating: 4.5`) on `/publicProfiles/userA/reviews/r1`.
4. Accepting own job proposal: applicant attempting to update `/marketplaceJobs/job1/proposals/p1` `status` to `'accepted'`.
5. Terminal state mutation: trying to modify fields on a `/marketplaceJobs/job1` once `status == 'closed'`.
6. Non-participant eavesdropping or writing into `/directChats/dm_a_b` or `/directChats/dm_a_b/messages/m1` as `userC`.
7. Direct chat array bloat or self-DM: sending `participantUids: ['u1']`, `['u1', 'u1']`, or `['u1', 'u2', 'u3']` to `/directChats/bad`.
8. Self-assigned group privilege escalation: `userB` joining `/groupChats/g1/members/userB` with `"groupRole": "admin"` or updating own doc from `"member"` to `"editor"`.
9. Non-admin role tamper: a `moderator` or `editor` attempting to demote an `admin` or change another member's `groupRole`.
10. Moderator/Editor escalation on group settings: `contributor` attempting to overwrite `pinnedNotice`, `name`, or pin a message (`isPinned: true`).
11. Unverified email account (`email_verified == false`) attempting any review, job post, direct message, or group write.
12. Ghost/shadow field injection or client timestamp forgery (`createdAt` != `request.time`) on reviews, jobs, direct messages, or group chats.
