use aoc2026::run;

fn readings(input: &str) -> Vec<i64> {
    input
        .lines()
        .map(|line| line.trim().parse().expect("every line is a whole number"))
        .collect()
}

fn part1(input: &str) -> i64 {
    readings(input).iter().sum()
}

fn part2(input: &str) -> usize {
    readings(input)
        .windows(2)
        .filter(|pair| pair[1] > pair[0])
        .count()
}

fn main() {
    run(0, 1, part1);
    run(0, 2, part2);
}

#[cfg(test)]
mod tests {
    use super::*;
    use aoc2026::{example, input};

    #[test]
    fn part1_example() {
        assert_eq!(part1(&example(0, 1)), 170);
    }

    #[test]
    fn part2_example() {
        assert_eq!(part2(&example(0, 1)), 4);
    }

    #[test]
    fn real_input() {
        let text = input(0);
        assert_eq!(part1(&text), 7023);
        assert_eq!(part2(&text), 27);
    }
}
