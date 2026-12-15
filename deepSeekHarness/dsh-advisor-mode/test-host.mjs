import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, Config } from './index.js'

const runtimeRequire = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
const { adoptSessionEvent, SESSION_FORMAT_VERSION } = runtimeRequire('@deepseek-ai/dsh-session')
const { validateSessionLog } = runtimeRequire('@deepseek-ai/dsh-session-store')
const { JsonlSessionPersistence } = runtimeRequire('@deepseek-ai/dsh-session-persistence-jsonl')
const { Context } = runtimeRequire('@deepseek-ai/cordis')

async function disposeContext(ctx) {
  if (typeof ctx.dispose === 'function') await ctx.dispose()
  else if (typeof ctx.fiber?.dispose === 'function') await ctx.fiber.dispose()
}

function assertValidUserMessage(message) {
  assert.equal(typeof message.id, 'string')
  assert.ok(message.id.length > 0)
  assert.equal(message.role, 'user')
  assert.ok(Array.isArray(message.content))
  assert.ok(message.source && typeof message.source.kind === 'string')
  adoptSessionEvent({
    type: 'user/message',
    seq: 0,
    time: 0,
    data: message,
    surfaceOp: 'append',
  })
}

assert.equal(Config.dict.enabled.meta.volatile, true)
assert.equal(Config.dict.mode.meta.volatile, true)
assert.equal(Config({}).provider.get(), 'minimax-cn')

let registeredTool
let promptSection
let advisorReply = 'NO_CONCERNS'
let advisorError = null
let advisorReasoning = false
let advisorFinishKind = 'stop'
let expectedModel = 'MiniMax-M3.1-Flash'
const listeners = new Map()
const cleanup = []
const ctx = {
  tools: {
    register(tool) {
      registeredTool = tool
      return () => {}
    },
  },
  systemPrompt: {
    section(section) {
      promptSection = section
      return () => {}
    },
  },
  on(name, listener) {
    listeners.set(name, listener)
    return () => {}
  },
  effect(callback) {
    const dispose = callback()
    if (typeof dispose === 'function') cleanup.push(dispose)
    return dispose
  },
  logger: { warn() {} },
  llm: {
    async *stream(options) {
      if (advisorError) throw advisorError
      assert.equal(options.provider, 'minimax-cn')
      assert.equal(options.model, expectedModel)
      assert.equal(options.tools, undefined)
      assert.match(options.system, /read-only software advisor/)
      assert.match(options.messages[0].content[0].text, /ORIGINAL USER REQUEST/)
      if (advisorReasoning) yield { type: 'reasoning-delta', index: 0, text: 'thinking' }
      yield { type: 'text-delta', index: 0, text: advisorReply }
      yield { type: 'finish', reason: { kind: advisorFinishKind } }
    },
  },
}

const appended = []
const session = {
  id: 'test-session',
  header: { origin: 'web' },
  append(type, data, options) {
    appended.push({ type, data, options })
  },
  deriveMessages() {
    return [
      { role: 'system', content: [{ type: 'text', text: 'system' }], source: { kind: 'system-prompt' } },
      { role: 'user', content: [{ type: 'text', text: 'Build the plugin.' }], source: { kind: 'user' } },
      { role: 'assistant', content: [{ type: 'text', text: 'Working.' }], source: { kind: 'model' } },
    ]
  },
}
let steered
const injected = []
const agent = {
  session,
  steer(message) { steered = message },
  inject(message) { injected.push(message) },
}

const rawConfig = {
  enabled: true,
  mode: 'both',
  provider: 'minimax-cn',
  model: 'MiniMax-M3.1-Flash',
  reasoningEffort: '',
  reviewEverySteps: 10,
  reviewBeforeFinal: true,
  maxTokens: 1200,
  timeoutMs: 60000,
  maxHistoryChars: 80000,
}
await apply(ctx, rawConfig)

