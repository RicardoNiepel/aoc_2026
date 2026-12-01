---
title: "Day 0: Gauge Check"
day: 0
parts: 2
description: Original practice puzzle that verifies the toolchain and the workflow in every stack
---

## Gauge Check

The workshop has a pressure gauge. Once per minute a worker writes down the reading, so the log file holds one whole number per line.

### Part 1

Add up every reading in the log. What is the total?

For example, this log has eight readings:

```text
12
15
15
9
20
31
28
40
```

The total is 170.

### Part 2

A reading is a rise when it is larger than the reading right before it. The first reading has no earlier reading, so it is never a rise.

How many readings in the log are a rise? In the example above, the rises are 15, 20, 31 and 40, so the answer is 4.
