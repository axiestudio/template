type Listener = () => void;

let selectedSymbol: string | null = null;
const listeners = new Set<Listener>();

export function getSelectedSymbol(): string | null {
  return selectedSymbol;
}

export function setSelectedSymbol(symbol: string): void {
  if (selectedSymbol === symbol) {
    return;
  }
  selectedSymbol = symbol;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeSelectedSymbol(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
