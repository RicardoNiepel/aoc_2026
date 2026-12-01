---
title: Toolbox
description: Verified idioms for common puzzle tasks in Go, Rust, Python and TypeScript, as one runnable program per stack
---

## Purpose

Look here first when the learner asks how to do something in their language, and when you port a solution to another stack. Each stack has one runnable program. A task has the same number in all four programs, so you can compare a task across stacks by its number.

## Using the Toolbox

* Show the learner one task, not the whole program, and tie it to the C# idiom they know (see [csharp-bridge.md](csharp-bridge.md)).
* The programs use an invented text. Keep your own examples away from the puzzle's data, as the [hint-ladder.md](hint-ladder.md) rungs require.
* The comment after each print call shows the values it prints. Every program compiles and runs as written, and the TypeScript one passes the strict type check. Formatting differs between stacks, for example Python prints `True` and Node prints an array of more than six numbers over several lines.
* Verify anything that is not listed here by running it before you present it as fact.

## Tasks

| #  | Task                                       | Typical use                                      |
|----|--------------------------------------------|--------------------------------------------------|
| 1  | Lines, blocks and words                    | Reading the input                                |
| 2  | Parse one integer and detect a failure     | Converting a token                               |
| 3  | Every integer in a text                    | Messy lines such as `p=3,-2 v=1,4`               |
| 4  | Sum, minimum and maximum                   | Totals and extremes                              |
| 5  | Sorting ascending, descending and by a key | Ranking, ordering                                |
| 6  | Counting and sets                          | Frequencies, visited positions                   |
| 7  | Grid cells and in-bounds neighbors         | Maps, mazes, flood fills                         |
| 8  | Pairs and sliding windows                  | Comparing neighbors in a list                    |
| 9  | Queue                                      | Breadth-first search                             |
| 10 | Memoization                                | Recursion with repeated sub-problems             |
| 11 | Greatest common divisor, lcm, absolute value | Cycles and periods                             |
| 12 | Big integers                               | Results beyond 64 bits                           |
| 13 | Enumerate and characters                   | Indexes, character codes, digits                 |
| 14 | Capture groups                             | Structured lines such as `pos x=12,y=-4`         |
| 15 | Inclusive range                            | Ranges that include the last number              |
| 16 | Priority queue                             | Shortest paths, always take the cheapest         |

## Go

Save it as `main.go` in an empty folder and run `go run main.go`.

