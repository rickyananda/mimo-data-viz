const axios = require('axios');

class MiMoEngine {
  constructor() {
    this.apiKey = process.env.MIMO_API_KEY;
    this.baseUrl = process.env.MIMO_API_URL || 'https://api.xiaomimimo.com/v1';
    this.model = process.env.MIMO_MODEL || 'mimo-v2.5-pro';
  }

  async generateChartSpec(data, prompt, theme) {
    if (!this.apiKey) {
      return this.fallbackSpec(data, prompt, theme);
    }

    const systemPrompt = `You are a data visualization expert. Given data columns and user request, output a chart specification.

Available chart types: bar, line, pie, scatter, area, heatmap, treemap, radar, doughnut, bubble

Output JSON:
{
  "type": "chart_type",
  "x": "column_name",
  "y": "column_name",
  "groupBy": "column_name or null",
  "title": "Chart Title",
  "subtitle": "optional subtitle",
  "aggregation": "sum|avg|count|min|max|none",
  "sort": "asc|desc|none",
  "limit": null or number
}`;

    const userPrompt = `Data columns: ${data.columns.join(', ')}
Sample row: ${JSON.stringify(data.rows[0])}
Total rows: ${data.rows.length}

User request: ${prompt}`;

    try {
      const response = await axios.post(`${this.baseUrl}/chat/completions`, {
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.1,
        max_tokens: 500
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const content = response.data.choices[0].message.content;
      return JSON.parse(content);
    } catch (err) {
      console.warn(`⚠️ MiMo API unavailable, using fallback`);
      return this.fallbackSpec(data, prompt, theme);
    }
  }

  fallbackSpec(data, prompt, theme) {
    const columns = data.columns;
    const promptLower = prompt.toLowerCase();

    // Detect chart type from prompt
    let type = 'bar';
    if (promptLower.includes('trend') || promptLower.includes('over time') || promptLower.includes('line')) type = 'line';
    else if (promptLower.includes('pie') || promptLower.includes('proportion') || promptLower.includes('share')) type = 'pie';
    else if (promptLower.includes('scatter') || promptLower.includes('correlation')) type = 'scatter';
    else if (promptLower.includes('area')) type = 'area';
    else if (promptLower.includes('heatmap') || promptLower.includes('heat')) type = 'heatmap';

    // Find best x/y columns
    const numericCols = [];
    const dateCols = [];
    const catCols = [];

    for (const col of columns) {
      const sample = data.rows[0]?.[col];
      if (typeof sample === 'number' || !isNaN(Number(sample))) {
        numericCols.push(col);
      } else if (/date|time|year|month|day/i.test(col)) {
        dateCols.push(col);
      } else {
        catCols.push(col);
      }
    }

    const x = dateCols[0] || catCols[0] || columns[0];
    const y = numericCols[0] || columns[1] || columns[0];

    return {
      type,
      x,
      y,
      groupBy: catCols.length > 1 ? catCols[1] : null,
      title: `${y} by ${x}`,
      subtitle: `Based on ${data.rows.length} records`,
      aggregation: 'sum',
      sort: 'desc',
      limit: null
    };
  }
}

module.exports = MiMoEngine;
