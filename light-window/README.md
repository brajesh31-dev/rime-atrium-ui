# Light Window

Configure a quarter-hour lighting interval with two draggable clock handles or native time fields.

Optional HH:MM initial attributes `start` and `end`. Numeric value object uses minutes of a day (0–1439). User changes emit {start,end,duration,overnight}. 15-minute snap, nonzero duration, and end after midnight if earlier than the start.

Listen for composed, bubbling `rime-change` on the element or an ancestor. Programmatic setters are silent. Serve the demo over HTTP. The package is `@brajesh31-dev/rime-atrium-ui-light-window` once published.
