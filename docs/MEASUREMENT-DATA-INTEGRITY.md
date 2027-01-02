# Measurement data integrity guide

This guide describes the measurement rules enforced by the Prisma schema. Use synthetic readings in demos and tests; do not publish operational customer records, credentials or precise infrastructure details.

## Daytime and nighttime are separate records

PowerGrind stores daytime readings in `MeasurementSiang` and nighttime readings in `MeasurementMalam`. Keep each reading in its matching table. A daytime record and a nighttime record can use the same substation, month and row name without overwriting one another.

Each table has a uniqueness constraint on:

```text
(substationId, month, row_name)
```

Before importing a measurement, normalize these three key fields and check whether a record already exists. An import should update the intended record or report a conflict; it should not silently create duplicate logical readings.

## Measurement rows

The schema stores the following numeric values for each row:

- Phase-to-neutral readings: `r`, `s`, `t`, `n`
- Phase-pair readings: `rn`, `sn`, `tn`
- Additional readings: `pp`, `pn`
- Optional calculated values: `rata2`, `kva`, `persen`, `unbalanced`

The Prisma schema defaults the primary readings to zero. Treat zero as a stored value, not automatically as proof that a field was measured. Import and UI validation should distinguish a genuinely measured zero from a missing or unentered value where the workflow allows it.

## Lifecycle status

Both measurement tables use the `MeasurementStatus` enum:

- `ACTIVE`: the current record used by normal views.
- `SUPERSEDED`: a previous record retained as superseded.
- `DELETED`: a record marked deleted.

When replacing a reading, preserve the intended history and ensure normal dashboard queries select only the appropriate active records. Do not physically delete history merely to resolve a duplicate without checking the audit trail and application behavior.

## Audit trail

Daytime and nighttime edits have separate audit-log tables. The audit schema records the measurement ID, old value, new value, actor, reason and timestamp.

For an auditable correction:

1. Identify the exact substation, month, measurement table and row name.
2. Record the old and new values.
3. Record the responsible user when available.
4. Include a concise reason for the correction.
5. Verify that the updated reading and its audit entry can both be retrieved.

Audit rows are related to their measurement with cascade deletion. Avoid deleting a measurement when its audit history must be retained.

## Safe import and review checklist

- [ ] Confirm the substation exists and is the intended target.
- [ ] Normalize the month and row name consistently.
- [ ] Route daytime and nighttime data to the correct table.
- [ ] Validate numeric values and reject non-finite input.
- [ ] Check the unique key before creating a row.
- [ ] Preserve lifecycle status and audit history during corrections.
- [ ] Re-open the saved record and verify the values shown in the UI.
- [ ] Use fictional substations and synthetic values in public screenshots and test fixtures.
