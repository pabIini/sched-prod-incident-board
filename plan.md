# sched-prod incident board — plan

The on-call board for sched-prod. One page, one live list: tonight's incidents, newest first, so on-call sees what just broke and can open the right incident before acknowledging it.

## Flows

| flow | who | what happens |
|---|---|---|
| `open-board` | on-call | opens the board; sees tonight's incidents |
| `ack-incident` | on-call | opens an incident from the board, reviews its details, then acknowledges it — “I've got this one” |
| `watch-board` | on-call | keeps the board open; it stays current without a reload |

## Requirements

- **R1** New incidents appear live at the top of the list, newest first.
- **R2** Selecting an incident row opens its incident panel, which names the incident and shows its details.
- **R3** The panel has an **Ack** button. Ack sends `api.ack(id)` for that incident and marks it acked in the panel and list.
- **R4** Show a loader until incidents load.
- **R5** The board refreshes itself every 2 seconds while open.
- **R6** Times show in the viewer's local time; day before month for EU locales (dd/mm).
- **R7** The page names its build: `<meta name="build" content="<git sha>">` in the head and the same sha in the footer.

## Product decision

New incidents stay live at the top. Ack leaves the row: selecting a row opens its incident panel, and Ack lives in that panel. The incident ID remains the selected identity across live refreshes so an arriving incident cannot redirect an acknowledgement to a different row.

## Hooks (pinned — tests and the replay rely on them)

| `data-testid` | element |
|---|---|
| `board` | the board's main area |
| `loader` | the loader (gone once incidents load) |
| `empty` | what shows when there are no incidents |
| `incident-list` | the list |
| `incident-row` | one incident row, with `data-id="<incident id>"` |
| `incident-panel` | the open incident panel; it names the selected incident ID |
| `panel-ack` | the Ack button in the incident panel |
| `acked` | the acked mark in a row |
| `build-sha` | the sha in the footer |

## Done

Every issue in `issues/` delivered, deployed to a public https address, and shown working.
