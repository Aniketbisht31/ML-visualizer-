/**
 * ML Visualizer Main entry point
 */

import { MathUtils } from './utils/math.js';
import { GradientDescent } from './algorithms/gradientDescent.js';
import { GradientDescentPlot } from './visualizations/gdPlot.js';
import { KMeans } from './algorithms/kmeans.js';
import { KMeansPlot } from './visualizations/kmeansPlot.js';
import { LogisticRegression } from './algorithms/logisticRegression.js';
import { LogisticRegressionPlot } from './visualizations/logisticPlot.js';
import { SVM } from './algorithms/svm.js';
import { SVMPlot } from './visualizations/svmPlot.js';
import { DecisionTree } from './algorithms/decisionTree.js';
import { DecisionTreePlot } from './visualizations/dtPlot.js';
import { KNN } from './algorithms/knn.js';
import { KNNPlot } from './visualizations/knnPlot.js';

class App {
    constructor() {
        this.algorithms = {
            'gd': { title: 'Gradient Descent (Linear Regression)', description: 'Gradient descent is an optimization algorithm used to find the minimum of a cost function. In linear regression, we use it to find the best-fitting line by iteratively updating the slope and intercept.' },
            'kmeans': { title: 'K-Means Clustering', description: 'K-Means is an unsupervised learning algorithm that groups data points into K clusters. It iteratively assigns points to the nearest cluster center and updates the centers.' },
            'logistic': { title: 'Logistic Regression', description: 'Logistic regression is used for binary classification. It uses the sigmoid function to map predicted values to probabilities between 0 and 1.' },
            'svm': { title: 'Linear SVM', description: 'Support Vector Machines find the hyperplane that maximizes the margin between two classes. Hard-margin SVM assumes the data is perfectly separable.' },
            'dt': { title: 'Decision Tree', description: 'Decision Trees split the data into branches based on feature values to make predictions. They are intuitive and can handle both classification and regression.' },
            'knn': { title: 'K-Nearest Neighbors', description: 'KNN is a simple, instance-based learning algorithm that classifies a point based on the majority class of its K nearest neighbors.' }
        };

        this.currentAlgo = 'gd';
        this.isPlaying = false;
        this.data = [];
        this.svg = d3.select("#main-plot");
        this.width = 0;
        this.height = 0;
        this.margin = { top: 40, right: 40, bottom: 40, left: 60 };
        
        this.algo = null;
        this.plot = null;
        this.animationId = null;
        this.timerId = null;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
        
        // Initial algorithm setup
        this.switchAlgorithm('gd');
        
        // Generate initial random data
        this.generateRandomData();
    }