```go
package main

import (
    "container/heap"
    "fmt"
    "math/big"
    "regexp"
    "slices"
    "strconv"
    "strings"
)

func gcd(a, b int) int {
    for b != 0 {
        a, b = b, a%b
    }
    return a
}

// Go has no integer absolute value, math.Abs works on float64 only
func abs(n int) int {
    if n < 0 {
        return -n
    }
    return n
}

// 16 the standard library priority queue needs these five methods on a slice type
type item struct{ dist, node int }

type minHeap []item

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].dist < h[j].dist }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
    old := *h
    last := old[len(old)-1]
    *h = old[:len(old)-1]
    return last
}

func main() {
    text := "5 -3\n12 8\n\n7 7 2\n"

    // 1 lines, blocks and words
    lines := strings.Split(strings.TrimSpace(text), "\n")
    blocks := strings.Split(strings.TrimSpace(text), "\n\n")
    words := strings.Fields(lines[0])
    fmt.Println(len(lines), len(blocks), words) // 4 2 [5 -3]

    // 2 parse one integer and detect a failure
    n, err := strconv.Atoi(words[1])
    _, bad := strconv.Atoi("x")
    fmt.Println(n, err, bad != nil) // -3 <nil> true

    // 3 every integer in a text
    var nums []int
    for _, m := range regexp.MustCompile(`-?\d+`).FindAllString(text, -1) {
        v, _ := strconv.Atoi(m)
        nums = append(nums, v)
    }
    fmt.Println(nums) // [5 -3 12 8 7 7 2]

    // 4 sum, minimum and maximum
    sum := 0
    for _, v := range nums {
        sum += v
    }
    fmt.Println(sum, slices.Min(nums), slices.Max(nums), min(3, 9), max(3, 9)) // 38 -3 12 3 9

    // 5 sorting ascending, descending and by a key
    asc := slices.Clone(nums)
    slices.Sort(asc)
    desc := slices.Clone(asc)
    slices.Reverse(desc)
    byLen := []string{"ccc", "a", "bb"}
    slices.SortFunc(byLen, func(a, b string) int { return len(a) - len(b) })
    fmt.Println(asc, desc, byLen) // [-3 2 5 7 7 8 12] [12 8 7 7 5 2 -3] [a bb ccc]

    // 6 counting and sets
    counts := map[int]int{}
    seen := map[int]struct{}{}
    for _, v := range nums {
        counts[v]++
        seen[v] = struct{}{}
    }
    _, has7 := seen[7]
    _, has4 := seen[4]
    fmt.Println(counts[7], len(seen), has7, has4) // 2 6 true false

    // 7 grid cells and in-bounds neighbors
    grid := []string{"#.#", "..#"}
    dirs := [][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}
    neighbors := func(r, c int) int {
        count := 0
        for _, d := range dirs {
            nr, nc := r+d[0], c+d[1]
            if nr >= 0 && nr < len(grid) && nc >= 0 && nc < len(grid[nr]) {
                count++
            }
        }
        return count
    }
    fmt.Println(string(grid[1][2]), grid[1][2] == '#', neighbors(0, 0), neighbors(0, 1)) // # true 2 3

    // 8 pairs and sliding windows
    first := nums[:4]
    rises := 0
    for i := 1; i < len(first); i++ {
        if first[i] > first[i-1] {
            rises++
        }
    }
    var windows []int
    for i := 0; i+3 <= len(first); i++ {
        windows = append(windows, first[i]+first[i+1]+first[i+2])
    }
    fmt.Println(rises, windows) // 1 [14 17]

    // 9 queue
    queue := []int{1, 2}
    head := queue[0]
    queue = append(queue[1:], 3)
    fmt.Println(head, queue) // 1 [2 3]

    // 10 memoization
    memo := map[int]int{}
    var fib func(int) int
    fib = func(k int) int {
        if k < 2 {
            return k
        }
        if v, ok := memo[k]; ok {
            return v
        }
        memo[k] = fib(k-1) + fib(k-2)
        return memo[k]
    }
    fmt.Println(fib(50)) // 12586269025

    // 11 greatest common divisor, lcm, absolute value
    fmt.Println(gcd(12, 18), 12/gcd(12, 18)*18, abs(-4)) // 6 36 4

    // 12 big integers
    fmt.Println(new(big.Int).Lsh(big.NewInt(1), 100)) // 1267650600228229401496703205376

    // 13 enumerate and characters
    for i, w := range words {
        fmt.Println(i, w) // 0 5, then 1 -3
    }
    for _, r := range "a7" {
        fmt.Println(string(r), int(r)) // a 97, then 7 55
    }
    fmt.Println(int("7"[0] - '0')) // 7

    // 14 capture groups
    m := regexp.MustCompile(`x=(-?\d+),y=(-?\d+)`).FindStringSubmatch("pos x=12,y=-4")
    x, _ := strconv.Atoi(m[1])
    y, _ := strconv.Atoi(m[2])
    fmt.Println(x, y) // 12 -4

    // 15 inclusive range
    total := 0
    for i := 3; i <= 5; i++ {
        total += i
    }
    fmt.Println(total) // 12

    // 16 priority queue
    pq := &minHeap{}
    heap.Push(pq, item{5, 1})
    heap.Push(pq, item{2, 2})
    heap.Push(pq, item{9, 3})
    cheapest := heap.Pop(pq).(item)
    fmt.Println(cheapest.dist, pq.Len()) // 2 2
}
```

## Rust

Save it as `main.rs` and run `rustc main.rs` followed by `main`. Inside the repository, put a day's code in `src/bin/` and run it with the toolkit.

