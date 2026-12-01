import Phaser from "phaser";
import type { DayScene } from "./core/DayScene";
import { theme } from "./core/ui";
import { MenuScene } from "./scenes/MenuScene";

// Every src/days/dayNN/scene.ts default-exports a DayScene subclass. Vite finds them all while bundling.
const sceneModules = import.meta.glob<{ default: new () => DayScene }>("./days/*/scene.ts", { eager: true });
const days = Object.values(sceneModules)
  .map((sceneModule) => new sceneModule.default())
  .sort((a, b) => a.day - b.day);
const menu = new MenuScene(days);

// Phaser starts only the first scene of the list, so "?day=N" just moves that day to the front.
const requestedDay = Number.parseInt(new URLSearchParams(window.location.search).get("day") ?? "", 10);
const firstDay = days.find((day) => day.day === requestedDay);
const scenes = firstDay === undefined ? [menu, ...days] : [firstDay, menu, ...days.filter((day) => day !== firstDay)];

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: theme.background,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 600,
  },
  scene: scenes,
});
