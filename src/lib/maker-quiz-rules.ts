export function suggestedSeconds(prompt: string, options: string[]) { return Math.min(40, Math.max(10, Math.ceil((prompt.length + options.join("").length) / 20))); }
export function earnedPoints(base: number, speed: number, elapsedMs: number, durationMs: number) { return base + Math.floor(speed * Math.max(0, durationMs - elapsedMs) / durationMs); }
export function quizXp(points: number) { return Math.floor(points / 90); }