    setupEventListeners() {
        // Algorithm navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const algo = e.target.getAttribute('data-algo');
                this.switchAlgorithm(algo);
            });
        });

        // Controls
        document.getElementById('play-pause').addEventListener('click', () => this.togglePlay());
        document.getElementById('reset').addEventListener('click', () => this.reset());
        document.getElementById('step').addEventListener('click', () => this.step());
        document.getElementById('generate-data').addEventListener('click', () => this.generateRandomData());
        document.getElementById('clear-data').addEventListener('click', () => this.clearData());

        // Plot interaction
        const svgElement = document.getElementById('main-plot');
        svgElement.addEventListener('click', (e) => {
            const rect = svgElement.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.addPoint(x, y);
        });
    }

    handleResize() {
        const container = document.getElementById('chart-container');
        this.width = container.clientWidth;
        this.height = container.clientHeight;
        this.drawBase();
    }

    drawBase() {
        this.svg.selectAll("*").remove();
        
        // Add grid lines
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        this.svg.append("g")
            .attr("class", "grid")
            .attr("transform", `translate(0,${this.height - this.margin.bottom})`)
            .call(d3.axisBottom(x).tickSize(-this.height + this.margin.top + this.margin.bottom).tickFormat(""));

        this.svg.append("g")
            .attr("class", "grid")
            .attr("transform", `translate(${this.margin.left},0)`)
            .call(d3.axisLeft(y).tickSize(-this.width + this.margin.left + this.margin.right).tickFormat(""));

        this.svg.append("g")
            .attr("transform", `translate(0,${this.height - this.margin.bottom})`)
            .call(d3.axisBottom(x));

        this.svg.append("g")
            .attr("transform", `translate(${this.margin.left},0)`)
            .call(d3.axisLeft(y));
            
        this.renderData();
    }

    switchAlgorithm(algoId) {
        this.currentAlgo = algoId;
        
        // UI Updates
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-algo') === algoId);
        });

        const algoInfo = this.algorithms[algoId];
        document.getElementById('algo-title').innerText = algoInfo.title;
        document.getElementById('algo-description').innerHTML = `<p>${algoInfo.description}</p>`;
        
        this.reset();
        
        // Initialize algorithm and plot classes
        if (algoId === 'gd') {
            this.algo = new GradientDescent(this.data);
            this.plot = new GradientDescentPlot(this.svg, this.width, this.height, this.margin);
        } else if (algoId === 'kmeans') {
            this.algo = new KMeans(this.data);
            this.plot = new KMeansPlot(this.svg, this.width, this.height, this.margin);
        } else if (algoId === 'logistic') {
            this.algo = new LogisticRegression(this.data);
            this.plot = new LogisticRegressionPlot(this.svg, this.width, this.height, this.margin);
        } else if (algoId === 'svm') {
            this.algo = new SVM(this.data);
            this.plot = new SVMPlot(this.svg, this.width, this.height, this.margin);
        } else if (algoId === 'dt') {
            this.algo = new DecisionTree(this.data);
            this.plot = new DecisionTreePlot(this.svg, this.width, this.height, this.margin);
        } else if (algoId === 'knn') {
            this.algo = new KNN(this.data);
            this.plot = new KNNPlot(this.svg, this.width, this.height, this.margin);
        } else {
            this.algo = null;
            this.plot = null;
        }
        
        if (this.algo) this.algo.reset();

        this.updateControls();
    }

    updateControls() {
        const container = document.getElementById('controls-container');
        container.innerHTML = '';
        
        // Default common controls
        this.addControl('Iteration Speed', 'speed', 50, 1, 100, 1);
        
        // Algo specific controls
        if (this.currentAlgo === 'gd' || this.currentAlgo === 'logistic' || this.currentAlgo === 'svm') {
            this.addControl('Learning Rate', 'lr', 0.01, 0.001, 0.5, 0.001);
        }
        
        if (this.currentAlgo === 'kmeans') {
             this.addControl('Clusters (K)', 'k', 3, 2, 8, 1);
        }
        
        if (this.currentAlgo === 'dt') {
             this.addControl('Max Depth', 'depth', 5, 1, 10, 1);
        }
        
        if (this.currentAlgo === 'svm') {
             this.addControl('Lambda', 'lambda', 0.01, 0.001, 0.1, 0.001);
        }
        
        if (this.currentAlgo === 'knn') {
             this.addControl('Neighbors (K)', 'k', 3, 1, 15, 1);
        }
    }

    addControl(label, id, value, min, max, step) {
        const group = document.createElement('div');
        group.className = 'control-group';
        group.innerHTML = `
            <label>${label} <span class="control-value" id="val-${id}">${value}</span></label>
            <input type="range" id="input-${id}" value="${value}" min="${min}" max="${max}" step="${step}">
        `;
        document.getElementById('controls-container').appendChild(group);
        
        document.getElementById(`input-${id}`).addEventListener('input', (e) => {
            const val = e.target.value;
            document.getElementById(`val-${id}`).innerText = val;
            if (this.algo && this.algo.setParameters) {
                this.algo.setParameters({ [id]: val });
                // If parameters change, we might need to re-render or reset
                if (this.isPlaying) {
                     // Algorithm classes might handle this internally or we reset
                } else {
                    this.step(); // Show immediate effect
                }
            }
        });
    }

    togglePlay() {
        this.isPlaying = !this.isPlaying;
        document.getElementById('play-pause').innerText = this.isPlaying ? 'Pause' : 'Play';
        if (this.isPlaying) {
            this.animate();
        }
    }

    reset() {
        this.isPlaying = false;
        document.getElementById('play-pause').innerText = 'Play';
        
        if (this.timerId) {
            clearTimeout(this.timerId);
            this.timerId = null;
        }
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        if (this.algo) {
            this.algo.reset();
            if (this.plot) this.plot.clear();
        }
        
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) statsEl.innerHTML = '';
        
        this.drawBase();
    }

    step() {
        if (this.algo && this.algo.step) {
            const state = this.algo.step();
            if (state && this.plot) {
                this.plot.render(this.data, state);
            }
        }
    }

    generateRandomData() {
        this.data.length = 0; // Clear without losing reference
        for (let i = 0; i < 50; i++) {
            this.data.push({
                x: MathUtils.random(10, 90),
                y: MathUtils.random(10, 90),
                label: Math.random() > 0.5 ? 1 : 0
            });
        }
        this.renderData();
    }

    clearData() {
        this.data.length = 0;
        this.renderData();
    }

    addPoint(screenX, screenY) {
        // Map screen to data coordinates
        const x = ((screenX - this.margin.left) / (this.width - this.margin.left - this.margin.right)) * 100;
        const y = 100 - ((screenY - this.margin.top) / (this.height - this.margin.top - this.margin.bottom)) * 100;
        
        if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
            this.data.push({ x, y, label: Math.random() > 0.5 ? 1 : 0 });
            this.renderData();
        }
    }

    renderData() {
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        const dots = this.svg.selectAll(".dot").data(this.data);
        
        dots.enter()
            .append("circle")
            .attr("class", "dot")
            .merge(dots)
            .attr("cx", d => x(d.x))
            .attr("cy", d => y(d.y))
            .attr("r", 5)
            .attr("fill", d => {
                if (this.currentAlgo === 'kmeans') return "#8b949e";
                return d.label === 1 ? "#bc8cff" : "#58a6ff";
            });

        dots.exit().remove();
        
        // If an algorithm is active, let it update the styles
        if (this.algo && this.plot && !this.isPlaying) {
            // Force a render of the current state
            const state = (this.algo.getState ? this.algo.getState() : (this.algo.history ? {...this.algo, epoch: this.algo.epoch} : null));
            if (state) this.plot.render(this.data, state);
        }
    }

    animate() {
        if (!this.isPlaying) return;
        
        if (this.algo && this.algo.step) {
            const state = this.algo.step();
            if (state && this.plot) {
                // KNN needs the algo instance for its render method to call predict()
                if (this.currentAlgo === 'knn') {
                    this.plot.render(this.data, state, this.algo);
                } else {
                    this.plot.render(this.data, state);
                }
            }
        }

        const speed = document.getElementById('input-speed')?.value || 50;
        const delay = Math.max(10, 200 - speed * 2);
        
        this.timerId = setTimeout(() => {
            this.animationId = requestAnimationFrame(() => this.animate());
        }, delay);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
