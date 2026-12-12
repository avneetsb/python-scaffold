# Research: maintenance banners (planned outage notice, start and end time stated, role alert only when it matters)

Bead: scaffold-rx1.4.8.8 (catalog component Maintenance Banners). Retrieved 2026-12-12: one browser search (five
results, snippets only); no full page read. Within the K3 budget.

## Sources and quotes

Search snippets (2026-12-12, not read in full):

- Statusentry scheduled maintenance, https://statusentry.com/blog/how-to-announce-scheduled-maintenance: "A good
  scheduled maintenance announcement tells people four things: what is changing, when, what they will notice, and where
  to get updates."
- Serif AI scheduled maintenance template, https://www.serif.ai/templates/scheduled-maintenance-notice: "gives the exact
  start and end time in the customer's timezone plus UTC, says what will and won't work."
- Mark Hendriksen maintenance messages, https://www.markhendriksen.com/maintenance-messages-with-examples/: a template
  giving the date and start and end times, with the expected limited service.
- ServiceNow planned outage forum thread,
  https://www.servicenow.com/community/developer-forum/send-planned-outage-notifications-at-the-start-and-end-of-the/m-p/3003691:
  notifications at both the start and the end of a planned outage (product forum, not a standard).

## Findings and decision

1. A maintenance banner states what is changing, when (start and end, with timezone), and what users will notice
   (Statusentry, Serif).
2. The window is shown only inside its announced period; before and after it, the banner is hidden (catalog rule; the
   ServiceNow thread notes start and end notices).
3. The banner is an alert only while the outage is in progress; before the window it is a status (catalog choice; not
   quoted from a fetched page).

## Conflict and choice

- A banner that only shows the current state (preset) versus one that also states the end time (Statusentry, Serif): the
  end time is the user-facing fact. Choice: show the end time from the caller's data in the open item; the preset
  currently omits it.

## Comparable systems surveyed

- Statusentry, Serif AI, Mark Hendriksen, ServiceNow community (snippets only).

## Gaps (named, not closed)

- No full page read; the alert-versus-status rule is a catalog choice, not a quoted source.
- The preset does not show the end time or the timezone; this is an open change.
- Container-query responsiveness (R6) deferred for family 4.8 (named gap, agreed with the operator).
