# Rime Atrium architecture

Three dependency-free modules render directly into separate shadow roots. The umbrella registers them together; standalone routes load only the module they illustrate. Demo values do not connect to greenhouse hardware.

~~~mermaid
flowchart LR
  P[Dial drag or native time field] --> I[Quarter-hour interval draft]
  I -->|valid commit| S[Store start/end and derive overnight duration]
  I -->|cancel| S0[Restore the previous schedule]
  R[Vent request] --> E[Combine requested position and simulated frost interlock]
  G[Quota or recorded light hours] --> Q[Derive remaining light-hour budget]
  S --> O[Readable value and composed event]
  E --> O
  Q --> O
  O --> A[Update layered visuals or snap in reduced motion]
~~~

The three instruments never write one another's values. Application code can combine their event output while applying its own rules, validation and persistence. Light Window interaction timing is decorative after the value commits. The exact static build carries a revision marker for the deployment checks.
