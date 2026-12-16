import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "tv-advanced-chart": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        symbol: string;
        interval: string;
        theme: "dark" | "light";
        "hide-top-toolbar"?: string;
      };
      "tv-ticker-tape": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        symbols: string;
        direction: "horizontal" | "vertical";
        "item-size": "compact" | "normal";
        theme: "dark" | "light";
      };
    }
  }
}
