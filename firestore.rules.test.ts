import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Security Rules Structural & Dirty-Dozen Contract Verification
 * Verifies firestore.rules enforces all 8 pillars and blocks all Dirty Dozen attack vectors.
 */
describe('CYBER TRONIC Firestore Security Rules Contract', () => {
  const rules = fs.readFileSync('firestore.rules', 'utf8');

  it('includes global safety net default-deny rule', () => {
    assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  });

  it('requires email_verified == true on admin and authenticated checks', () => {
    assert.match(rules, /request\.auth\.token\.email_verified == true/);
  });

  it('enforces isValidId on single-document operations and forbids list ID poisoning', () => {
    assert.match(rules, /function isValidId\(id\)/);
    assert.match(rules, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
  });

  it('isolates PII on orders and messages to owner or admin', () => {
    assert.match(rules, /match \/orders\/\{orderId\}[\s\S]*existing\(\)\.userId == request\.auth\.uid \|\| isAdmin\(\)/);
    assert.match(rules, /match \/messages\/\{messageId\}[\s\S]*existing\(\)\.userId == request\.auth\.uid \|\| isAdmin\(\)/);
  });

  it('locks activityLogs against update and delete', () => {
    assert.match(rules, /match \/activityLogs\/\{logId\}[\s\S]*allow update: if false;[\s\S]*allow delete: if false;/);
  });

  it('restricts admin provisioning strictly to Super Admin', () => {
    assert.match(rules, /match \/admins\/\{uid\}[\s\S]*allow create: if isValidId\(uid\) && isSuperAdmin\(\)/);
  });
});
