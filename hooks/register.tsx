import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Client } from '../types'

const PANE = 'clientes'
const STORE_KEY = 'clients'

// Nomes de cor aceitos em /clientes; qualquer #hex também vale.
const COLORS = {
  laranja: '#F97316',
  rosa: '#EC4899',
  roxo: '#8B5CF6',
  verde: '#22C55E',
  azul: '#3B82F6',
  vermelho: '#EF4444',
  amarelo: '#EAB308',
  ciano: '#06B6D4',
  cinza: '#9CA3AF',
} as const satisfies Record<string, string>
const NAMED: Record<string, string> = COLORS

const DEFAULTS: Client[] = [
  { name: 'RAFAEL', color: COLORS.laranja, projects: ['Rede Gilvan', 'Bragatto'] },
  { name: 'NICOLI', color: COLORS.rosa, projects: ['Casamento Nicoli e Maicon'] },
  { name: 'DIVAS FESTIVAL', color: COLORS.roxo, projects: [] },
  { name: 'ICM', color: COLORS.verde, projects: [] },
]

const clients = atom({ plugin: 'clientes', key: 'clients' } as const, DEFAULTS, {
  shape: 'clients-1',
})

const HELP = [
  'Uso de /clientes:',
  '  /clientes                          abre o painel',
  '  /clientes add NOME cor             novo cliente (ex.: /clientes add ACME azul)',
  '  /clientes cor NOME cor             troca a cor (nome ou #hex)',
  '  /clientes projeto NOME | Projeto   adiciona projeto ao cliente',
  '  /clientes tirar NOME | Projeto     remove projeto do cliente',
  '  /clientes remover NOME             remove o cliente',
  '  /clientes reset                    volta à lista inicial',
  `Cores: ${Object.keys(COLORS).join(', ')} ou #RRGGBB`,
].join('\n')

const toColor = (word: string): string | undefined => {
  const w = word.trim().toLowerCase()
  const named = NAMED[w]
  if (named) return named
  if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/.test(w)) return w
  return undefined
}

const same = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase()

async function save($: EngineInterface, next: Client[]) {
  await update($, clients, () => next)
  await $.store.set(STORE_KEY, next)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const stored = await $.store.get(STORE_KEY)
    if (Array.isArray(stored)) await update($, clients, () => stored as Client[])
    await $.command.register({
      name: 'clientes',
      description: 'Painel de clientes: abrir, adicionar clientes, projetos e trocar cores',
    })
    void $.ui.open({ id: PANE, title: 'Clientes' })
    return next(e)
  })

  on('command.run', { command: 'clientes' }, async ($, e) => {
    const args = e.args.trim()
    const list = await read($, clients)
    if (!args) {
      await $.ui.open({ id: PANE, title: 'Clientes' })
      return { text: 'Painel de clientes aberto.\n' + HELP }
    }
    const [verb = '', ...rest] = args.split(/\s+/)
    const tail = args.slice(verb.length).trim()
    switch (verb.toLowerCase()) {
      case 'add': {
        const color = toColor(rest.at(-1) ?? '')
        const name = (color ? rest.slice(0, -1) : rest).join(' ').toUpperCase()
        if (!name) return { text: HELP }
        if (list.some(c => same(c.name, name))) return { text: `${name} já existe.` }
        await save($, [...list, { name, color: color ?? COLORS.cinza, projects: [] }])
        return { text: `Cliente ${name} adicionado.` }
      }
      case 'cor': {
        const color = toColor(rest.at(-1) ?? '')
        const name = rest.slice(0, -1).join(' ')
        if (!color || !name) return { text: HELP }
        if (!list.some(c => same(c.name, name))) return { text: `Cliente ${name} não encontrado.` }
        await save($, list.map(c => (same(c.name, name) ? { ...c, color } : c)))
        return { text: `Cor de ${name.toUpperCase()} atualizada.` }
      }
      case 'projeto':
      case 'tirar': {
        const [name, project] = tail.split('|').map(s => s.trim())
        if (!name || !project) return { text: HELP }
        if (!list.some(c => same(c.name, name))) return { text: `Cliente ${name} não encontrado.` }
        const isAdd = verb.toLowerCase() === 'projeto'
        await save(
          $,
          list.map(c =>
            !same(c.name, name)
              ? c
              : {
                  ...c,
                  projects: isAdd
                    ? [...c.projects.filter(p => !same(p, project)), project]
                    : c.projects.filter(p => !same(p, project)),
                },
          ),
        )
        return { text: isAdd ? `Projeto adicionado a ${name.toUpperCase()}.` : 'Projeto removido.' }
      }
      case 'remover': {
        if (!list.some(c => same(c.name, tail))) return { text: `Cliente ${tail} não encontrado.` }
        await save($, list.filter(c => !same(c.name, tail)))
        return { text: `Cliente ${tail.toUpperCase()} removido.` }
      }
      case 'reset':
        await save($, DEFAULTS)
        return { text: 'Lista de clientes restaurada.' }
      default:
        return { text: HELP }
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, clients)
    return (
      <Box flexDirection="column" gap={1}>
        {list.length === 0 && <Text dimColor>Nenhum cliente. Use /clientes add NOME cor</Text>}
        {list.map(c => (
          <Box flexDirection="column">
            <Text bold color={c.color}>■ {c.name}</Text>
            {c.projects.length === 0 && <Text dimColor>   sem projetos ainda</Text>}
            {c.projects.map(p => (
              <Text>   {p}</Text>
            ))}
          </Box>
        ))}
      </Box>
    )
  })
}
