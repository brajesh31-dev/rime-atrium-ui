# Rime Atrium UI

**Three genuinely operable controls under frosted greenhouse glazing.** Set a grow-light interval on a circular clock, exercise a frost-interlocked vent, or account for light hours in a small interactive budget. All SVG/CSS artwork is original and runtime packages have no dependencies.

| Control | Element | Use |
| --- | --- | --- |
| [Light Window](light-window/README.md) | `<rime-light-window>` | Configure a quarter-hour lighting interval with two draggable clock handles or native time fields. |
| [Frost Vent](frost-vent/README.md) | `<rime-frost-vent>` | Choose a vent position with an independent simulated frost interlock. |
| [Dose Budget](dose-budget/README.md) | `<rime-dose-budget>` | Track a daily example light-hour quota with separately adjustable goal and logged totals. |

![Actual Chromium captures showing the clock traveling before the greenhouse light and frost settle](docs/visuals/clock-study.png)

Serve the repo with `python3 -m http.server 8000 --bind 127.0.0.1` and open the root or `/light-window/`. Drag either clock handle on its ring, or use the two native time fields. The window snaps to a quarter-hour. A canceled drag or an off-ring drop does not edit the schedule.

~~~html
<script type="module" src="./light-window/light-window.js"></script>
<rime-light-window start="21:45" end="06:00"></rime-light-window>
~~~

The example above is an overnight schedule lasting 8 h 15 min. For details about equal endpoints, range semantics, interlock, and effective state events, read [interaction and accessibility](docs/INTERACTION.md). Browser components should register client-side. They do not automatically submit values in Forms.

[Local verification](docs/VERIFICATION.md)

These are illustrative controls, not exposure advice, live data, or actual equipment control. No hosted GitHub release, Pages deployment or registry publication is claimed. Use `npm pack ./light-window --ignore-scripts` for an independent local tarball. The optional `@brajesh31-dev/rime-atrium-ui` umbrella registers all three.

Original artwork and code © 2026 Brajesh Kumar, [MIT](LICENSE).
