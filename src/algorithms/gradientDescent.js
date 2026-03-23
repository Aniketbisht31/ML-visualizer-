/**
 * Linear Regression with Gradient Descent
 */
import { MathUtils } from '../utils/math.js';

export class GradientDescent {
    constructor(data) {
        this.data = data;
        this.w = 0; // weight (slope)
        this.b = 0; // bias (intercept)
        this.lr = 0.01;
        this.history = []; // Cost history
        this.epoch = 0;
    }

    setParameters(params) {
        if (params.lr) this.lr = parseFloat(params.lr);
    }

    reset() {
        this.w = Math.random() * 2 - 1;
        this.b = Math.random() * 2 - 1;
        this.history = [];
        this.epoch = 0;
    }

    /**
     * One step of gradient descent
     */
    step() {
        if (this.data.length === 0) return;

        let dw = 0;
        let db = 0;
        const m = this.data.length;

        // Calculate gradients
        // Cost J = (1/2m) * sum((y_pred - y_actual)^2)
        // dJ/dw = (1/m) * sum((y_pred - y_actual) * x)
        // dJ/db = (1/m) * sum(y_pred - y_actual)

        for (let i = 0; i < m; i++) {
            const x = this.data[i].x / 100; // Normalize to 0-1 for stability
            const y = this.data[i].y / 100;
            const y_pred = this.w * x + this.b;
            const diff = y_pred - y;
            
            dw += diff * x;
            db += diff;
        }

        this.w -= this.lr * (dw / m);
        this.b -= this.lr * (db / m);

        // Record cost
        const cost = this.calculateCost();
        this.history.push(cost);
        this.epoch++;

        return { w: this.w, b: this.b, cost, epoch: this.epoch };
    }

    calculateCost() {
        let totalError = 0;
        const m = this.data.length;
        if (m === 0) return 0;

        for (let i = 0; i < m; i++) {
            const x = this.data[i].x / 100;
            const y = this.data[i].y / 100;
            const y_pred = this.w * x + this.b;
            totalError += Math.pow(y_pred - y, 2);
        }
        return totalError / (2 * m);
    }

    getPrediction(x) {
        return (this.w * (x / 100) + this.b) * 100;
    }
}
