import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'clientes',
  component: 'Pane',
  requestId: 'clientes',
  props: { title: 'Clientes', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

test('grupos, novo cliente, projeto e cor', async ($, on) => {
  const store = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'clientes' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('store.get', (_, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_, e: any) => { store.set(e.key, e.value); return { value: {} } })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.run', () => ({ value: {} }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.command.run({ command: 'clientes', args: 'add ACME azul' })
  await $.command.run({ command: 'clientes', args: 'projeto icm | Site novo' })
  await $.command.run({ command: 'clientes', args: 'cor rafael #112233' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /RAFAEL/ }))?.props?.color).toBe('#112233')
    expect(await ui.find({ type: 'Text', text: /Rede Gilvan/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /Casamento Nicoli e Maicon/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /Site novo/ })).toBeTruthy()
    expect((await ui.find({ type: 'Text', text: /ACME/ }))?.props?.color).toBe('#3B82F6')
    await ui.unmount()
  }
  expect(Array.isArray(store.get('clients'))).toBe(true)
})
