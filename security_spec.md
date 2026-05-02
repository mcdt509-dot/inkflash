# Security Specification for InkFlash

## 1. Data Invariants
- A `Design` must have a valid `authorId` matching the request user.
- `likesCount` must be non-negative and managed atomicity (simulated in client for now, but rules will prevent arbitrary updates).
- Users can only edit their own profile and designs.
- `Like` documents must have an ID in the format `${userId}_${designId}` to enforce uniqueness.

## 2. The "Dirty Dozen" Payloads (Deny List)
1. **Unauthenticated Write**: Create design without `request.auth`.
2. **Identity Spoofing**: Create design where `authorId` != `auth.uid`.
3. **Ghost Field Injection**: Add `isVerified: true` to a Design document.
4. **Likes Manipulation**: Update `likesCount` by +100 in one request.
5. **PII Leak**: Read another user's private data (if we had any, currently User profiles are public but we'll restrict sensitive fields).
6. **Orphaned Like**: Create a Like for a non-existent `designId`.
7. **Cross-User Delete**: User A deleting User B's design.
8. **ID Poisoning**: Document ID with 2KB junk string.
9. **Timestamp Spoofing**: Setting `createdAt` to a future date instead of `request.time`.
10. **Immutable Field Change**: Changing `authorId` on an existing Design.
11. **Type Poisoning**: Sending `likesCount: "many"` instead of a number.
12. **Blanket Read**: Querying all designs without any security gate (rules will enforce `true` for public feed but restrict writes).

## 3. Test Runner Strategy
I will implement `firestore.rules.test.ts` to verify these constraints.
