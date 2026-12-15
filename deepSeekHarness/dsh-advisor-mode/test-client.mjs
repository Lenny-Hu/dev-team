import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

let spec
globalThis.window = { __ModuleLoader__: { load(value) { spec = value } } }
const source = await readFile(new URL('./client.js', import.meta.url), 'utf8')
vm.runInThisContext(source)
assert.ok(spec)

const React = {
  createElement(type, props, ...children) { return { type, props, children } },
  useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
  useEffect() {},
  useCallback(callback) { return callback },
  useRef(value) { return { current: value } },
}
const plugin = spec.factory(name => {
  assert.equal(name, 'react')
  return React
})

const styles = []
globalThis.document = {
  createElement(tag) { return { tag, dataset: {}, textContent: '', remove() {} } },
  head: { appendChild(style) { styles.push(style) } },
}

const value = {
  enabled: true,
  mode: 'on-demand',
  provider: 'minimax-cn',
  model: 'MiniMax-M3.1-Flash',
  reasoningEffort: '',
  reviewEverySteps: 10,
  reviewBeforeFinal: true,
  maxTokens: 1200,
  timeoutMs: 60000,
  maxHistoryChars: 80000,
}
const form = {
  getSnapshot: () => ({ status: 'ready', value, revision: 1, writable: true }),
  subscribe: () => () => {},
  mutate: async () => true,
}
const remote = {
  models: {
    catalog: async () => ({
      ok: true,
      value: {
        groups: [{
          id: 'minimax-cn',
          name: 'MiniMax',
          models: [{ id: 'MiniMax-M3.1-Flash', name: 'MiniMax-M3.1-Flash', reasoning: { efforts: [] } }],
        }],
        failures: [],
      },
    }),
  },
  session: {},
  $on: () => () => {},
}
let registration
const ctx = {
  locale: { bind: () => key => key, register: () => () => {} },
  configForms: { get: () => form },
  remote,
  slots: {
    inject(_key, callback) { return callback() },
    register(options, component) { registration = { options, component }; return () => {} },
  },
  effect(callback) { return callback() },
  on: () => () => {},
}
assert.ok(plugin.inject.includes('remote'))
assert.ok(plugin.inject.includes('remote.models'))
plugin.apply(ctx)
assert.equal(registration.options.id, 'advisor-mode')
assert.equal(registration.options.name, 'settings.section')
assert.equal(typeof registration.component, 'function')
const tree = registration.component()
assert.ok(JSON.stringify(tree).includes('model'))
assert.equal(styles.length, 1)
console.log('advisor-client-test-ok')