```rust
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, HashSet, VecDeque};

fn gcd(a: u64, b: u64) -> u64 {
    if b == 0 { a } else { gcd(b, a % b) }
}

fn fib(k: u64, memo: &mut HashMap<u64, u64>) -> u64 {
    if k < 2 {
        return k;
    }
    if let Some(&v) = memo.get(&k) {
        return v;
    }
    let v = fib(k - 1, memo) + fib(k - 2, memo);
    memo.insert(k, v);
    v
}

fn main() {
    let text = "5 -3\n12 8\n\n7 7 2\n";

    // 1 lines, blocks and words
    let lines: Vec<&str> = text.lines().collect();
    let blocks: Vec<&str> = text.trim().split("\n\n").collect();
    let words: Vec<&str> = lines[0].split_whitespace().collect();
    println!("{} {} {:?}", lines.len(), blocks.len(), words); // 4 2 ["5", "-3"]

    // 2 parse one integer and detect a failure
    let n: i32 = words[1].parse().unwrap();
    println!("{} {}", n, "x".parse::<i32>().is_err()); // -3 true

    // 3 every integer in a text, the standard library has no regex
    let nums: Vec<i64> = text
        .split(|c: char| !(c.is_ascii_digit() || c == '-'))
        .filter_map(|s| s.parse().ok())
        .collect();
    println!("{:?}", nums); // [5, -3, 12, 8, 7, 7, 2]

    // 4 sum, minimum and maximum
    let sum: i64 = nums.iter().sum();
    let lo = nums.iter().min().unwrap();
    let hi = nums.iter().max().unwrap();
    println!("{} {} {} {} {}", sum, lo, hi, 3i64.min(9), 3i64.max(9)); // 38 -3 12 3 9

    // 5 sorting ascending, descending and by a key
    let mut asc = nums.clone();
    asc.sort();
    let mut desc = asc.clone();
    desc.reverse();
    let mut by_len = vec!["ccc", "a", "bb"];
    by_len.sort_by_key(|w| w.len());
    println!("{:?} {:?} {:?}", asc, desc, by_len); // [-3, 2, 5, 7, 7, 8, 12] [12, 8, 7, 7, 5, 2, -3] ["a", "bb", "ccc"]

    // 6 counting and sets
    let mut counts: HashMap<i64, usize> = HashMap::new();
    let mut seen: HashSet<i64> = HashSet::new();
    for &v in &nums {
        *counts.entry(v).or_insert(0) += 1;
        seen.insert(v);
    }
    println!("{} {} {} {}", counts[&7], seen.len(), seen.contains(&7), seen.contains(&4)); // 2 6 true false

    // 7 grid cells and in-bounds neighbors
    let grid: Vec<&[u8]> = ["#.#", "..#"].iter().map(|row| row.as_bytes()).collect();
    let dirs: [(isize, isize); 4] = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    let neighbors = |r: usize, c: usize| {
        dirs.iter()
            .filter_map(|&(dr, dc)| Some((r.checked_add_signed(dr)?, c.checked_add_signed(dc)?)))
            .filter(|&(nr, nc)| nr < grid.len() && nc < grid[nr].len())
            .count()
    };
    println!("{} {} {} {}", grid[1][2] as char, grid[1][2] == b'#', neighbors(0, 0), neighbors(0, 1)); // # true 2 3

    // 8 pairs and sliding windows
    let first = &nums[..4];
    let rises = first.windows(2).filter(|w| w[1] > w[0]).count();
    let sums: Vec<i64> = first.windows(3).map(|w| w.iter().sum()).collect();
    println!("{} {:?}", rises, sums); // 1 [14, 17]

    // 9 queue
    let mut queue = VecDeque::from([1, 2]);
    let head = queue.pop_front().unwrap();
    queue.push_back(3);
    println!("{} {:?}", head, queue); // 1 [2, 3]

    // 10 memoization
    let mut memo = HashMap::new();
    println!("{}", fib(50, &mut memo)); // 12586269025

    // 11 greatest common divisor, lcm, absolute value
    println!("{} {} {}", gcd(12, 18), 12 / gcd(12, 18) * 18, (-4i64).abs()); // 6 36 4

    // 12 big integers, u128 holds up to about 3.4e38 and a bigger value needs a crate
    println!("{}", 1u128 << 100); // 1267650600228229401496703205376

    // 13 enumerate and characters
    for (i, w) in words.iter().enumerate() {
        println!("{} {}", i, w); // 0 5, then 1 -3
    }
    for ch in "a7".chars() {
        println!("{} {}", ch, ch as u32); // a 97, then 7 55
    }
    println!("{}", '7'.to_digit(10).unwrap()); // 7

    // 14 capture groups, split_once covers a simple pattern
    let (x, y) = "pos x=12,y=-4".split_once("x=").unwrap().1.split_once(",y=").unwrap();
    let (x, y): (i64, i64) = (x.parse().unwrap(), y.parse().unwrap());
    println!("{} {}", x, y); // 12 -4

    // 15 inclusive range
    println!("{}", (3..=5).sum::<i32>()); // 12

    // 16 priority queue, BinaryHeap pops the largest, so wrap the cost in Reverse
    let mut pq = BinaryHeap::new();
    pq.push(Reverse((5, 1)));
    pq.push(Reverse((2, 2)));
    pq.push(Reverse((9, 3)));
    let Reverse((dist, _node)) = pq.pop().unwrap();
    println!("{} {}", dist, pq.len()); // 2 2
}
```

