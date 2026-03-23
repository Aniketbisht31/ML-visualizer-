/**
 * Basic Decision Tree for 2D Classification
 */

export class DecisionTree {
    constructor(data) {
        this.data = data;
        this.maxDepth = 5;
        this.root = null;
        this.nodes = []; // Flat list of nodes for step-by-step visualization
        this.epoch = 0;
        this.isBuilt = false;
    }

    setParameters(params) {
        if (params.depth) this.maxDepth = parseInt(params.depth);
    }

    reset() {
        this.root = null;
        this.nodes = [];
        this.epoch = 0;
        this.isBuilt = false;
    }

    step() {
        if (this.isBuilt) return this.getState();
        
        // Build the tree step-by-step
        // For simplicity, we'll just build it all at once for now but track nodes
        this.root = this.buildTree(this.data, 0, { xmin: 0, xmax: 100, ymin: 0, ymax: 100 });
        this.isBuilt = true;
        this.epoch = 1;
        
        return this.getState();
    }

    buildTree(data, depth, bounds) {
        if (data.length === 0) return null;

        // Calculate majority class
        const counts = [0, 0];
        data.forEach(p => counts[p.label]++);
        const majorityClass = counts[1] > counts[0] ? 1 : 0;
        const impurity = this.calculateGini(data);

        const node = {
            depth,
            bounds,
            majorityClass,
            impurity,
            isLeaf: true
        };

        this.nodes.push(node);

        if (depth >= this.maxDepth || impurity === 0) {
            return node;
        }

        const bestSplit = this.findBestSplit(data);
        if (!bestSplit) return node;

        node.isLeaf = false;
        node.splitFeature = bestSplit.feature;
        node.splitValue = bestSplit.value;

        // Split data and bounds
        let leftData, rightData, leftBounds, rightBounds;
        if (bestSplit.feature === 'x') {
            leftData = data.filter(p => p.x < bestSplit.value);
            rightData = data.filter(p => p.x >= bestSplit.value);
            leftBounds = { ...bounds, xmax: bestSplit.value };
            rightBounds = { ...bounds, xmin: bestSplit.value };
        } else {
            leftData = data.filter(p => p.y < bestSplit.value);
            rightData = data.filter(p => p.y >= bestSplit.value);
            leftBounds = { ...bounds, ymax: bestSplit.value };
            rightBounds = { ...bounds, ymin: bestSplit.value };
        }

        node.left = this.buildTree(leftData, depth + 1, leftBounds);
        node.right = this.buildTree(rightData, depth + 1, rightBounds);

        return node;
    }

    findBestSplit(data) {
        let bestGini = Infinity;
        let bestSplit = null;

        const features = ['x', 'y'];
        for (const feature of features) {
            const values = [...new Set(data.map(p => p[feature]))].sort((a, b) => a - b);
            for (let i = 0; i < values.length - 1; i++) {
                const threshold = (values[i] + values[i+1]) / 2;
                const left = data.filter(p => p[feature] < threshold);
                const right = data.filter(p => p[feature] >= threshold);
                
                const gini = (left.length * this.calculateGini(left) + right.length * this.calculateGini(right)) / data.length;
                if (gini < bestGini) {
                    bestGini = gini;
                    bestSplit = { feature, value: threshold };
                }
            }
        }
        return bestSplit;
    }

    calculateGini(data) {
        if (data.length === 0) return 0;
        const counts = [0, 0];
        data.forEach(p => counts[p.label]++);
        const p0 = counts[0] / data.length;
        const p1 = counts[1] / data.length;
        return 1 - (p0 * p0 + p1 * p1);
    }

    getState() {
        return {
            root: this.root,
            nodes: this.nodes,
            epoch: this.epoch,
            isBuilt: this.isBuilt
        };
    }
}
