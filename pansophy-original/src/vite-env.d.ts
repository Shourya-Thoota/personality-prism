/// <reference types="vite/client" />

declare global {
  interface Window {
    __pansophy_theme_mq?: boolean;
  }
}

declare module "react" {
  interface CSSProperties {
    [customProperty: `--${string}`]: string | number | undefined;
  }
}

export {};
