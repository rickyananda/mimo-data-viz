# MiMo DataViz 📊

AI-powered data visualization generator using **Xiaomi MiMo V2.5**. Describe your data in natural language and get beautiful, interactive charts instantly.

## Features

- 🗣️ **Natural Language Input** — "Show me sales by month as a bar chart"
- 📊 **Auto Chart Selection** — MiMo picks the best chart type for your data
- 🎨 **Beautiful Themes** — Dark, light, corporate, neon presets
- 📁 **Multi-format** — Supports CSV, JSON, Excel, SQL databases
- 🔗 **Export** — PNG, SVG, interactive HTML, embed code
- 🤖 **AI Insights** — MiMo explains trends, outliers, and patterns
- ⚡ **Streaming** — Real-time chart generation via WebSocket

## Quick Start

```bash
npm install
node app.js --data sales.csv --prompt "Revenue trends over time"
```

## Example

```bash
# Generate chart from CSV
node app.js --data data.csv --prompt "Show top 10 products by revenue, grouped by category"

# Generate from SQL
node app.js --db postgres://localhost/mydb --prompt "Monthly active users trend"

# Generate with specific theme
node app.js --data metrics.json --prompt "CPU usage heatmap" --theme neon
```

## Architecture

```
User Prompt → MiMo V2.5 → Chart Spec → D3.js/Chart.js → Output
     ↑                           ↓
  CSV/JSON/SQL            Interactive HTML
```

## Powered By

- [Xiaomi MiMo V2.5](https://mimo.xiaomi.com/) — AI reasoning
- [D3.js](https://d3js.org/) — Data visualization
- [Hermes Agent](https://hermes-agent.nousresearch.com/) — AI coding

## License

MIT
