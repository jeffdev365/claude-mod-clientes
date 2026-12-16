export type Client = { name: string; color: string; projects: string[] }

declare module 'claude-code' {
  interface PluginState {
    clientes: { clients: Shaped<Client[]> }
  }
}