## Python

Save it as `toolbox.py` and run it with the project's interpreter, for example `python toolbox.py` from the `python` folder.

```python
import re
from collections import Counter, deque
from functools import cache
from heapq import heappop, heappush
from itertools import pairwise
from math import gcd, lcm

text = "5 -3\n12 8\n\n7 7 2\n"

# 1 lines, blocks and words
lines = text.strip().split("\n")
blocks = text.strip().split("\n\n")
words = lines[0].split()
print(len(lines), len(blocks), words)  # 4 2 ['5', '-3']

# 2 parse one integer and detect a failure
n = int(words[1])
try:
    int("x")
except ValueError:
    print(n, "x is not a number")  # -3 x is not a number

# 3 every integer in a text
nums = [int(m) for m in re.findall(r"-?\d+", text)]
print(nums)  # [5, -3, 12, 8, 7, 7, 2]

# 4 sum, minimum and maximum
print(sum(nums), min(nums), max(nums), min(3, 9), max(3, 9))  # 38 -3 12 3 9

# 5 sorting ascending, descending and by a key
print(sorted(nums), sorted(nums, reverse=True), sorted(["ccc", "a", "bb"], key=len))
# [-3, 2, 5, 7, 7, 8, 12] [12, 8, 7, 7, 5, 2, -3] ['a', 'bb', 'ccc']

# 6 counting and sets
counts = Counter(nums)
seen = set(nums)
print(counts[7], len(seen), 7 in seen, 4 in seen)  # 2 6 True False

# 7 grid cells and in-bounds neighbors
grid = ["#.#", "..#"]
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def neighbors(r, c):
    return sum(1 for dr, dc in dirs if 0 <= r + dr < len(grid) and 0 <= c + dc < len(grid[r + dr]))


print(grid[1][2], grid[1][2] == "#", neighbors(0, 0), neighbors(0, 1))  # # True 2 3

# 8 pairs and sliding windows
first = nums[:4]
rises = sum(1 for a, b in pairwise(first) if b > a)
windows = [sum(first[i : i + 3]) for i in range(len(first) - 2)]
print(rises, windows)  # 1 [14, 17]

# 9 queue
queue = deque([1, 2])
head = queue.popleft()
queue.append(3)
print(head, list(queue))  # 1 [2, 3]


# 10 memoization
@cache
def fib(k):
    return k if k < 2 else fib(k - 1) + fib(k - 2)


print(fib(50))  # 12586269025

# 11 greatest common divisor, lcm, absolute value
print(gcd(12, 18), lcm(12, 18), abs(-4))  # 6 36 4

# 12 big integers, int has no limit
print(1 << 100)  # 1267650600228229401496703205376

# 13 enumerate and characters
for i, w in enumerate(words):
    print(i, w)  # 0 5, then 1 -3
for ch in "a7":
    print(ch, ord(ch))  # a 97, then 7 55
print(int("7"))  # 7

# 14 capture groups
match = re.search(r"x=(-?\d+),y=(-?\d+)", "pos x=12,y=-4")
assert match is not None
print(int(match[1]), int(match[2]))  # 12 -4

# 15 inclusive range
print(sum(range(3, 6)))  # 12

# 16 priority queue
pq = []
heappush(pq, (5, 1))
heappush(pq, (2, 2))
heappush(pq, (9, 3))
dist, _node = heappop(pq)
print(dist, len(pq))  # 2 2
```

## TypeScript

Save it as `toolbox.ts` and run it with `node toolbox.ts`. Node strips the types without checking them. The repository's `web/tsconfig.json` turns on `strict` and `noUncheckedIndexedAccess`, so `xs[i]` has the type `T` or `undefined` and these snippets use `!` where the index is known to be valid.

