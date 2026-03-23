/**
 * Decision Tree Visualization
 */

export class DecisionTreePlot {
    constructor(svg, width, height, margin) {
        this.svg = svg;
        this.width = width;
        this.height = height;
        this.margin = margin;
    }

    render(data, state) {
        if (!state.root) return;

        const x = d3.scaleLinear().domain([0, 100]).range([this.margin.left, this.width - this.margin.right]);
        const y = d3.scaleLinear().domain([0, 100]).range([this.height - this.margin.bottom, this.margin.top]);

        // Draw Rectangles for Leaves
        const leaves = this.getLeaves(state.root);
        const rects = this.svg.selectAll(".dt-leaf").data(leaves);

        rects.enter()
            .append("rect")
            .attr("class", "dt-leaf")
            .merge(rects)
            .attr("x", d => x(d.bounds.xmin))
            .attr("y", d => y(d.bounds.ymax))
            .attr("width", d => x(d.bounds.xmax) - x(d.bounds.xmin))
            .attr("height", d => y(d.bounds.ymin) - y(d.bounds.ymax))
            .attr("fill", d => d.majorityClass === 1 ? "#bc8cff" : "#58a6ff")
            .attr("opacity", 0.15)
            .attr("stroke", "rgba(255,255,255,0.1)");

        rects.exit().remove();

        // Draw Split Lines
        const splits = this.getSplits(state.root);
        const lines = this.svg.selectAll(".dt-split").data(splits);

        lines.enter()
            .append("line")
            .attr("class", "dt-split")
            .attr("stroke", "white")
            .attr("stroke-width", 2)
            .attr("opacity", 0.5)
            .merge(lines)
            .attr("x1", d => x(d.x1))
            .attr("y1", d => y(d.y1))
            .attr("x2", d => x(d.x2))
            .attr("y2", d => y(d.y2));

        lines.exit().remove();

        // Move dots to front
        this.svg.selectAll(".dot").raise();
        
        this.updateStats(state);
    }

    getLeaves(node, leaves = []) {
        if (!node) return leaves;
        if (node.isLeaf) {
            leaves.push(node);
        } else {
            this.getLeaves(node.left, leaves);
            this.getLeaves(node.right, leaves);
        }
        return leaves;
    }

    getSplits(node, splits = []) {
        if (!node || node.isLeaf) return splits;

        if (node.splitFeature === 'x') {
            splits.push({
                x1: node.splitValue, y1: node.bounds.ymin,
                x2: node.splitValue, y2: node.bounds.ymax
            });
        } else {
            splits.push({
                x1: node.bounds.xmin, y1: node.splitValue,
                x2: node.bounds.xmax, y2: node.splitValue
            });
        }

        this.getSplits(node.left, splits);
        this.getSplits(node.right, splits);
        return splits;
    }

    updateStats(state) {
        const statsEl = document.getElementById('overlay-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div>Nodes: ${state.nodes.length}</div>
                <div>Status: ${state.isBuilt ? 'Built' : 'Building...'}</div>
            `;
        }
    }

    clear() {
        this.svg.selectAll(".dt-leaf, .dt-split").remove();
    }
}
