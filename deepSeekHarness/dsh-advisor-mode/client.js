window.__ModuleLoader__.load({
  id: '@local/dsh-advisor-mode',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React

    const en = {
      nav: 'Advisor mode',
      title: 'Advisor mode',
      description: 'Let a stronger model review the current conversation at key moments and correct the main agent before it goes too far off track.',
      enabled: 'Enable advisor mode',
      enabledHint: 'When off, no advisor tool, prompt guidance, or automatic reviews are registered.',
      mode: 'Review mode',
      modeHint: 'On-demand is the quietest. Periodic adds runtime checkpoints and a final review.',
      onDemand: 'On-demand consultation',
      periodic: 'Periodic review',
      both: 'On-demand + periodic',
      model: 'Advisor model',
      modelHint: 'Models come from your existing provider settings. The default is MiniMax-M3.1-Flash.',
      provider: 'Provider',
      modelId: 'Model',
      reasoning: 'Reasoning effort',
      defaultEffort: 'Model default',
      catalogLoading: 'Loading the available model catalog…',
      catalogFailed: 'The model catalog could not be loaded. Check the connection and retry.',
      catalogEmpty: 'No models were found. Configure a provider on the Models page first.',
      providerFailures: 'Some providers could not be loaded.',
      readinessHint: 'Catalog availability does not confirm credentials. Saving does not test the connection.',
      reasoningUnavailable: 'The saved reasoning effort is not available for this model. Choose Model default or an available effort.',
      effortUnavailable: 'unavailable',
      inactiveHint: 'Advisor mode is off. These values are preserved and will apply when you enable it.',
      currentModel: 'Current configuration (not in the model list)',
      periodic: 'Periodic review',
      everySteps: 'Review every N steps',
      everyStepsHint: 'A parallel tool batch counts as one main-agent step.',
      beforeFinal: 'Review before delivery',
      beforeFinalHint: 'If the advisor finds concrete issues, the main agent is steered to fix them before finishing.',
      advanced: 'Request limits',
      maxTokens: 'Maximum output tokens per review',
      maxTokensHint: 'Includes reasoning tokens. MiniMax 3.1 works best with at least 4096; 1200 can exhaust the budget on reasoning alone.',
      timeout: 'Review timeout (ms)',
      history: 'Maximum recent history characters',
      historyHint: 'The original user request is always retained separately; older conversation tail is truncated when needed.',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved. The plugin is applying the new configuration.',
      saveFailed: 'The values were not saved. The configuration may have changed or been refused; your draft was kept.',
      saveError: 'The save request failed. Check the connection and try again; your draft was kept.',
      reload: 'Reload saved values',
      retry: 'Retry',
      reset: 'Discard changes',
      readOnly: 'This deployment stores settings read-only.',
      pluginUnavailable: 'The advisor-mode plugin is not loaded, so it cannot be configured right now.',
      loading: 'Loading advisor configuration…',
      invalid: 'Enter a whole number within the displayed range.',
      cost: 'Each review sends a conversation snapshot to the selected advisor model and consumes additional tokens. The advisor has no tools and cannot change files by itself.',
    }

    const zh = {
      nav: '顾问模式',
      title: '顾问模式',
      description: '让更强的模型在关键节点只读审阅当前对话，在主模型跑偏之前及时纠偏。',
      enabled: '启用顾问模式',
      enabledHint: '关闭后不会注册顾问工具、提示词或自动审阅。',
      mode: '介入方式',
      modeHint: '按需咨询最安静；定期审阅会增加运行时检查和交付前审阅。',
      onDemand: '按需咨询',
      periodic: '定期审阅',
      both: '按需咨询 + 定期审阅',
      model: '顾问模型',
      modelHint: '模型列表来自你现有的提供商配置，默认使用 MiniMax-M3.1-Flash。',
      provider: '提供商',
      modelId: '模型',
      reasoning: '推理强度',
      defaultEffort: '模型默认',
      catalogLoading: '正在加载可用模型目录…',
      catalogFailed: '模型目录加载失败，请检查连接后重试。',
      catalogEmpty: '没有读取到可用模型，请先在“模型”页面配置提供商。',
      providerFailures: '部分提供商加载失败。',
      readinessHint: '模型目录可用不代表凭据已确认；保存不会测试连接。',
      reasoningUnavailable: '已保存的推理强度不适用于当前模型，请选择“模型默认”或可用值。',
      effortUnavailable: '不可用',
      inactiveHint: '顾问模式已关闭。这些配置会保留，启用后生效。',
      currentModel: '当前配置（不在模型列表中）',
      periodic: '定期审阅',
      everySteps: '每隔多少步审阅',
      everyStepsHint: '主模型并行调用多个工具只算一步。',
      beforeFinal: '交付前审阅',
      beforeFinalHint: '顾问发现具体问题时，会引导主模型先修复再结束。',
      advanced: '请求限制',
      maxTokens: '每次审阅最大输出 Token',
      maxTokensHint: '包含模型推理 Token。MiniMax 3.1 建议至少 4096；1200 可能全部用于推理而无法生成正文。',
      timeout: '单次审阅超时（毫秒）',
      history: '最近对话最大字符数',
      historyHint: '原始用户请求始终单独保留；超出限制时只截断较早的对话尾部。',
      save: '保存',
      saving: '保存中…',
      saved: '已保存，插件正在应用新配置。',
      saveFailed: '未能保存：配置可能已变更或被拒绝，草稿已保留。',
      saveError: '保存请求失败，请检查连接后重试；草稿已保留。',
      reload: '重新载入已保存值',
      retry: '重试',
      reset: '放弃更改',
      readOnly: '当前部署的设置为只读。',
      pluginUnavailable: '顾问模式插件当前未加载，暂时无法配置。',
      loading: '正在读取顾问配置…',
      invalid: '请输入显示范围内的整数。',
      cost: '每次审阅都会把对话快照发送给所选顾问模型并消耗额外 Token。顾问没有工具，不能自行修改文件。',
    }

    const DEFAULTS = {
      enabled: true,
      mode: 'on-demand',
      provider: 'minimax-cn',
      model: 'MiniMax-M3.1-Flash',
      reasoningEffort: '',
      reviewEverySteps: 10,
      reviewBeforeFinal: true,
      maxTokens: 4096,
      timeoutMs: 60000,
      maxHistoryChars: 80000,
    }

    const CSS = `
.dsh-advisor-settings { box-sizing: border-box; max-width: 860px; color: var(--dsw-alias-label-primary); display: flex; flex-direction: column; gap: 18px; }
.dsh-advisor-settings *, .dsh-advisor-settings *::before, .dsh-advisor-settings *::after { box-sizing: inherit; }
.dsh-advisor-header { display: flex; flex-direction: column; gap: 6px; }
.dsh-advisor-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 650; }
.dsh-advisor-description { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.65; }
.dsh-advisor-card { background: transparent; border: 0; border-top: 1px solid var(--dsw-alias-border-l2); border-radius: 0; padding: 18px 0; display: flex; flex-direction: column; gap: 16px; }
.dsh-advisor-card[hidden] { display: none; }
.dsh-advisor-card-title { margin: 0; font-size: 14px; font-weight: 650; }
.dsh-advisor-row { display: grid; grid-template-columns: minmax(170px, .8fr) minmax(240px, 1.2fr); gap: 18px; align-items: start; }
.dsh-advisor-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-advisor-label { font-size: 13px; font-weight: 600; line-height: 1.45; }
.dsh-advisor-hint { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.dsh-advisor-control { width: 100%; min-height: 34px; padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.dsh-advisor-control:focus-visible, .dsh-advisor-button:focus-visible, .dsh-advisor-switch input:focus-visible + .dsh-advisor-switch-track { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-advisor-control:disabled { opacity: .6; cursor: not-allowed; }
.dsh-advisor-switch { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; min-height: 34px; }
.dsh-advisor-switch input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.dsh-advisor-switch-track { position: relative; width: 38px; height: 22px; border-radius: 999px; background: var(--dsw-alias-state-idle-primary); border: 1px solid var(--dsw-alias-border-l2); transition: background .15s ease; flex: 0 0 auto; }
.dsh-advisor-switch-track::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-layer-1); transition: transform .15s ease; }
.dsh-advisor-switch input:checked + .dsh-advisor-switch-track { background: var(--dsw-alias-brand-primary); }
.dsh-advisor-switch input:checked + .dsh-advisor-switch-track::after { transform: translateX(16px); }
.dsh-advisor-switch input:disabled + .dsh-advisor-switch-track { opacity: .55; cursor: not-allowed; }
.dsh-advisor-switch-text { font-size: 13px; color: var(--dsw-alias-label-secondary); }
.dsh-advisor-cost { margin: 0; padding: 12px 14px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.dsh-advisor-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
.dsh-advisor-button { min-height: 34px; padding: 7px 14px; border-radius: var(--dsw-radius-md); border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.dsh-advisor-button-primary { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-advisor-button:disabled { opacity: .55; cursor: not-allowed; }
.dsh-advisor-status { margin-right: auto; font-size: 12px; line-height: 1.5; }
.dsh-advisor-status-success { color: var(--dsw-alias-state-success-primary); }
.dsh-advisor-status-error { color: var(--dsw-alias-state-error-primary); }
.dsh-advisor-invalid { color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 1.5; }
.dsh-advisor-hint ul { margin: 6px 0 0; padding-left: 18px; }
@media (max-width: 620px) { .dsh-advisor-row { grid-template-columns: 1fr; gap: 8px; } .dsh-advisor-card { padding: 14px; } .dsh-advisor-actions { justify-content: stretch; } .dsh-advisor-button { flex: 1 1 auto; } .dsh-advisor-status { flex-basis: 100%; margin-right: 0; } }
`

    function modelCatalogs(catalog) {
      return (catalog?.groups || []).map(group => ({
        provider: group.id,
        label: group.name,
        models: group.models.map(model => ({
          id: model.id,
          name: model.name,
          efforts: model.reasoning?.efforts?.map(effort => effort.id) || [],
        })),
      }))
    }

    function apply(ctx) {
      const t = ctx.locale.bind('advisor-mode')
      ctx.effect(() => ctx.locale.register('advisor-mode', { en, zh }), 'advisor-mode: dictionaries')
      ctx.effect(() => {
        const style = document.createElement('style')
        style.dataset.plugin = '@local/dsh-advisor-mode'
        style.textContent = CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'advisor-mode: styles')

      const form = ctx.configForms.get('advisor-mode')
      let preservedDraft = null

      function AdvisorSettingsPage() {
        const [snapshot, setSnapshot] = useState(() => form.getSnapshot())
        const [catalog, setCatalog] = useState(null)
        const [catalogStatus, setCatalogStatus] = useState('loading')
        const [catalogError, setCatalogError] = useState('')
        const catalogGeneration = useRef(0)
        const [draft, setDraft] = useState(() => ({ ...DEFAULTS, ...(preservedDraft || form.getSnapshot().value || {}) }))
        const [dirty, setDirty] = useState(() => preservedDraft !== null)
        const [status, setStatus] = useState('')

        const loadCatalog = useCallback(async () => {
          const generation = ++catalogGeneration.current
          setCatalogStatus('loading')
          setCatalogError('')
          try {
            const modelsRemote = ctx.remote.models
            const sessionRemote = ctx.remote.session
            const response = typeof modelsRemote?.catalog === 'function'
              ? await modelsRemote.catalog()
              : typeof sessionRemote?.modelCatalog === 'function'
                ? await sessionRemote.modelCatalog()
                : (() => { throw new Error('No model catalog API is available in this DSH version') })()
            if (generation !== catalogGeneration.current) return
            if (!response.ok) throw new Error(response.error.message)
            setCatalog(response.value)
            setCatalogStatus('ready')
          } catch (error) {
            if (generation !== catalogGeneration.current) return
            setCatalogStatus('error')
            setCatalogError(error instanceof Error ? error.message : String(error))
          }
        }, [])

        React.useEffect(() => form.subscribe(() => setSnapshot(form.getSnapshot())), [form])
        React.useEffect(() => {
          void loadCatalog()
          const disposers = [
            ctx.remote.$on('llm/adapters-updated', loadCatalog),
            ctx.remote.$on('llm/models-updated', loadCatalog),
            ctx.remote.$on('settings/document-updated', loadCatalog),
            ctx.on('connection/reset', loadCatalog),
          ]
          return () => { for (const dispose of disposers) dispose() }
        }, [loadCatalog])
        React.useEffect(() => {
          if (!dirty && snapshot.value) setDraft({ ...DEFAULTS, ...snapshot.value })
        }, [snapshot.value, dirty])
        React.useEffect(() => {
          if (!dirty) return
          const handler = event => { event.preventDefault(); event.returnValue = '' }
          window.addEventListener('beforeunload', handler)
          return () => { window.removeEventListener('beforeunload', handler) }
        }, [dirty])

        const value = snapshot.value || DEFAULTS
        const catalogs = modelCatalogs(catalog)
        const catalogFailures = catalog?.failures || []
        const selectedGroup = catalogs.find(group => group.provider === draft.provider)
        const selectedModel = selectedGroup?.models.find(model => model.id === draft.model)
        const efforts = selectedModel?.efforts || []
        const effortOptions = [...efforts]
        if (draft.reasoningEffort && !effortOptions.includes(draft.reasoningEffort)) effortOptions.push(draft.reasoningEffort)
        const reasoningValid = !draft.reasoningEffort || efforts.includes(draft.reasoningEffort)

        const modelValid = catalogStatus === 'ready' && Boolean(selectedGroup && selectedModel)
        const periodicValid = Number.isInteger(draft.reviewEverySteps) && draft.reviewEverySteps >= 1 && draft.reviewEverySteps <= 100
        const numericValid = periodicValid && [
          [draft.maxTokens, 256, 8192],
          [draft.timeoutMs, 5000, 180000],
          [draft.maxHistoryChars, 10000, 200000],
        ].every(([number, min, max]) => Number.isInteger(number) && number >= min && number <= max)

        function update(patch) {
          setDraft(previous => {
            const next = { ...previous, ...patch }
            preservedDraft = next
            return next
          })
          setDirty(true)
          setStatus('')
        }

        function changeProvider(event) {
          const provider = event.target.value
          const group = catalogs.find(candidate => candidate.provider === provider)
          update({ provider, model: group?.models[0]?.id || '', reasoningEffort: '' })
        }

        function changeModel(event) {
          update({ model: event.target.value, reasoningEffort: '' })
        }

        async function save() {
          if (!numericValid || (draft.enabled && (!modelValid || !reasoningValid))) return
          setStatus('saving')
          try {
            const ops = Object.entries(draft).map(([field, fieldValue]) => ({ op: 'set', path: [field], value: fieldValue }))
            const accepted = await form.mutate(ops, snapshot.revision)
            if (accepted) {
              preservedDraft = null
              setDirty(false)
              setStatus('saved')
            } else {
              setStatus('failed')
            }
          } catch {
            setStatus('error')
          }
        }

        function reloadSaved() {
          preservedDraft = null
          setDraft({ ...DEFAULTS, ...(form.getSnapshot().value || value) })
          setDirty(false)
          setStatus('')
        }

        function reset() {
          reloadSaved()
        }

        if (snapshot.status === 'loading') return h('div', { className: 'dsh-advisor-settings' }, h('p', { className: 'dsh-advisor-description' }, t('loading')))
        if (snapshot.status === 'unavailable') return h('div', { className: 'dsh-advisor-settings' }, h('p', { className: 'dsh-advisor-description' }, t('pluginUnavailable')))

        const readOnly = !snapshot.writable
        const statusText = status === 'saving' ? t('saving') : status === 'saved' ? t('saved') : status === 'failed' ? t('saveFailed') : status === 'error' ? t('saveError') : ''
        const statusClass = status === 'saved' ? 'dsh-advisor-status-success' : status === 'failed' || status === 'error' ? 'dsh-advisor-status-error' : ''
        const statusRole = status === 'failed' || status === 'error' ? 'alert' : 'status'

        function numberField(field, label, hint, min, max) {
          const inputId = `dsh-advisor-${field}`
          const hintId = `${inputId}-hint`
          const errorId = `${inputId}-error`
          const invalid = !Number.isInteger(draft[field]) || draft[field] < min || draft[field] > max
          return h('div', { className: 'dsh-advisor-row', key: field },
            h('div', { className: 'dsh-advisor-field' },
              h('label', { className: 'dsh-advisor-label', htmlFor: inputId }, label),
              hint ? h('div', { className: 'dsh-advisor-hint', id: hintId }, hint) : null),
            h('div', { className: 'dsh-advisor-field' },
              h('input', {
                id: inputId,
                className: 'dsh-advisor-control',
                type: 'number',
                min,
                max,
                step: 1,
                value: draft[field],
                disabled: readOnly,
                'aria-invalid': invalid ? 'true' : 'false',
                'aria-describedby': [hint ? hintId : '', invalid ? errorId : ''].filter(Boolean).join(' ') || undefined,
                onChange: event => update({ [field]: event.target.value === '' ? '' : Number(event.target.value) }),
              }),
              invalid ? h('div', { className: 'dsh-advisor-invalid', id: errorId, role: 'alert' }, t('invalid')) : null))
        }

        return h('div', { className: 'dsh-advisor-settings' },
          h('header', { className: 'dsh-advisor-header' },
            h('h2', { className: 'dsh-advisor-title' }, t('title')),
            h('p', { className: 'dsh-advisor-description' }, t('description'))),
          readOnly ? h('p', { className: 'dsh-advisor-cost' }, t('readOnly')) : null,
          !draft.enabled ? h('p', { className: 'dsh-advisor-cost' }, t('inactiveHint')) : null,

          h('section', { className: 'dsh-advisor-card' },
            h('h3', { className: 'dsh-advisor-card-title' }, t('enabled')),
            h('div', { className: 'dsh-advisor-row' },
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-switch' },
                  h('input', {
                    type: 'checkbox',
                    role: 'switch',
                    'aria-checked': draft.enabled,
                    checked: draft.enabled,
                    disabled: readOnly,
                    onChange: event => update({ enabled: event.target.checked }),
                  }),
                  h('span', { className: 'dsh-advisor-switch-track', 'aria-hidden': true }),
                  h('span', { className: 'dsh-advisor-switch-text' }, t('enabled'))),
                h('div', { className: 'dsh-advisor-hint' }, t('enabledHint'))),
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-label', htmlFor: 'dsh-advisor-mode' }, t('mode')),
                h('select', {
                  id: 'dsh-advisor-mode',
                  className: 'dsh-advisor-control',
                  value: draft.mode,
                  disabled: readOnly,
                  onChange: event => update({ mode: event.target.value }),
                },
                  h('option', { value: 'on-demand' }, t('onDemand')),
                  h('option', { value: 'periodic' }, t('periodic')),
                  h('option', { value: 'both' }, t('both'))),
                h('div', { className: 'dsh-advisor-hint' }, t('modeHint'))))),

          h('section', { className: 'dsh-advisor-card' },
            h('h3', { className: 'dsh-advisor-card-title' }, t('model')),
            catalogStatus === 'loading' ? h('p', { className: 'dsh-advisor-description' }, t('catalogLoading')) : null,
            catalogStatus === 'error' ? h('div', { className: 'dsh-advisor-field' },
              h('div', { className: 'dsh-advisor-invalid', role: 'alert' }, `${t('catalogFailed')} ${catalogError}`),
              h('button', { className: 'dsh-advisor-button', type: 'button', onClick: loadCatalog }, t('retry'))) : null,
            catalogFailures.length ? h('details', { className: 'dsh-advisor-field' },
              h('summary', { className: 'dsh-advisor-label' }, t('providerFailures')),
              h('ul', { className: 'dsh-advisor-hint' }, catalogFailures.map(failure => h('li', { key: failure.id }, `${failure.name}: ${failure.message}`)))) : null,
            h('div', { className: 'dsh-advisor-row' },
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-label', htmlFor: 'dsh-advisor-provider' }, t('provider')),
                h('select', {
                  id: 'dsh-advisor-provider',
                  className: 'dsh-advisor-control',
                  value: draft.provider,
                  disabled: readOnly || catalogStatus !== 'ready' || catalogs.length === 0,
                  onChange: changeProvider,
                },
                  !selectedGroup ? h('option', { value: draft.provider }, `${t('currentModel')}: ${draft.provider}`) : null,
                  catalogs.map(group => h('option', { value: group.provider, key: group.provider }, group.label)))),
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-label', htmlFor: 'dsh-advisor-model' }, t('modelId')),
                h('select', {
                  id: 'dsh-advisor-model',
                  className: 'dsh-advisor-control',
                  value: draft.model,
                  disabled: readOnly || catalogStatus !== 'ready' || !selectedGroup,
                  onChange: changeModel,
                },
                  !selectedModel ? h('option', { value: draft.model }, `${t('currentModel')}: ${draft.model}`) : null,
                  selectedGroup?.models.map(model => h('option', { value: model.id, key: model.id }, model.name))))),
            h('div', { className: 'dsh-advisor-row' },
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-label', htmlFor: 'dsh-advisor-reasoning' }, t('reasoning')),
                h('select', {
                  id: 'dsh-advisor-reasoning',
                  className: 'dsh-advisor-control',
                  value: draft.reasoningEffort,
                  disabled: readOnly || catalogStatus !== 'ready',
                  onChange: event => update({ reasoningEffort: event.target.value }),
                }, h('option', { value: '' }, t('defaultEffort')), effortOptions.map(effort => h('option', { value: effort, key: effort }, efforts.includes(effort) ? effort : `${effort} (${t('effortUnavailable')})`)))),
              h('div', { className: 'dsh-advisor-field' },
                h('div', { className: 'dsh-advisor-hint' }, t('modelHint')),
                h('div', { className: 'dsh-advisor-hint' }, t('readinessHint')),
                draft.enabled && !modelValid ? h('div', { className: 'dsh-advisor-invalid' }, t('catalogEmpty')) : null,
                draft.enabled && modelValid && !reasoningValid ? h('div', { className: 'dsh-advisor-invalid', role: 'alert' }, t('reasoningUnavailable')) : null))),

          h('section', { className: 'dsh-advisor-card', hidden: draft.mode === 'on-demand' && periodicValid },
            h('h3', { className: 'dsh-advisor-card-title' }, t('periodic')),
            numberField('reviewEverySteps', t('everySteps'), t('everyStepsHint'), 1, 100),
            h('div', { className: 'dsh-advisor-row' },
              h('div', { className: 'dsh-advisor-field' },
                h('label', { className: 'dsh-advisor-switch' },
                  h('input', {
                    type: 'checkbox',
                    role: 'switch',
                    'aria-checked': draft.reviewBeforeFinal,
                    checked: draft.reviewBeforeFinal,
                    disabled: readOnly,
                    onChange: event => update({ reviewBeforeFinal: event.target.checked }),
                  }),
                  h('span', { className: 'dsh-advisor-switch-track', 'aria-hidden': true }),
                  h('span', { className: 'dsh-advisor-switch-text' }, t('beforeFinal'))),
                h('div', { className: 'dsh-advisor-hint' }, t('beforeFinalHint'))))),

          h('section', { className: 'dsh-advisor-card' },
            h('h3', { className: 'dsh-advisor-card-title' }, t('advanced')),
            numberField('maxTokens', t('maxTokens'), t('maxTokensHint'), 256, 8192),
            numberField('timeoutMs', t('timeout'), '', 5000, 180000),
            numberField('maxHistoryChars', t('history'), t('historyHint'), 10000, 200000)),

          h('p', { className: 'dsh-advisor-cost' }, t('cost')),
          h('div', { className: 'dsh-advisor-actions' },
            h('span', { className: `dsh-advisor-status ${statusClass}`, role: statusRole, 'aria-live': statusRole === 'alert' ? 'assertive' : 'polite' }, statusText),
            status === 'failed' || status === 'error' ? h('button', { className: 'dsh-advisor-button', type: 'button', onClick: reloadSaved }, t('reload')) : null,
            h('button', { className: 'dsh-advisor-button', type: 'button', onClick: reset, disabled: !dirty || readOnly }, t('reset')),
            h('button', { className: 'dsh-advisor-button dsh-advisor-button-primary', type: 'button', onClick: save, disabled: !dirty || readOnly || status === 'saving' || !numericValid || (draft.enabled && (!modelValid || !reasoningValid)) }, status === 'saving' ? t('saving') : t('save'))))
      }

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'advisor-mode',
        order: 80,
        label: () => t('nav'),
        locale: 'advisor-mode',
      }, AdvisorSettingsPage))
    }

    return { inject: ['slots', 'locale', 'configForms', 'remote', 'remote.models', 'remote.session'], apply }
  },
})
