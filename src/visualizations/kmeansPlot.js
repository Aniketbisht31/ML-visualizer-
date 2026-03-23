/**
 * K-Means Visualization
 */

export class KMeansPlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
        this.colors = d3.schemeTableau10;
    }

    render(data, state) {
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        // Layers
        let connectionLayer = this.svg.select(".connection-layer");
        if (connectionLayer.empty()) connectionLayer = this.svg.append("g").attr("class", "connection-layer");
        
        let centroidLayer = this.svg.select(".centroid-layer");
        if (centroidLayer.empty()) centroidLayer = this.svg.append("g").attr("class", "centroid-layer");

        // Draw Centroids
        const centroids = centroidLayer.selectAll(".centroid").data(state.centroids);
        
        centroids.enter()
            .append("path")
            .attr("class", "centroid cluster-centroid")
            .attr("d", d3.symbol().type(d3.symbolStar).size(300))
            .merge(centroids)
            .transition()
            .duration(300)
            .attr("transform", d => `translate(${x(d.x)}, ${y(d.y)})`)
            .attr("fill", (d, i) => this.colors[i % this.colors.length]);

        centroids.exit().remove();

        // Update Dots Color based on assignment
        this.svg.selectAll(".dot")
            .transition()
            .duration(300)
            .attr("fill", (d, i) => {
                const clusterIdx = state.assignments[i];
                return (clusterIdx === undefined || clusterIdx === -1) ? "#8b949e" : this.colors[clusterIdx % this.colors.length];
            })
            .attr("r", (d, i) => (state.assignments[i] !== undefined && state.assignments[i] !== -1) ? 7 : 5);

        // Draw lines from points to centroids
        const assignmentsData = state.assignments.map((cIdx, pIdx) => ({ cIdx, pIdx })).filter(d => d.cIdx !== undefined && d.cIdx !== -1);
        const connections = connectionLayer.selectAll(".point-to-centroid").data(assignmentsData);

        connections.enter()
            .append("line")
            .attr("class", "point-to-centroid")
            .attr("stroke-width", 1)
            .attr("stroke-dasharray", "2,2")
            .merge(connections)
            .attr("x1", d => x(data[d.pIdx].x))
            .attr("y1", y(data[d.pIdx].y))
            .attr("x2", d => x(state.centroids[d.cIdx].x))
            .attr("y2", y(state.centroids[d.cIdx].y))
            .attr("stroke", d => this.colors[d.cIdx % this.colors.length])
            .attr("opacity", state.stepType === 'update' ? 0.4 : 0.1);

        connections.exit().remove();

        this.updateStats(state);
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>Epoch: ${state.epoch}</div>
                <div>Status: ${state.converged ? '<span style="color:#238636">Converged</span>' : 'Iterating...'}</div>
                <div>Step: ${state.stepType === 'assign' ? 'Assigning Points' : 'Updating Centroids'}</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".centroid, .point-to-centroid").remove();
        this.svg.selectAll(".dot").attr("fill", "#58a6ff").attr("r", 5);
    }
}