assert.ok(registeredTool)
assert.equal(registeredTool.name, 'advisor')
assert.match(promptSection.text({ agent }), /Call advisor\(\)/)
const deferred = []
const result = await registeredTool.execute({}, {
  agent,
  signal: new AbortController().signal,
  deferContext(message) { deferred.push(message) },
})
assert.deepEqual(result, { advice: 'NO_CONCERNS', concerns: false, model: 'minimax-cn/MiniMax-M3.1-Flash' })
assert.match(deferred[0].content[0].text, /顾问审阅.*按需咨询.*无异常/)
expectedModel = 'MiniMax-M3.1-Flash-updated'
rawConfig.model = { get: () => expectedModel }
const updated = await registeredTool.execute({}, {
  agent,
  signal: new AbortController().signal,
  deferContext(message) { deferred.push(message) },
})
assert.equal(updated.model, 'minimax-cn/MiniMax-M3.1-Flash-updated')
assert.ok(listeners.has('agent/pre-step'))
assert.ok(listeners.has('agent/turn-stopping'))

advisorReply = 'Check the missing boundary test before delivery.'
const decision = await listeners.get('agent/pre-step')(
  { agent, turn: 1, step: 10, signal: new AbortController().signal },
  async () => ({ kind: 'enter', messages: [] }),
)
assert.equal(decision.kind, 'enter')
assert.equal(decision.messages.length, 1)
assert.match(decision.messages[0].content[0].text, /顾问审阅.*定期审阅.*有建议/)

await listeners.get('agent/turn-stopping')({ agent, turn: 1, signal: new AbortController().signal })
assert.ok(steered)
assert.match(steered.content[0].text, /顾问审阅.*交付前审阅.*有建议/)
assertValidUserMessage(steered)
const firstSteeredId = steered.id

const tempRoot = await fs.mkdtemp(join(tmpdir(), 'advisor-mode-cold-reload-'))
try {
  const header = {
    version: SESSION_FORMAT_VERSION,
    id: 'advisor-mode-cold-reload-session',
    createdAt: Date.now(),
    isSeeded: false,
    delegationDepth: 0,
  }
  const event = {
    type: 'user/message',
    seq: 0,
    time: Date.now(),
    data: steered,
    surfaceOp: 'append',
  }
  const writeContext = new Context()
  const writer = new JsonlSessionPersistence(writeContext, { root: tempRoot, compression: 'zstd' })
  const writeHandle = await writer.create(header)
  await writeHandle.append([event])
  await writeHandle.close()
  await disposeContext(writeContext)

  const readContext = new Context()
  const reader = new JsonlSessionPersistence(readContext, { root: tempRoot, compression: 'zstd' })
  const readHandle = await reader.open(header.id, 'read')
  const coldRead = await readHandle.read()
  await readHandle.close()
  await disposeContext(readContext)
  validateSessionLog(header, coldRead.events, 0)
  assert.deepEqual(coldRead.events[0].data, steered)
} finally {
  await fs.rm(tempRoot, { recursive: true, force: true })
}

advisorReply = 'Check the second delivery issue before finishing.'
await listeners.get('agent/turn-stopping')({ agent, turn: 4, signal: new AbortController().signal })
assertValidUserMessage(steered)
assert.notEqual(steered.id, firstSteeredId)
assert.match(steered.content[0].text, /second delivery issue/)

advisorError = new Error('missing credential')
const failedDecision = await listeners.get('agent/pre-step')(
  { agent, turn: 1, step: 20, signal: new AbortController().signal },
  async () => ({ kind: 'enter', messages: [] }),
)
assert.match(failedDecision.messages[0].content[0].text, /顾问审阅.*定期审阅.*审阅失败/)
steered = undefined
await listeners.get('agent/turn-stopping')({ agent, turn: 2, signal: new AbortController().signal })
assert.match(appended.at(-1).data.content[0].text, /顾问审阅.*交付前审阅.*审阅失败/)
assert.equal(appended.at(-1).options.surfaceOp, 'append')
assert.equal(steered, undefined)

advisorError = null
advisorReply = 'NO_CONCERNS'
await listeners.get('agent/turn-stopping')({ agent, turn: 3, signal: new AbortController().signal })
assert.match(appended.at(-1).data.content[0].text, /顾问审阅.*交付前审阅.*无异常/)
assert.equal(appended.at(-1).options.surfaceOp, 'append')

advisorReply = ''
advisorReasoning = true
advisorFinishKind = 'max-tokens'
await assert.rejects(
  () => registeredTool.execute({}, {
    agent,
    signal: new AbortController().signal,
    deferContext(message) { deferred.push(message) },
  }),
  /finish=max-tokens, reasoning=yes.*increase/,
)

for (const dispose of cleanup) dispose()
console.log('advisor-host-test-ok')
