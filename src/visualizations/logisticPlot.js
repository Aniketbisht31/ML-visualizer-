/**
 * Logistic Regression Visualization
 */

export class LogisticRegressionPlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
        
        // Cost curve scales (same as GD)
        this.costScaleX = d3.scaleLinear().range([width - 220, width - 20]);
        this.costScaleY = d3.scaleLinear().range([120, 40]);
    }

    render(data, state) {
        this.drawDecisionBoundary(state);
        this.drawCostCurve(state.history);
        this.updateStats(state);
    }

    drawDecisionBoundary(state) {
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        // Boundary: w0 * x/100 + w1 * y/100 + b = 0
        // y/100 = -(w0/w1) * x/100 - b/w1
        // y = -(w0/w1) * x - (100 * b / w1)

        const w0 = state.w[0];
        const w1 = state.w[1];
        const b = state.b;

        // Find points on the line that intersect with the 0-100 box
        let points = [];
        
        if (Math.abs(w1) > 0.0001) {
            // Case 1: Line is not vertical
            const get_y = (x_val) => (-(w0 * x_val / 100) - b) / (w1 / 100);
            
            const y_at_0 = get_y(0);
            const y_at_100 = get_y(100);
            
            points.push({ x: 0, y: y_at_0 });
            points.push({ x: 100, y: y_at_100 });
        } else if (Math.abs(w0) > 0.0001) {
            // Case 2: Line is vertical (w1 = 0)
            const x_val = -100 * b / w0;
            points.push({ x: x_val, y: 0 });
            points.push({ x: x_val, y: 100 });
        }

        let boundaryLine = this.svg.select(".decision-boundary");
        if (boundaryLine.empty()) {
            boundaryLine = this.svg.append("line")
                .attr("class", "decision-boundary")
                .attr("stroke", "#bc8cff")
                .attr("stroke-width", 3)
                .attr("stroke-dasharray", "5,5");
        }

        if (points.length === 2) {
            boundaryLine
                .transition()
                .duration(50)
                .attr("x1", x(points[0].x))
                .attr("y1", y(points[0].y))
                .attr("x2", x(points[1].x))
                .attr("y2", y(points[1].y))
                .attr("opacity", 1);
        } else {
            boundaryLine.attr("opacity", 0);
        }
    }

    drawCostCurve(history) {
        if (!history || history.length < 2) return;

        let costGroup = this.svg.select(".cost-plot");
        if (costGroup.empty()) {
            costGroup = this.svg.append("g").attr("class", "cost-plot");
            costGroup.append("rect")
                .attr("x", this.width - 230)
                .attr("y", 30)
                .attr("width", 220)
                .attr("height", 110)
                .attr("fill", "rgba(13, 17, 23, 0.9)")
                .attr("rx", 6)
                .attr("stroke", "#30363d");
                
            costGroup.append("text")
                .attr("x", this.width - 220)
                .attr("y", 25)
                .attr("fill", "#8b949e")
                .attr("font-size", "10px")
                .text("Loss (Binary Cross-Entropy)");
        }

        this.costScaleX.domain([0, Math.max(10, history.length - 1)]);
        this.costScaleY.domain([0, d3.max(history) || 1]);

        const lineGenerator = d3.line()
            .x((d, i) => this.costScaleX(i))
            .y(d => this.costScaleY(d));

        let costLine = costGroup.select(".cost-line");
        if (costLine.empty()) {
            costLine = costGroup.append("path")
                .attr("class", "cost-line")
                .attr("fill", "none")
                .attr("stroke", "#58a6ff")
                .attr("stroke-width", 2);
        }

        costLine.attr("d", lineGenerator(history));
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>Epoch: ${state.epoch}</div>
                <div>Loss: ${state.cost.toFixed(6)}</div>
                <div>W1 (X): ${state.w[0].toFixed(4)}</div>
                <div>W2 (Y): ${state.w[1].toFixed(4)}</div>
                <div>Bias (b): ${state.b.toFixed(4)}</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".decision-boundary, .cost-plot").remove();
    }
}
