---
name: rename-session
description: Rename the current chat, conversation, thread, or agent session with a concise, searchable title. Use only when the user explicitly asks to name or rename the current session, or when a note from the homegrown mod asks for it, at the start of a session or when its topic changes.
---

# Rename Session

Name the session for future recognition and retrieval.

## Choose the title

Use this structure when practical:

`Specific topic: Outcome or task`

- Prefer four to eight words.
- Put the most distinctive project, person, product, file, feature, or error first.
- Do not repeat the project name as the topic when the harness already groups or labels the session by its project folder. Choose a narrower topic within the project instead, such as `Marketplace` or `Rename Skill` for a session in the `agent-nook` folder, or drop the topic and colon when the task alone is clear. Keep the project name only for sessions with no project folder.
- Keep the topic before the colon consistent across related sessions. When the harness can list other session titles, check them first and reuse an existing topic verbatim when this session belongs to it, such as `Marketplace` rather than a new `Plugin Marketplace`. Coin a new topic only when none fits.
- After the colon, capitalize the first word and use lowercase for the remaining words except proper nouns and established acronyms.
- Reflect the session's actual outcome, especially when it changed direction after the opening request.
- Preserve useful retrieval terms such as project names, filenames, feature names, and error codes.
- Omit filler such as `help`, `question`, `discussion`, `request`, and `session` unless it is part of the specific subject.
- Include a date only when it distinguishes recurring work.
- Do not include secrets or unnecessarily sensitive information.

Examples:

- `Agent Skills: Portable session renaming`
- `Agent Research: Compare storage and Hermes`
- `VPN Services: Choose best overall`

## Apply the title

Use the safest native mechanism available in the current harness:

1. In a Claude project thread, use the thread's own rename tool, `mcp__hearthbot__rename_thread`. A thread's title is separate from the title of the session that runs it, so a session rename tool or `/rename` leaves the thread's title unchanged. If the tool is deferred, load it first.
2. In a cloud session, use `mcp__claude-code-remote__set_session_title` on the current session. The Claude app shows a title kept on the server, which `mcp__homegrown__rename_session` and `/rename` leave unchanged. If the tool is deferred, load it first.
3. Otherwise, if the harness exposes a callable tool for renaming the current session, use it. In a local session, that is `mcp__homegrown__rename_session`.
4. If renaming is available only through a user-entered command, provide the exact command for the user to run.
5. If no rename mechanism is available, provide the proposed title and concise manual instructions.

When the user runs this skill, call the rename tool in that turn. An earlier rename, or a `Session renamed to` message, does not count.

Never edit internal session databases, metadata files, or application state directly. Do not claim the rename succeeded unless the harness confirms it.

Report `Renamed to: <title>` after confirmed success. Otherwise report `Suggested title: <title>` and the required user action.
