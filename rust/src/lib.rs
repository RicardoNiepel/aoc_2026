//! Helpers shared by every day: find the data folder, read puzzle files, run one part and print its answer.

use std::fmt::Display;
use std::path::{Path, PathBuf};
use std::time::Instant;
use std::{env, fs};

/// Reads the puzzle input of `day`, runs `solve` and prints `part<N>: <answer> (<ms> ms)`.
/// A path given as the first command-line argument replaces `data/dayNN/input.txt`.
pub fn run<T: Display>(day: u32, part: u32, solve: impl Fn(&str) -> T) {
    let input = match env::args().nth(1) {
        Some(path) => read(Path::new(&path)),
        None => input(day),
    };
    let start = Instant::now();
    let answer = solve(&input);
    let ms = start.elapsed().as_secs_f64() * 1000.0;
    println!("part{part}: {answer} ({ms:.2} ms)");
}

/// Reads `data/dayNN/input.txt`.
pub fn input(day: u32) -> String {
    read(&day_dir(day).join("input.txt"))
}

/// Reads `data/dayNN/example<n>.txt`.
pub fn example(day: u32, n: u32) -> String {
    read(&day_dir(day).join(format!("example{n}.txt")))
}

fn day_dir(day: u32) -> PathBuf {
    data_dir().join(format!("day{day:02}"))
}

fn read(path: &Path) -> String {
    fs::read_to_string(path).unwrap_or_else(|e| panic!("cannot read {}: {e}", path.display()))
}

/// Walks up from the current directory until a folder that contains `data/` is found.
fn data_dir() -> PathBuf {
    let start = env::current_dir().expect("no current directory");
    let mut dir = start.clone();
    loop {
        let candidate = dir.join("data");
        if candidate.is_dir() {
            return candidate;
        }
        if !dir.pop() {
            panic!("no data/ folder found above {}", start.display());
        }
    }
}
