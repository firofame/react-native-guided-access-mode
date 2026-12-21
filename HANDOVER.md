# Handover

Published RN library exposing iOS Guided Access / Android App Pinning status.

## Decisions (why)

- Rebuilt with react-native-builder-bob and Turbo Modules.
- npm releases use trusted publishing and are staged for approval, so no npm token is stored.
- CI rebuilds native examples only when library code changes, and skips CocoaPods on cached iOS builds, to save minutes.

## Rejected options

- None recorded yet. Add them here as they come up.
