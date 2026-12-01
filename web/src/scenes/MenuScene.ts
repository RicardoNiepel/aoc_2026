import Phaser from "phaser";
import type { DayScene } from "../core/DayScene";
import { addButton, setQueryParam, textStyle, theme } from "../core/ui";

const ROWS_PER_COLUMN = 9;
const COLUMN_WIDTH = 300;

export class MenuScene extends Phaser.Scene {
  private typed = "";
  private pendingStart?: Phaser.Time.TimerEvent;

  constructor(private readonly days: readonly DayScene[]) {
    super("MenuScene");
  }

  create(): void {
    setQueryParam("day", null);
    this.typed = "";

    this.add.text(48, 28, "Advent of Code 2026", textStyle({ fontSize: "40px", color: theme.gold }));
    this.add.text(48, 84, "Press a day or use ?day=N", textStyle({ color: theme.dim }));

    if (this.days.length === 0) {
      this.add.text(48, 150, "No days yet: add a scene in src/days/dayNN/scene.ts", textStyle({ color: theme.error }));
      return;
    }

    this.days.forEach((day, index) => {
      const x = 48 + Math.floor(index / ROWS_PER_COLUMN) * COLUMN_WIDTH;
      const y = 140 + (index % ROWS_PER_COLUMN) * 44;
      addButton(this, x, y, `Day ${day.day}: ${day.title}`, () => this.startDay(day));
    });

    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => this.onKey(event.key));
  }

  private startDay(day: DayScene): void {
    this.scene.start(day.scene.key);
  }

  // Typing "1" waits a moment in case you mean "12"; a number no other day starts with opens right away.
  private onKey(key: string): void {
    if (!/^\d$/.test(key)) return;

    this.pendingStart?.remove();
    this.typed += key;
    const matches = this.days.filter((day) => String(day.day).startsWith(this.typed));
    const exact = matches.find((day) => String(day.day) === this.typed);

    if (exact !== undefined && matches.length === 1) {
      this.startDay(exact);
    } else if (matches.length === 0) {
      this.typed = "";
    } else {
      this.pendingStart = this.time.delayedCall(600, () => {
        if (exact !== undefined) this.startDay(exact);
        this.typed = "";
      });
    }
  }
}