```typescript
const text = "5 -3\n12 8\n\n7 7 2\n";

// 1 lines, blocks and words
const lines = text.trim().split("\n");
const blocks = text.trim().split("\n\n");
const words = lines[0]!.split(/\s+/);
console.log(lines.length, blocks.length, words); // 4 2 [ '5', '-3' ]

// 2 parse one integer and detect a failure
const n = Number(words[1]);
console.log(n, Number.isNaN(Number("x"))); // -3 true

// 3 every integer in a text
const nums = (text.match(/-?\d+/g) ?? []).map(Number);
console.log(nums); // [ 5, -3, 12, 8, 7, 7, 2 ]

// 4 sum, minimum and maximum
const sum = nums.reduce((a, b) => a + b, 0);
console.log(sum, Math.min(...nums), Math.max(...nums), Math.min(3, 9), Math.max(3, 9)); // 38 -3 12 3 9

// 5 sorting ascending, descending and by a key, sort() works in place and needs a comparator for numbers
const asc = [...nums].sort((a, b) => a - b);
const desc = [...nums].sort((a, b) => b - a);
const byLen = ["ccc", "a", "bb"].sort((a, b) => a.length - b.length);
console.log(asc, desc, byLen); // [ -3, 2, 5, 7, 7, 8, 12 ] [ 12, 8, 7, 7, 5, 2, -3 ] [ 'a', 'bb', 'ccc' ]

// 6 counting and sets
const counts = new Map<number, number>();
const seen = new Set<number>();
for (const v of nums) {
  counts.set(v, (counts.get(v) ?? 0) + 1);
  seen.add(v);
}
console.log(counts.get(7), seen.size, seen.has(7), seen.has(4)); // 2 6 true false

// 7 grid cells and in-bounds neighbors
const grid = ["#.#", "..#"];
const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const neighbors = (r: number, c: number): number =>
  dirs.filter(([dr, dc]) => grid[r + dr]?.[c + dc] !== undefined).length;
console.log(grid[1]![2], grid[1]![2] === "#", neighbors(0, 0), neighbors(0, 1)); // # true 2 3

// 8 pairs and sliding windows
const first = nums.slice(0, 4);
const rises = first.slice(1).filter((v, i) => v > first[i]!).length;
const windows = first.slice(0, -2).map((a, i) => a + first[i + 1]! + first[i + 2]!);
console.log(rises, windows); // 1 [ 14, 17 ]

// 9 queue, shift() is slow on a long array, so keep a head index in a big search
const queue = [1, 2];
const head = queue.shift();
queue.push(3);
console.log(head, queue); // 1 [ 2, 3 ]

// 10 memoization
const memo = new Map<number, number>();
function fib(k: number): number {
  if (k < 2) return k;
  const hit = memo.get(k);
  if (hit !== undefined) return hit;
  const v = fib(k - 1) + fib(k - 2);
  memo.set(k, v);
  return v;
}
console.log(fib(50)); // 12586269025

// 11 greatest common divisor, lcm, absolute value
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
console.log(gcd(12, 18), (12 / gcd(12, 18)) * 18, Math.abs(-4)); // 6 36 4

// 12 big integers, a bigint literal ends in n and does not mix with number
console.log(1n << 100n); // 1267650600228229401496703205376n

// 13 enumerate and characters
words.forEach((w, i) => console.log(i, w)); // 0 5, then 1 -3
for (const ch of "a7") console.log(ch, ch.codePointAt(0)); // a 97, then 7 55
console.log(Number("7")); // 7

// 14 capture groups
const m = "pos x=12,y=-4".match(/x=(-?\d+),y=(-?\d+)/);
console.log(Number(m?.[1]), Number(m?.[2])); // 12 -4

// 15 inclusive range
let total = 0;
for (let i = 3; i <= 5; i++) total += i;
console.log(total); // 12

// 16 priority queue, nothing is built in, so sorting after each push is enough for a small search
const pq: [number, number][] = [];
pq.push([5, 1], [2, 2], [9, 3]);
pq.sort((a, b) => a[0] - b[0]);
const [dist] = pq.shift()!;
console.log(dist, pq.length); // 2 2
```
