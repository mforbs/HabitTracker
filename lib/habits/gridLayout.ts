// Shared math for arranging N items into a near-square grid, and figuring
// out which corners of each cell sit on the outer edge of that grid shape
// (used to round only the true outer corners, keeping touching edges square).

export type CornerRadii = {
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
};

export function columnsForCount(count: number): number {
  return Math.max(1, Math.ceil(Math.sqrt(count)));
}

export function buildGrid<T>(items: T[], columns: number): (T | null)[][] {
  const rows = Math.ceil(items.length / columns);
  const grid: (T | null)[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: (T | null)[] = [];
    for (let c = 0; c < columns; c++) {
      row.push(items[r * columns + c] ?? null);
    }
    grid.push(row);
  }
  return grid;
}

function hasCell<T>(grid: (T | null)[][], row: number, col: number, columns: number): boolean {
  if (row < 0 || row >= grid.length || col < 0 || col >= columns) {
    return false;
  }
  return grid[row][col] != null;
}

export function cornerRadiiFor<T>(
  grid: (T | null)[][],
  row: number,
  col: number,
  columns: number,
  radius: number
): CornerRadii {
  return {
    topLeft:
      !hasCell(grid, row - 1, col, columns) && !hasCell(grid, row, col - 1, columns)
        ? radius
        : 0,
    topRight:
      !hasCell(grid, row - 1, col, columns) && !hasCell(grid, row, col + 1, columns)
        ? radius
        : 0,
    bottomLeft:
      !hasCell(grid, row + 1, col, columns) && !hasCell(grid, row, col - 1, columns)
        ? radius
        : 0,
    bottomRight:
      !hasCell(grid, row + 1, col, columns) && !hasCell(grid, row, col + 1, columns)
        ? radius
        : 0,
  };
}
