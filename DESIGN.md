# vofam design notes

These design notes explain why vofam keeps its uuid trace report sorted, small and free of runtime dependencies.

Goal: uuid trace for UUIDs and IDs. Non-goals: anything beyond that.

- Results sorted before printing.
- Works offline; nothing to install.
- Uppercase and lowercase hex forms denote the same UUID, so this case is handled explicitly.
