/**
 * Logistic Regression with Gradient Descent
 */
import { MathUtils } from '../utils/math.js';

export class LogisticRegression {
    constructor(data) {
        this.data = data;
        this.w = [0, 0]; // weight for x and y
        this.b = 0; // bias
        this.lr = 0.1;
        this.history = []; // Cost history
        this.epoch = 0;
    }

    setParameters(params) {
        if (params.lr) this.lr = parseFloat(params.lr);
    }

    reset() {
        this.w = [Math.random() * 2 - 1, Math.random() * 2 - 1];
        this.b = Math.random() * 2 - 1;
        this.history = [];
        this.epoch = 0;
    }

    step() {
        if (this.data.length === 0) return this.getState();

        let dw1 = 0;
        let dw2 = 0;
        let db = 0;
        const m = this.data.length;

        for (let i = 0; i < m; i++) {
            const x1 = this.data[i].x / 100;
            const x2 = this.data[i].y / 100;
            const y = this.data[i].label; // 0 or 1
            
            const z = this.w[0] * x1 + this.w[1] * x2 + this.b;
            const h = MathUtils.sigmoid(z);
            const diff = h - y;
            
            dw1 += diff * x1;
            dw2 += diff * x2;
            db += diff;
        }

        this.w[0] -= this.lr * (dw1 / m);
        this.w[1] -= this.lr * (dw2 / m);
        this.b -= this.lr * (db / m);

        const cost = this.calculateCost();
        this.history.push(cost);
        this.epoch++;

        return this.getState();
    }

    calculateCost() {
        let totalCost = 0;
        const m = this.data.length;
        if (m === 0) return 0;

        for (let i = 0; i < m; i++) {
            const x1 = this.data[i].x / 100;
            const x2 = this.data[i].y / 100;
            const y = this.data[i].label;
            
            const z = this.w[0] * x1 + this.w[1] * x2 + this.b;
            const h = MathUtils.sigmoid(z);
            
            // Binary Cross Entropy: -[y*log(h) + (1-y)*log(1-h)]
            // Clip h to avoid log(0)
            const hp = Math.max(0.0001, Math.min(0.9999, h));
            totalCost -= (y * Math.log(hp) + (1 - y) * Math.log(1 - hp));
        }
        return totalCost / m;
    }

    getState() {
        return {
            w: this.w,
            b: this.b,
            cost: this.history[this.history.length - 1] || 0,
            epoch: this.epoch,
            history: this.history
        };
    }
}
