import { DayScene } from "../../core/DayScene";
import { textStyle } from "../../core/ui";
import { part1, part2, readings } from "./solve";

const READING_COLOR = 0x4a7bd0;
const RISE_COLOR = 0xffff66;
const PADDING = 16;
const LEGEND_HEIGHT = 56;

export default class Day00Scene extends DayScene {
  constructor() {
    super("day00", 0, "Gauge Check");
  }

  protected visualize(input: string): void {
    this.drawBars(readings(input));
    this.drawLegend();
    this.addAnswer("Part 1", part1(input));
    this.addAnswer("Part 2", part2(input));
  }

  private drawBars(values: number[]): void {
    const { content } = this;
    const bottom = content.bottom - PADDING;
    const slotWidth = (content.width - 2 * PADDING) / values.length;
    const heightPerUnit = (content.height - LEGEND_HEIGHT - PADDING) / Math.max(...values);

    const bars = values.map((value, index) => {
      const previous = values[index - 1];
      const isRise = previous !== undefined && value > previous;
      return this.add
        .rectangle(
          content.x + PADDING + slotWidth * (index + 0.5),
          bottom,
          slotWidth - 2,
          value * heightPerUnit,
          isRise ? RISE_COLOR : READING_COLOR,
        )
        .setOrigin(0.5, 1)
        .setScale(1, 0);
    });

    // Every bar starts flat and grows to its full height, one after the other.
    this.tweens.add({ targets: bars, scaleY: 1, duration: 500, delay: this.tweens.stagger(20) });
  }

  private drawLegend(): void {
    const entries: [number, string][] = [
      [READING_COLOR, "reading"],
      [RISE_COLOR, "rise: larger than the reading before"],
    ];
    const y = this.content.y + PADDING;
    let x = this.content.x + PADDING;

    for (const [color, label] of entries) {
      this.add.rectangle(x, y, 14, 14, color).setOrigin(0);
      const text = this.add.text(x + 22, y - 3, label, textStyle({ fontSize: "14px" }));
      x += 22 + text.width + 28;
    }
  }
}
