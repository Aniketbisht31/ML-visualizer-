/**
 * K-Means Clustering Algorithm
 */
import { MathUtils } from '../utils/math.js';

export class KMeans {
    constructor(data) {
        this.data = data;
        this.k = 3;
        this.centroids = [];
        this.assignments = [];
        this.stepType = 'assign'; // 'assign' or 'update'
        this.converged = false;
        this.epoch = 0;
    }

    setParameters(params) {
        if (params.k) {
            this.k = parseInt(params.k);
            this.reset();
        }
    }

    reset() {
        this.converged = false;
        this.epoch = 0;
        this.stepType = 'assign';
        this.assignments = new Array(this.data.length).fill(-1);
        
        // Randomly initialize centroids from data points
        if (this.data.length >= this.k) {
            const shuffled = MathUtils.shuffle(this.data);
            this.centroids = shuffled.slice(0, this.k).map(p => ({ x: p.x, y: p.y }));
        } else {
            this.centroids = [];
            for (let i = 0; i < this.k; i++) {
                this.centroids.push({ x: MathUtils.random(10, 90), y: MathUtils.random(10, 90) });
            }
        }
    }

    step() {
        if (this.converged || this.data.length === 0) return this.getState();

        if (this.stepType === 'assign') {
            this.assignPoints();
            this.stepType = 'update';
        } else {
            const moved = this.updateCentroids();
            this.epoch++;
            if (!moved) this.converged = true;
            this.stepType = 'assign';
        }

        return this.getState();
    }

    assignPoints() {
        this.assignments = this.data.map(p => {
            let minDist = Infinity;
            let cluster = -1;
            
            this.centroids.forEach((c, i) => {
                const dist = MathUtils.distance([p.x, p.y], [c.x, c.y]);
                if (dist < minDist) {
                    minDist = dist;
                    cluster = i;
                }
            });
            return cluster;
        });
    }

    updateCentroids() {
        let moved = false;
        const tolerance = 0.1;

        for (let i = 0; i < this.k; i++) {
            const clusterPoints = this.data.filter((_, idx) => this.assignments[idx] === i);
            if (clusterPoints.length > 0) {
                const newX = MathUtils.mean(clusterPoints.map(p => p.x));
                const newY = MathUtils.mean(clusterPoints.map(p => p.y));
                
                if (Math.abs(this.centroids[i].x - newX) > tolerance || 
                    Math.abs(this.centroids[i].y - newY) > tolerance) {
                    moved = true;
                }
                
                this.centroids[i].x = newX;
                this.centroids[i].y = newY;
            }
        }
        return moved;
    }

    getState() {
        return {
            centroids: this.centroids,
            assignments: this.assignments,
            epoch: this.epoch,
            converged: this.converged,
            stepType: this.stepType
        };
    }
}
