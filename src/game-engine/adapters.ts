// Phase 1 engine boundary. Actual gameplay loops and authoritative networking arrive later.
export interface GameAdapter {
  readonly gameId: string;
  readonly dimension: "2D" | "3D";
  mount(container: HTMLElement): Promise<void> | void;
  unmount(): void;
}
export type GameAdapterFactory = () => Promise<GameAdapter>;
const factories = new Map<string, GameAdapterFactory>();
export function registerGameAdapter(gameId: string, factory: GameAdapterFactory): void { factories.set(gameId,factory); }
export async function loadGameAdapter(gameId: string): Promise<GameAdapter> {
  const factory=factories.get(gameId);
  if (!factory) throw new Error(`Gameplay for ${gameId} is not implemented yet`);
  return factory();
}
