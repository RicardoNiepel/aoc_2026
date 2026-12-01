import Phaser from "phaser";
import { loadExample, loadInput } from "./browser-data";
import { addButton, setQueryParam, textStyle, theme } from "./ui";

type Source = "input" | "example";

export abstract class DayScene extends Phaser.Scene {
  // Layout in logical pixels (the canvas is 960x600). Day scenes draw inside `content`.
  protected readonly margin = 24;
  protected readonly content = new Phaser.Geom.Rectangle(24, 72, 640, 504);
  protected readonly sidebar = new Phaser.Geom.Rectangle(688, 72, 248, 504);

  private answers: string[] = [];
  private answersText?: Phaser.GameObjects.Text;
  private runId = 0;

  constructor(
    key: string,
    readonly day: number,
    readonly title: string,
  ) {
    super(key);
  }

  protected abstract visualize(input: string): void | Promise<void>;

  protected addAnswer(label: string, value: unknown): void {
    this.answers.push(`${label}: ${String(value)}`);
    this.answersText?.setText(this.answers);
  }

  // Phaser calls create() once per start and does not wait for it, so errors must be handled in here.
  async create(): Promise<void> {
    const runId = ++this.runId;
    this.answers = [];
    setQueryParam("day", String(this.day));
    this.drawFrame();
    this.addKeys();

    try {
      const input = await this.readSource();
      if (this.isStale(runId)) return;
      await this.visualize(input);
    } catch (error) {
      console.error(error);
      if (!this.isStale(runId)) this.showError(error);
    }
  }

  // The choice lives in the address bar (?source=example), so it survives Vite's reload after a save.
  private get source(): Source {
    return new URLSearchParams(window.location.search).get("source") === "example" ? "example" : "input";
  }

  private readSource(): Promise<string> {
    return this.source === "example" ? loadExample(this.day) : loadInput(this.day);
  }

  // True when the scene was restarted or left while an async step was still running.
  private isStale(runId: number): boolean {
    return runId !== this.runId || !this.sys.isActive();
  }

  // The browser host in VS Code swallows Esc, so M opens the menu as well.
  private addKeys(): void {
    const openMenu = () => this.scene.start("MenuScene");
    this.input.keyboard?.on("keydown-ESC", openMenu);
    this.input.keyboard?.on("keydown-M", openMenu);
    this.input.keyboard?.on("keydown-E", () => {
      setQueryParam("source", this.source === "input" ? "example" : "input");
      this.scene.restart();
    });
  }

  private drawFrame(): void {
    const { content, sidebar, margin } = this;

    this.add.text(margin, 14, `Day ${this.day}: ${this.title}`, textStyle({ fontSize: "28px", color: theme.gold }));
    addButton(this, 936, 12, "[ Menu · M ]", () => this.scene.start("MenuScene")).setOrigin(1, 0);

    this.add
      .graphics()
      .fillStyle(theme.panelFill)
      .lineStyle(1, theme.panelBorder)
      .fillRectShape(content)
      .strokeRectShape(content)
      .fillRectShape(sidebar)
      .strokeRectShape(sidebar);

    const left = sidebar.x + 16;
    const small = textStyle({ fontSize: "14px", color: theme.dim, lineSpacing: 6 });
    const sourceFile = this.source === "input" ? "input.txt" : "example1.txt";

    this.add.text(left, sidebar.y + 14, "ANSWERS", small);
    this.answersText = this.add.text(
      left,
      sidebar.y + 40,
      "",
      textStyle({ fontFamily: theme.mono, fontSize: "20px", color: theme.green, wordWrap: { width: sidebar.width - 32 } }),
    );
    this.add
      .text(left, sidebar.bottom - 16, [`Source: ${sourceFile}`, "E: switch input / example", "M or Esc: menu"], small)
      .setOrigin(0, 1);
  }

  // The first call sites of the stack, without the dev server host and Vite's ?t= cache buster.
  private stackLines(error: Error): string {
    return (error.stack ?? "")
      .split("\n")
      .slice(1, 5)
      .join("\n")
      .replaceAll(`${window.location.origin}/`, "")
      .replace(/\?t=\d+/g, "");
  }

  private showError(error: unknown): void {
    const { content } = this;
    const left = content.x + 16;
    const wordWrap = { width: content.width - 32 };
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    const where = error instanceof Error ? this.stackLines(error) : "";

    this.add.graphics().fillStyle(0x2b1224).fillRectShape(content);
    const heading = this.add.text(left, content.y + 16, message, textStyle({ fontFamily: theme.mono, color: theme.error, wordWrap }));
    this.add.text(left, heading.y + heading.height + 16, where, textStyle({ fontFamily: theme.mono, fontSize: "13px", color: theme.dim, wordWrap }));
    this.add.text(left, content.bottom - 16, "Save your changes and the page reloads by itself.", textStyle({ fontSize: "14px", color: theme.dim })).setOrigin(0, 1);
  }
}
