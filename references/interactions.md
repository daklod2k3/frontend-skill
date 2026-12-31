# Interactions and recovery

Start with a short state map. Include a state only if the product can enter it. For each transition specify what starts it, what remains visible, when the user can act again, what confirms completion and how failures recover.

| Situation | Design decision | Verification |
|---|---|---|
| First use or no results | Distinguish no records, no matching results, missing permission and service failure. Offer the relevant next action. | Clear one filter, retry a failure and return to the same context. |
| Saving | Preserve geometry and focus. Show progress. Guard duplicate submissions. | Delay the response, activate twice and count requests and durable effects separately. |
| Failure | Keep input available. Use plain recovery copy. Distinguish rejection from unknown outcome. | Reject, retry and reload. For an ambiguous write, inspect server state before retry. |
| Success | Match feedback to stakes. Confirm the object and result from authoritative data. | Reload or revisit the destination when persistence is claimed. |
| Selection | Expose selected, partial, disabled and busy states. Make bulk scope explicit across pages. | Check a mixed list, select all, cancel and verify retained selections. |
| Interruption | Define the fate of unsaved edits, offline requests and conflicts. | Navigate away, reconnect or delay a stale response. Never assume queuing or merging exists. |

## Forms and high-stakes actions

Keep labels visible, associate helper and error text, choose meaningful input types, autocomplete and input modes. Preserve leading zeros for codes. Allow paste and password tools. Consider a single code field styled as segments when it simplifies correction. Use the project's validation contract. For a new form, blur after an attempted field and prompt correction after an error are reasonable defaults. On submit expose invalid fields, give focus a useful destination and keep the correction path available.

Use the right control for commitment. Instant toggles should persist or visibly recover. Explicit-save forms should communicate unsaved changes. If a control is genuinely unavailable, explain the condition nearby. Avoid a permanently unreachable submit with no explanation. A locked pending action is different from invalid data.

Never invent a soft delete, undo period, silent retry, queued write or server guarantee. Offer Undo only if reversal actually works. For irreversible or consequential changes name the object and effect and follow the required review step. A disabled button is insufficient proof of server-side idempotency. Financial and permission successes require authoritative confirmation. Distinguish simulated preview states from real writes.

## Navigation, dialogs and search

Preserve scroll and filters on return. Keep modal focus contained, support Escape when applicable and restore focus to the trigger or a logical successor. Ensure keyboard focus remains visible above sticky footers. Use a sheet when surrounding context matters and a modal decision when the user must resolve a consequential choice. Provide a visible dismissal route. Avoid nested modal stacks.

Keep search results tied to the current query. Test rapid input, slow older responses, no matches and clear. Treat debounce as tuning. Expose selected filters, a clear path and reliable counts. On touch never rely on hover, dragging or swipe alone. Preserve a straightforward equivalent.

## Live surfaces

Keep message ordering and scroll position stable when a reader is above the newest item. Identify pending and failed sends only if supported. For uploads show honest progress, rejection, retry and completion. For notifications choose persistent inline or banner feedback when action is required. Make brief status changes available without stealing focus. A transient toast should not be the only place to recover from a serious failure.
