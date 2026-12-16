export type ChartPalette = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  up: string;
  down: string;
  primary: string;
};

function readToken(styles: CSSStyleDeclaration, name: string): string {
  const value = styles.getPropertyValue(name).trim();
  if (value.length === 0) {
    throw new Error(`Missing brand token: ${name}`);
  }
  return value;
}

export function readChartPalette(element: HTMLElement): ChartPalette {
  const styles = getComputedStyle(element);
  return {
    background: readToken(styles, "--brand-background"),
    surface: readToken(styles, "--brand-surface"),
    border: readToken(styles, "--brand-border"),
    text: readToken(styles, "--brand-text"),
    muted: readToken(styles, "--brand-muted"),
    up: readToken(styles, "--brand-success"),
    down: readToken(styles, "--brand-error"),
    primary: readToken(styles, "--brand-primary"),
  };
}
