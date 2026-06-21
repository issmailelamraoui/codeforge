/** Short, collision-resistant id generator (good enough for local node ids). */
export function uid(prefix = 'n'): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}_${time}${rand}`;
}
