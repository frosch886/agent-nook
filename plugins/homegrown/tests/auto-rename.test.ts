import { expect, test } from 'claude-code/testing'

type Row = { role: 'user' | 'assistant'; text: string; toolUses: [] }

const restart: Row = { role: 'user', text: '<command-name>/restart</command-name>', toolUses: [] }
const summary: Row = { role: 'user', text: 'This session is being continued from...', toolUses: [] }
const reply: Row = { role: 'assistant', text: 'hi', toolUses: [] }

const cases: [string, Row[], boolean, string][] = [
  ['a new session is asked for a title', [], false, 'no chosen title yet'],
  ['a slash command alone does not make a session old', [restart], false, 'no chosen title yet'],
  ['an older session is asked only on a topic change', [reply], false, 'clearly different topic'],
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

const wake = '<wake reason="mention" current-time="2026-12-29T03:45:09Z">hello</wake>'
const spawn = '<relay from="coordinator" session="s" reason="spawn">hello</relay>'
const relay = '<relay from="coordinator" session="s">hello</relay>'

const threadCases: [string, string, object, Row[], string][] = [
  ['a new thread is renamed as the first step', wake, { kind: 'bridge' }, [], 'as your first step'],
  ['an older thread is asked only on a topic change', wake, { kind: 'bridge' }, [reply], 'clearly different topic'],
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
