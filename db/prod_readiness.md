- *Concurrency*: add an `updated_at` version check in the `WHERE` clause so two analysts can't silently overwrite each other's change on the same alert.
- *Audit trail*: every status change should be appended to a separate `alert_status_history` table (alert_id, old_status, new_status, changed_by, changed_at) rather than just overwriting — security/compliance review depends on knowing who touched what, when.
- *Access control*: enforce at the application layer that only the assignee or a lead can change status — SQL alone can't express this.
- *Indexing*: index `status`, `severity`, `source`, `assignee` since those are exactly what the UI filters/sorts on.
- *Injection safety*: always parameterized, never string-concatenated.

