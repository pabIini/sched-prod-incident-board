---
id: SCHED-4511
title: Live list with incident panel and Ack
status: ready
plan: R1, R2
---

On-call needs to see new incidents the moment they come in and confirm the right incident before taking it.

- New incidents appear at the top of the list as they arrive, newest first (R1).
- Selecting a row opens an incident panel that names the incident (`data-testid="incident-panel"`) (R2).
- The panel's **Ack** button (`data-testid="panel-ack"`) calls `api.ack(id)` for the selected incident and marks it acked (`data-testid="acked"`) (R3).

Acceptance: a new incident shows at the top without a reload; selecting a row opens its details; Ack in the panel acknowledges that incident even if a newer incident arrives while the panel is open.
