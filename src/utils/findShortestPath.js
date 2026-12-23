class MinHeap {
    items = [];

    isBefore(first, second) {
        return (
            first.priority < second.priority ||
            (first.priority === second.priority && first.distance > second.distance)
        );
    }

    push(item) {
        this.items.push(item);
        let index = this.items.length - 1;

        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            if (!this.isBefore(item, this.items[parentIndex])) break;
            this.items[index] = this.items[parentIndex];
            index = parentIndex;
        }

        this.items[index] = item;
    }

    pop() {
        if (this.items.length === 0) return undefined;

        const first = this.items[0];
        const last = this.items.pop();
        if (this.items.length === 0) return first;
        this.items[0] = last;

        let index = 0;
        while (true) {
            const leftIndex = index * 2 + 1;
            const rightIndex = leftIndex + 1;
            let smallestIndex = index;

            if (
                leftIndex < this.items.length &&
                this.isBefore(this.items[leftIndex], this.items[smallestIndex])
            ) {
                smallestIndex = leftIndex;
            }
            if (
                rightIndex < this.items.length &&
                this.isBefore(this.items[rightIndex], this.items[smallestIndex])
            ) {
                smallestIndex = rightIndex;
            }
            if (smallestIndex === index) break;

            [this.items[index], this.items[smallestIndex]] = [
                this.items[smallestIndex],
                this.items[index],
            ];
            index = smallestIndex;
        }

        return first;
    }

    get size() {
        return this.items.length;
    }
}

export default function findShortestPath(size, obstacles, start, goal) {
    const startedAt = performance.now();
    const cellCount = size * size;
    const distances = new Float64Array(cellCount).fill(Infinity);
    const parents = new Int32Array(cellCount).fill(-1);
    const closed = new Uint8Array(cellCount);
    const frontier = new MinHeap();
    const goalRow = Math.floor(goal / size);
    const goalColumn = goal % size;
    let explored = 0;

    const heuristic = (index) =>
        Math.abs(Math.floor(index / size) - goalRow) +
        Math.abs((index % size) - goalColumn);

    distances[start] = 0;
    frontier.push({ index: start, distance: 0, priority: heuristic(start) });

    while (frontier.size > 0) {
        const current = frontier.pop();
        if (closed[current.index]) continue;

        closed[current.index] = 1;
        explored += 1;

        if (current.index === goal) {
            const path = [];
            for (let cell = goal; cell !== -1; cell = parents[cell]) {
                path.push(cell);
                if (cell === start) break;
            }

            return {
                path: path.reverse(),
                explored,
                durationMs: performance.now() - startedAt,
            };
        }

        const row = Math.floor(current.index / size);
        const column = current.index % size;
        const neighbors = [];
        if (row > 0) neighbors.push(current.index - size);
        if (row < size - 1) neighbors.push(current.index + size);
        if (column > 0) neighbors.push(current.index - 1);
        if (column < size - 1) neighbors.push(current.index + 1);

        for (const neighbor of neighbors) {
            if (obstacles.has(neighbor) || closed[neighbor]) continue;

            const tentativeDistance = distances[current.index] + 1;
            if (tentativeDistance >= distances[neighbor]) continue;

            distances[neighbor] = tentativeDistance;
            parents[neighbor] = current.index;
            frontier.push({
                index: neighbor,
                distance: tentativeDistance,
                priority: tentativeDistance + heuristic(neighbor),
            });
        }
    }

    return {
        path: [],
        explored,
        durationMs: performance.now() - startedAt,
    };
}
