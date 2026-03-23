/**
 * K-Nearest Neighbors Algorithm
 */
import { MathUtils } from '../utils/math.js';

export class KNN {
    constructor(data) {
        this.data = data;
        this.k = 3;
        this.epoch = 0;
    }

    setParameters(params) {
        if (params.k) this.k = parseInt(params.k);
    }

    reset() {
        this.epoch = 0;
    }

    step() {
        // KNN doesn't really have training steps, so we just return state
        this.epoch = 1;
        return this.getState();
    }

    predict(x, y) {
        if (this.data.length === 0) return 0;
        
        const distances = this.data.map((p, idx) => ({
            dist: MathUtils.distance([x, y], [p.x, p.y]),
            label: p.label,
            idx
        }));

        distances.sort((a, b) => a.dist - b.dist);
        const neighbors = distances.slice(0, Math.min(this.k, distances.length));
        
        const counts = [0, 0];
        neighbors.forEach(n => counts[n.label]++);
        
        return {
            label: counts[1] > counts[0] ? 1 : 0,
            neighbors: neighbors
        };
    }

    getState() {
        return {
            k: this.k,
            epoch: this.epoch
        };
    }
}
