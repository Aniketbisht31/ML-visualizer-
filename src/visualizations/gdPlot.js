/**
 * Gradient Descent Visualization
 */

export class GradientDescentPlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
        
        // Cost curve scales
        this.costScaleX = d3.scaleLinear().range([width - 220, width - 20]);
        this.costScaleY = d3.scaleLinear().range([120, 40]);
    }

    render(data, algoState) {
        this.drawRegressionLine(algoState);
        this.drawCostCurve(algoState.history);
        this.updateStats(algoState);
    }

    drawRegressionLine(state) {
        const xRange = [0, 100];
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        // Calculate line endpoints
        const y0 = state.b * 0 + state.w * 0; // x normalized is 0
        const y1 = state.b * 1 + state.w * 1; // x normalized is 1 (corresponds to 100)
        
        // Actually the formula in our class is: y_pred = w * (x/100) + b
        // So for x=0, y_pred = b. For x=100, y_pred = w + b.
        // The scale y maps [0, 100] to coordinates. Our y_pred is normalized (0-1).
        
        const lineData = [
            { x: 0, y: state.b * 100 },
            { x: 100, y: (state.w + state.b) * 100 }
        ];

        let regressionLine = this.svg.select(".regression-line");
        if (regressionLine.empty()) {
            regressionLine = this.svg.append("line")
                .attr("class", "regression-line");
        }

        regressionLine
            .transition()
            .duration(50)
            .attr("x1", x(lineData[0].x))
            .attr("y1", y(lineData[0].y))
            .attr("x2", x(lineData[1].x))
            .attr("y2", y(lineData[1].y));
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
                .text("Cost Function J(w,b)");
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
                .attr("stroke", "#bc8cff")
                .attr("stroke-width", 2);
        }

        costLine.attr("d", lineGenerator(history));
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>Epoch: ${state.epoch}</div>
                <div>Cost: ${state.cost.toFixed(6)}</div>
                <div>Slope (w): ${state.w.toFixed(4)}</div>
                <div>Intercept (b): ${state.b.toFixed(4)}</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".regression-line, .cost-plot").remove();
    }
}
