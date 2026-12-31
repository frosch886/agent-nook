import { expect, test } from 'claude-code/testing'

type Row = { role: 'user' | 'assistant'; text: string; toolUses: { tool: string; tool_use_id: string; input: object }[] }

const restart: Row = { role: 'user', text: '<command-name>/restart</command-name>', toolUses: [] }
const summary: Row = { role: 'user', text: 'This session is being continued from...', toolUses: [] }
const reply: Row = { role: 'assistant', text: 'hi', toolUses: [] }
const goal: Row = { role: 'user', text: '<command-name>/goal</command-name>', toolUses: [] }
const calls = (tool: string): Row => ({ role: 'assistant', text: '', toolUses: [{ tool, tool_use_id: 't', input: {} }] })
const named = calls('mcp__homegrown__rename_session')
const namedCloud = calls('mcp__claude-code-remote__set_session_title')
const namedThread = calls('mcp__hearthbot__rename_thread')

const cases: [string, Row[], boolean, string][] = [
  ['a new session is asked for a title', [], false, 'no chosen title yet'],
  ['a slash command alone does not make a session old', [restart], false, 'no chosen title yet'],
  ['a session that opened with a command and got a reply is still asked for a title', [goal, reply], false, 'no chosen title yet'],
  ['a named session is asked only on a topic change', [named, reply], false, 'clearly different topic'],
  ['a named cloud session is asked only on a topic change', [namedCloud, reply], false, 'clearly different topic'],
  ['a compacted session counts as older', [summary], false, 'clearly different topic'],
  ['a title set by hand is left alone', [reply], true, ''],
]

for (const [name, rows, isHandNamed, expected] of cases) {
  test(name, async ($, on) => {
    let note = ''
    on('session.id', () => ({ value: 'test-session' }))
    on('session.messages', () => ({ value: rows }))
    on('store.get', () => ({ value: isHandNamed || undefined }))
    on('prompt.submit', (_, e) => {
      note = (e.context ?? []).join()
      return { text: e.text }
    })
    await $.prompt.submit({ text: 'hello', wait: false, origin: { kind: 'composer' } })
    if (expected) expect(note).toContain(expected)
    else expect(note).toEqual('')
  })
}

const commandCases: [string, string, Row[], string][] = [
  ['a session that opens with /goal is asked for a title', 'goal', [], 'no chosen title yet'],
  ['a session that opens with a skill command is asked for a title', 'jane-street:socratic-tutor', [], 'no chosen title yet'],
  ['a command in a named session is asked only on a topic change', 'goal', [named, reply], 'clearly different topic'],
  ['the rename skill run by hand gets no note', 'homegrown:rename-session', [], ''],
]

for (const [name, command, rows, expected] of commandCases) {
  test(name, async ($, on) => {
    let note = ''
    on('session.id', () => ({ value: 'test-session' }))
    on('session.messages', () => ({ value: rows }))
    on('store.get', () => ({ value: undefined }))
    on('prompt.submit', (_, e) => {
      note = (e.context ?? []).join()
      return { text: e.text }
    })
    const typed = { text: `/${command} hello`, command: { name: command, args: 'hello' } }
    await $.prompt.submit({ ...typed, wait: false, origin: { kind: 'composer' } } as never)
    if (expected) expect(note).toContain(expected)
    else expect(note).toEqual('')
  })
}

const wake = '<wake reason="mention" current-time="2026-12-29T03:45:09Z">hello</wake>'
const spawn = '<relay from="coordinator" session="s" reason="spawn">hello</relay>'
const relay = '<relay from="coordinator" session="s">hello</relay>'

const threadCases: [string, string, object, Row[], string][] = [
  ['a new thread is renamed as the first step', wake, { kind: 'bridge' }, [], 'as your first step'],
  ['a named thread is asked only on a topic change', wake, { kind: 'bridge' }, [namedThread, reply], 'clearly different topic'],
  ['a new thread is renamed whatever its origin', wake, { kind: 'task-notification' }, [], 'as your first step'],
  ['a wrapped coordinator start is renamed first', `Note\n<coordinator-relay>\n${spawn}`, { kind: 'task-notification' }, [], 'as your first step'],
  ['a thread started by the coordinator is renamed first', spawn, { kind: 'task-notification' }, [], 'as your first step'],
  ['a later coordinator message adds no note', relay, { kind: 'task-notification' }, [reply], ''],
]

for (const [name, text, origin, rows, expected] of threadCases) {
  test(name, async ($, on) => {
    let note = ''
    on('session.id', () => ({ value: 'test-session' }))
    on('session.messages', () => ({ value: rows }))
    on('store.get', () => ({ value: undefined }))
    on('prompt.submit', (_, e) => {
      note = (e.context ?? []).join()
      return { text: e.text }
    })
    await $.prompt.submit({ text, wait: false, origin } as never)
    if (expected) expect(note).toContain(expected)
    else expect(note).toEqual('')
  })
}

for (const [kind, stored] of [['composer', 1], ['plugin', 0]] as const) {
  test(`/rename from ${kind} marks the title as set by hand: ${stored}`, async ($, on) => {
    const keys: string[] = []
    on('session.id', () => ({ value: 'test-session' }))
    on('store.set', (_, e) => {
      keys.push(e.key)
      return { value: undefined }
    })
    on('command.run', () => ({ text: 'ok' }))
    const origin = kind === 'plugin' ? { kind, name: 'homegrown' } : { kind }
    await $.command.run({ command: 'rename', args: 'A title', origin } as never)
    expect(keys.length).toEqual(stored)
  })
}
