/**
 * Linear SVM (Hard Margin using Subgradient Descent)
 */
import { MathUtils } from '../utils/math.js';

export class SVM {
    constructor(data) {
        this.data = data;
        this.w = [0, 0];
        this.b = 0;
        this.lr = 0.01;
        this.lambda = 0.01; // Regularization parameter
        this.epoch = 0;
        this.history = [];
    }

    setParameters(params) {
        if (params.lr) this.lr = parseFloat(params.lr);
        if (params.lambda) this.lambda = parseFloat(params.lambda);
    }

    reset() {
        this.w = [Math.random() * 0.1 - 0.05, Math.random() * 0.1 - 0.05];
        this.b = 0;
        this.epoch = 0;
        this.history = [];
    }

    step() {
        if (this.data.length === 0) return this.getState();

        const m = this.data.length;
        // Linear SVM uses labels -1 and 1
        // Maximize margin: min (1/2)||w||^2 subject to y_i(w*x + b) >= 1
        
        // We use subgradient descent on hinge loss: min (lambda/2)||w||^2 + (1/m)sum(max(0, 1 - y_i(w*x + b)))
        
        for (let i = 0; i < m; i++) {
            const p = this.data[i];
            const x = [p.x / 100, p.y / 100];
            const y = p.label === 1 ? 1 : -1;
            
            const condition = y * (MathUtils.dot(this.w, x) + this.b) >= 1;
            
            if (condition) {
                // Correctly classified and outside margin
                this.w[0] -= this.lr * (2 * this.lambda * this.w[0]);
                this.w[1] -= this.lr * (2 * this.lambda * this.w[1]);
            } else {
                // Misclassified or inside margin
                this.w[0] -= this.lr * (2 * this.lambda * this.w[0] - y * x[0]);
                this.w[1] -= this.lr * (2 * this.lambda * this.w[1] - y * x[1]);
                this.b -= this.lr * (-y);
            }
        }

        this.epoch++;
        const cost = this.calculateCost();
        this.history.push(cost);

        return this.getState();
    }

    calculateCost() {
        let total = 0;
        const m = this.data.length;
        if (m === 0) return 0;

        for (let i = 0; i < m; i++) {
            const p = this.data[i];
            const x = [p.x / 100, p.y / 100];
            const y = p.label === 1 ? 1 : -1;
            total += Math.max(0, 1 - y * (MathUtils.dot(this.w, x) + this.b));
        }
        
        const reg = 0.5 * this.lambda * (this.w[0]**2 + this.w[1]**2);
        return reg + total / m;
    }

    getState() {
        // Find support vectors (points where y*(w*x+b) approx 1)
        const supportVectors = this.data.filter(p => {
            const x = [p.x / 100, p.y / 100];
            const y = p.label === 1 ? 1 : -1;
            return Math.abs(1 - y * (MathUtils.dot(this.w, x) + this.b)) < 0.1;
        });

        return {
            w: this.w,
            b: this.b,
            epoch: this.epoch,
            cost: this.history[this.history.length - 1] || 0,
            history: this.history,
            supportVectors: supportVectors
        };
    }
}
