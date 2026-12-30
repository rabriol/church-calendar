# Visual baselines

Capture the current Agenda and approved Reading views at 390x844 and 1440x900 using a deterministic date and sample reading progress. Commit approved snapshots only after review. The `browser-preview` CI job runs Playwright smoke tests and captures desktop/mobile screenshots as artifacts. Promote reviewed screenshots to this directory before enabling pixel-diff regression assertions. The browser job has not been run in the restricted local environment.
