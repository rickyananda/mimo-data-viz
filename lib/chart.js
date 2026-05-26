class ChartBuilder {
  build(spec, data, theme = 'dark') {
    const themes = {
      dark: { bg: '#1a1a2e', text: '#e0e0e0', grid: '#333', colors: ['#00d2ff','#7b2ff7','#ff6b6b','#feca57','#48dbfb'] },
      light: { bg: '#ffffff', text: '#333333', grid: '#eee', colors: ['#4a90d9','#e74c3c','#2ecc71','#f39c12','#9b59b6'] },
      corporate: { bg: '#f8f9fa', text: '#2c3e50', grid: '#ddd', colors: ['#2c3e50','#e74c3c','#3498db','#1abc9c','#f39c12'] },
      neon: { bg: '#0a0a0a', text: '#00ff88', grid: '#1a1a1a', colors: ['#00ff88','#ff00ff','#00ffff','#ffff00','#ff4444'] }
    };

    const t = themes[theme] || themes.dark;
    const processedData = this.processData(spec, data);

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${spec.title}</title>
<style>
  body { margin:0; padding:20px; background:${t.bg}; color:${t.text}; font-family:'Segoe UI',monospace; }
  #chart { width:100%; max-width:900px; margin:0 auto; }
  h1 { text-align:center; font-size:24px; margin-bottom:5px; }
  h2 { text-align:center; font-size:14px; opacity:0.6; margin-top:0; }
  .tooltip { position:absolute; background:rgba(0,0,0,0.8); color:#fff; padding:8px 12px; border-radius:4px; font-size:12px; pointer-events:none; }
  .bar:hover { opacity:0.8; }
</style>
</head>
<body>
<h1>${spec.title}</h1>
${spec.subtitle ? `<h2>${spec.subtitle}</h2>` : ''}
<div id="chart"></div>
<script src="https://d3js.org/d3.v7.min.js"></script>
<script>
const data = ${JSON.stringify(processedData)};
const colors = ${JSON.stringify(t.colors)};
const gridColor = "${t.grid}";
const textColor = "${t.text}";

const margin = {top:40, right:30, bottom:60, left:60};
const width = 860 - margin.left - margin.right;
const height = 450 - margin.top - margin.bottom;

const svg = d3.select("#chart").append("svg")
  .attr("width", width + margin.left + margin.right)
  .attr("height", height + margin.top + margin.bottom)
  .append("g")
  .attr("transform", "translate("+margin.left+","+margin.top+")");

// Grid
svg.append("g").attr("class","grid")
  .selectAll("line").data(data).enter()
  .append("line")
  .attr("x1", d => x(d.label)).attr("x2", d => x(d.label))
  .attr("y1", 0).attr("y2", height)
  .attr("stroke", gridColor).attr("stroke-dasharray","2,2");

const x = d3.scaleBand().domain(data.map(d=>d.label)).range([0,width]).padding(0.3);
const y = d3.scaleLinear().domain([0, d3.max(data,d=>d.value)*1.1]).range([height,0]);

// Axes
svg.append("g").attr("transform","translate(0,"+height+")")
  .call(d3.axisBottom(x)).selectAll("text")
  .attr("fill",textColor).attr("transform","rotate(-30)").style("text-anchor","end");
svg.append("g").call(d3.axisLeft(y))
  .selectAll("text").attr("fill",textColor);

// Bars
svg.selectAll(".bar").data(data).enter()
  .append("rect").attr("class","bar")
  .attr("x", d=>x(d.label)).attr("y", d=>y(d.value))
  .attr("width", x.bandwidth()).attr("height", d=>height-y(d.value))
  .attr("fill", (d,i)=>colors[i%colors.length])
  .attr("rx",3);

// Values
svg.selectAll(".val").data(data).enter()
  .append("text")
  .attr("x", d=>x(d.label)+x.bandwidth()/2)
  .attr("y", d=>y(d.value)-5)
  .attr("text-anchor","middle").attr("fill",textColor).attr("font-size","11px")
  .text(d=>d.value.toLocaleString());
</script>
</body>
</html>`;
  }

  processData(spec, data) {
    const rows = data.rows;
    const xCol = spec.x;
    const yCol = spec.y;

    // Group and aggregate
    const groups = {};
    for (const row of rows) {
      const key = String(row[xCol] || 'Unknown');
      const val = Number(row[yCol]) || 0;
      if (!groups[key]) groups[key] = 0;
      groups[key] += val;
    }

    let processed = Object.entries(groups).map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }));

    // Sort
    if (spec.sort === 'desc') processed.sort((a, b) => b.value - a.value);
    else if (spec.sort === 'asc') processed.sort((a, b) => a.value - b.value);

    // Limit
    if (spec.limit) processed = processed.slice(0, spec.limit);

    return processed;
  }
}

module.exports = ChartBuilder;
