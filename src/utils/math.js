/**
 * Core math utilities for ML algorithms
 */

export const MathUtils = {
    /**
     * Calculate mean of an array
     */
    mean: (arr) => arr.reduce((a, b) => a + b, 0) / arr.length,

    /**
     * Standard deviation
     */
    std: (arr) => {
        const m = MathUtils.mean(arr);
        return Math.sqrt(arr.reduce((a, b) => a + Math.pow(b - m, 2), 0) / arr.length);
    },

    /**
     * Euclidean distance between two points
     */
    distance: (p1, p2) => {
        return Math.sqrt(p1.reduce((sum, val, i) => sum + Math.pow(val - p2[i], 2), 0));
    },

    /**
     * Dot product of two vectors
     */
    dot: (v1, v2) => {
        return v1.reduce((sum, val, i) => sum + val * v2[i], 0);
    },

    /**
     * Sigmoid function
     */
    sigmoid: (z) => 1 / (1 + Math.exp(-z)),

    /**
     * Random number in range
     */
    random: (min, max) => Math.random() * (max - min) + min,

    /**
     * Shuffle array
     */
    shuffle: (arr) => {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    },

    /**
     * Normalizes data (Z-score normalization)
     */
    normalize: (data) => {
        const m = MathUtils.mean(data);
        const s = MathUtils.std(data);
        return data.map(x => (x - m) / (s || 1));
    }
};
