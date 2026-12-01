import type Phaser from "phaser";

export const theme = {
  background: "#0f0f23",
  text: "#cccccc",
  dim: "#8a8aa8",
  gold: "#ffff66",
  green: "#00cc00",
  error: "#ff6b6b",
  sans: '"Segoe UI", system-ui, sans-serif',
  mono: '"Cascadia Mono", Consolas, Menlo, monospace',
  panelFill: 0x161632,
  panelBorder: 0x333366,
} as const;

type TextStyle = Phaser.Types.GameObjects.Text.TextStyle;

// Rendering text at 2x keeps it crisp when the 960x600 canvas is scaled up to fit the window.
export function textStyle(overrides: TextStyle = {}): TextStyle {
  return { fontFamily: theme.sans, fontSize: "18px", color: theme.text, resolution: 2, ...overrides };
}

export function addButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
): Phaser.GameObjects.Text {
  const button = scene.add
    .text(x, y, label, textStyle({ color: theme.green, padding: { x: 8, y: 6 } }))
    .setInteractive({ useHandCursor: true });

  button.on("pointerover", () => button.setColor(theme.gold));
  button.on("pointerout", () => button.setColor(theme.green));
  button.on("pointerdown", onClick);
  return button;
}

// Vite reloads the page after every save. Keeping day and source in the address bar brings you back to the same place.
export function setQueryParam(name: string, value: string | null): void {
  const url = new URL(window.location.href);
  if (value === null) {
    url.searchParams.delete(name);
  } else {
    url.searchParams.set(name, value);
  }
  window.history.replaceState(null, "", url);
}
