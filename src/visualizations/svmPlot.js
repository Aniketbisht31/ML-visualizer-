/**
 * SVM Visualization
 */

export class SVMPlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
    }

    render(data, state) {
        this.drawHyperplanes(state);
        this.highlightSupportVectors(state.supportVectors);
        this.updateStats(state);
    }

    drawHyperplanes(state) {
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        const w0 = state.w[0];
        const w1 = state.w[1];
        const b = state.b;

        const getLinePoints = (offset) => {
            // w0*x/100 + w1*y/100 + b = offset
            // y = (offset - b - w0*x/100) * 100 / w1
            if (Math.abs(w1) < 0.0001) return null;
            
            const y_at_0 = (offset - b) * 100 / w1;
            const y_at_100 = (offset - b - w0) * 100 / w1;
            return [{ x: 0, y: y_at_0 }, { x: 100, y: y_at_100 }];
        };

        const drawLine = (cls, offset, color, width, dash) => {
            const points = getLinePoints(offset);
            let line = this.svg.select("." + cls);
            if (line.empty()) {
                line = this.svg.append("line").attr("class", cls);
            }

            if (points) {
                line.transition().duration(50)
                    .attr("x1", x(points[0].x))
                    .attr("y1", y(points[0].y))
                    .attr("x2", x(points[1].x))
                    .attr("y2", y(points[1].y))
                    .attr("stroke", color)
                    .attr("stroke-width", width)
                    .attr("stroke-dasharray", dash)
                    .attr("opacity", 1);
            } else {
                line.attr("opacity", 0);
            }
        };

        drawLine("svm-boundary", 0, "#bc8cff", 3, "0");
        drawLine("svm-margin-pos", 1, "#bc8cff", 1, "5,5");
        drawLine("svm-margin-neg", -1, "#bc8cff", 1, "5,5");
    }

    highlightSupportVectors(svs) {
        // We can't easily find the original data objects in D3 selection if we don't have IDs
        // But we can just draw new circles or use a selection
        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        const sv_circles = this.svg.selectAll(".sv-highlight").data(svs);
        
        sv_circles.enter()
            .append("circle")
            .attr("class", "sv-highlight")
            .attr("fill", "none")
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .attr("r", 8)
            .merge(sv_circles)
            .attr("cx", d => x(d.x))
            .attr("cy", d => y(d.y));

        sv_circles.exit().remove();
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>Epoch: ${state.epoch}</div>
                <div>Loss: ${state.cost.toFixed(6)}</div>
                <div>W1: ${state.w[0].toFixed(4)}</div>
                <div>W2: ${state.w[1].toFixed(4)}</div>
                <div>b: ${state.b.toFixed(4)}</div>
                <div>SVs: ${state.supportVectors.length}</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".svm-boundary, .svm-margin-pos, .svm-margin-neg, .sv-highlight").remove();
    }
}
