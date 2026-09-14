export type GridPoint = { column: number; row: number };

/** Deterministic PRNG, so one snake keeps its route across re-renders. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

type BlockEdge = { from: number; to: number; isHorizontal: boolean };

/**
 * Builds the route the snake follows: a closed loop that enters every cell of
 * the grid exactly once, which is what makes a finished countdown fill the
 * screen.
 *
 * The loop is grown from a random spanning tree over a grid of 2x2 blocks.
 * Every block starts as its own four-cell loop, and each edge of the tree
 * splices two loops into one by swapping a pair of links. Because the tree is
 * random, so is the route — it wanders and doubles back the way a snake does,
 * and every run lays out differently.
 *
 * Columns and rows are rounded down to even numbers, since the construction
 * works in 2x2 blocks.
 */
export function createSnakePath(
  columns: number,
  rows: number,
  seed: number,
): GridPoint[] {
  const blockColumns = Math.max(1, Math.floor(columns / 2));
  const blockRows = Math.max(1, Math.floor(rows / 2));
  const pathColumns = blockColumns * 2;
  const total = pathColumns * blockRows * 2;
  const next = new Int32Array(total);

  const corners = (block: number) => {
    const blockColumn = block % blockColumns;
    const blockRow = (block - blockColumn) / blockColumns;
    const topLeft = blockRow * 2 * pathColumns + blockColumn * 2;

    return {
      topLeft,
      topRight: topLeft + 1,
      bottomLeft: topLeft + pathColumns,
      bottomRight: topLeft + pathColumns + 1,
    };
  };

  for (let block = 0; block < blockColumns * blockRows; block += 1) {
    const { topLeft, topRight, bottomLeft, bottomRight } = corners(block);

    next[topLeft] = topRight;
    next[topRight] = bottomRight;
    next[bottomRight] = bottomLeft;
    next[bottomLeft] = topLeft;
  }

  for (const edge of createSpanningTree(blockColumns, blockRows, seed)) {
    const from = corners(edge.from);
    const to = corners(edge.to);

    if (edge.isHorizontal) {
      next[from.topRight] = to.topLeft;
      next[to.bottomLeft] = from.bottomRight;
    } else {
      next[from.bottomRight] = to.topRight;
      next[to.topLeft] = from.bottomLeft;
    }
  }

  const path: GridPoint[] = [];
  let cell = 0;

  for (let step = 0; step < total; step += 1) {
    path.push({
      column: cell % pathColumns,
      row: Math.floor(cell / pathColumns),
    });
    cell = next[cell];
  }

  return path;
}

/** Randomised depth-first spanning tree over the grid of 2x2 blocks. */
function createSpanningTree(
  blockColumns: number,
  blockRows: number,
  seed: number,
): BlockEdge[] {
  const random = createRandom(seed);
  const total = blockColumns * blockRows;
  const visited = new Uint8Array(total);
  const edges: BlockEdge[] = [];
  const stack = [Math.floor(random() * total)];

  visited[stack[0]] = 1;

  while (stack.length > 0) {
    const block = stack[stack.length - 1];
    const blockColumn = block % blockColumns;
    const options: BlockEdge[] = [];

    if (blockColumn > 0 && visited[block - 1] === 0) {
      options.push({ from: block - 1, to: block, isHorizontal: true });
    }
    if (blockColumn < blockColumns - 1 && visited[block + 1] === 0) {
      options.push({ from: block, to: block + 1, isHorizontal: true });
    }
    if (block >= blockColumns && visited[block - blockColumns] === 0) {
      options.push({
        from: block - blockColumns,
        to: block,
        isHorizontal: false,
      });
    }
    if (block + blockColumns < total && visited[block + blockColumns] === 0) {
      options.push({
        from: block,
        to: block + blockColumns,
        isHorizontal: false,
      });
    }

    if (options.length === 0) {
      stack.pop();
      continue;
    }

    const edge = options[Math.floor(random() * options.length)];
    const nextBlock = visited[edge.from] === 0 ? edge.from : edge.to;

    visited[nextBlock] = 1;
    edges.push(edge);
    stack.push(nextBlock);
  }

  return edges;
}
