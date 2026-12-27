/** Geometry for the two Indian chart styles on a 400 by 400 field. */
export interface Cell { house: number; sign: number; points: string; label: [number, number]; mark: [number, number] }

const NORTH: [string, [number, number], [number, number]][] = [
  ['200,0 300,100 200,200 100,100', [200, 88], [200, 178]], ['0,0 200,0 100,100', [100, 34], [100, 84]], ['0,0 100,100 0,200', [36, 100], [84, 104]],
  ['0,200 100,100 200,200 100,300', [92, 200], [178, 204]], ['0,200 100,300 0,400', [36, 300], [84, 304]], ['0,400 100,300 200,400', [100, 368], [100, 326]],
  ['200,400 100,300 200,200 300,300', [200, 316], [200, 230]], ['200,400 300,300 400,400', [300, 368], [300, 326]], ['400,400 300,300 400,200', [364, 300], [316, 304]],
  ['400,200 300,300 200,200 300,100', [308, 200], [222, 204]], ['400,200 300,100 400,0', [364, 100], [316, 104]], ['400,0 300,100 200,0', [300, 34], [300, 84]],
];
// fixed sign places, column then row, starting from Aries
const SOUTH: [number, number][] = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];

export function northCells(asc: number): Cell[] {
  return NORTH.map(([points, label, mark], i) => ({ house: i + 1, sign: (asc + i) % 12, points, label, mark }));
}
export function southCells(asc: number): Cell[] {
  return SOUTH.map(([c, r], sign) => {
    const x = c * 100, y = r * 100;
    return { house: ((sign - asc + 12) % 12) + 1, sign, points: `${x},${y} ${x + 100},${y} ${x + 100},${y + 100} ${x},${y + 100}`, label: [x + 50, y + 54], mark: [x + 14, y + 20] };
  });
}
