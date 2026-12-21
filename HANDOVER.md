# Handover

What the code can't tell you: options we rejected, and why. The code already shows what we chose.

## Rejected options

- An npm token for publishing: trusted publishing is used, with releases staged for approval.
- Rebuilding the native examples on every CI run: they're rebuilt only when library code changes, and CocoaPods is skipped on cached iOS builds.
