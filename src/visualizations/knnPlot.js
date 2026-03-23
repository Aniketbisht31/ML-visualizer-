/**
 * KNN Visualization
 */

export class KNNPlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
        this.gridSize = 25; // number of cells per axis
    }

    render(data, state, algo) {
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        // Draw Decision Surface
        const gridData = [];
        const step = 100 / (this.gridSize - 1);
        
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const gx = i * step;
                const gy = j * step;
                const prediction = algo.predict(gx, gy);
                gridData.push({ x: gx, y: gy, label: prediction.label });
            }
        }

        const cells = this.svg.selectAll(".knn-cell").data(gridData);
        
        const cellWidth = (this.width - this.margin.left - this.margin.right) / (this.gridSize - 1);
        const cellHeight = (this.height - this.margin.top - this.margin.bottom) / (this.gridSize - 1);

        cells.enter()
            .append("rect")
            .attr("class", "knn-cell")
            .merge(cells)
            .attr("x", d => x(d.x) - cellWidth/2)
            .attr("y", d => y(d.y) - cellHeight/2)
            .attr("width", cellWidth)
            .attr("height", cellHeight)
            .attr("fill", d => d.label === 1 ? "#bc8cff" : "#58a6ff")
            .attr("opacity", 0.15)
            .attr("stroke", "none");

        cells.exit().remove();
        
        // Move dots to front
        this.svg.selectAll(".dot").raise();
        
        this.updateStats(state);
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>K-Neighbors: ${state.k}</div>
                <div>Points: ${state.epoch > 0 ? 'Classified' : 'Ready'}</div>
                <div style="font-size: 0.7rem; margin-top: 5px; color: #8b949e">Showing Decision Surface</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".knn-cell").remove();
    }
}
