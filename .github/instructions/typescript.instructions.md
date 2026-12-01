---
description: 'TypeScript and Phaser conventions for the Advent of Code lab: day layout, scenes, tests and tooling'
applyTo: 'web/**'
---

# TypeScript and Phaser Conventions

These rules apply to the web stack in `web/`. It uses TypeScript in strict mode with `noUncheckedIndexedAccess`, Phaser 4, Vite and Vitest. The solution code feeds three consumers: Vitest, the command-line runner `web/cli/run.ts` and the Phaser scene in the browser.

## Day Layout

* `src/days/dayNN/solve.ts` exports `part1` and `part2` as functions from the input text to the answer. It imports no Phaser and touches no DOM, so Vitest and the runner need no browser.
* `src/days/dayNN/solve.test.ts` uses `readExample(N, n)` and `readInput(N)` from `src/core/data.ts` and compares with `expect(...).toBe(...)`.
* `src/days/dayNN/scene.ts` default-exports a class that extends `DayScene` and implements `visualize(input)`. The menu finds the scene on its own through `import.meta.glob`, so nothing needs registering.

```ts
import { DayScene } from "../../core/DayScene";
import { part1 } from "./solve";

export default class Day00Scene extends DayScene {
  constructor() {
    super("day00", 0, "Gauge Check");
  }

  protected visualize(input: string): void {
    this.addAnswer("Part 1", part1(input));
  }
}
```

## Conventions

* Draw inside `this.content`, the left panel of 640 by 504 pixels. Report answers with `this.addAnswer(label, value)`, which fills the sidebar.
* Use `theme` and `textStyle` from `src/core/ui.ts`. `textStyle` renders text at twice the resolution so it stays sharp when the canvas scales.
* Show the puzzle's data and the effect of the answer. An animation is welcome when it explains the algorithm.
* Trim the input before `split("\n")`, because the file ends with a newline.
* Use `Map` and `Set` with primitive keys such as `` `${x},${y}` ``. Arrays and objects compare by reference, so they do not work as keys.
* Pass a comparator to `sort` when sorting numbers, because the default order compares strings.
* `Number("x")` gives `NaN` and does not throw. Check parsed values with `Number.isNaN` or `Number.isInteger`.
* Numbers are doubles and exact up to 2^53 - 1. Use `bigint` beyond that.
* Add a short comment only where the TypeScript idiom will surprise a C# developer.

## Patterns to Avoid

* Phaser imports in `solve.ts`.
* `any`, and non-null assertions (`!`) used to silence `noUncheckedIndexedAccess`.
* New dependencies, and committed `node_modules` or `dist` folders.

## Validation

Run these from `web/`:

* `npm run typecheck` is the only check that reports type errors. tsx and Vite remove types without checking them.
* `npm test` runs Vitest, and `npm run aoc -- N` runs the command-line runner for day N.
* `npm run dev` serves the game at `http://localhost:5173`. Open `?day=N` for one day. Press E to switch between the input and the example, and M for the menu.
