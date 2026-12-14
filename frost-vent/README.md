# Frost Vent

Choose a vent position with an independent simulated frost interlock.

Value {position,frost}. Position = sealed, balance, or purge. When frost is true the attempt to purge becomes balance. The initial position can be supplied with `value` and a false guard with `guard-off`.

Listen for composed, bubbling `rime-change` on the element or an ancestor. Programmatic setters are silent. Serve the demo over HTTP. The package is `@brajesh31-dev/rime-atrium-ui-frost-vent` once published.
