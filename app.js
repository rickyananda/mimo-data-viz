#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { program } = require('commander');
const DataParser = require('./lib/parser');
const MiMoEngine = require('./lib/engine');
const ChartBuilder = require('./lib/chart');

program
  .option('--data <path>', 'Input data file (CSV, JSON, XLSX)')
  .option('--db <url>', 'Database connection string')
  .option('--prompt <text>', 'Describe what you want to visualize')
  .option('--theme <name>', 'Chart theme: dark|light|corporate|neon', 'dark')
  .option('--output <path>', 'Output file', 'chart.html')
  .option('--port <number>', 'Server port for live preview', '3000')
  .parse();

const opts = program.opts();

async function main() {
  console.log('\n📊 MiMo DataViz\n');

  if (!opts.prompt) {
    console.error('Please provide --prompt describing your visualization');
    process.exit(1);
  }

  // Parse data
  const parser = new DataParser();
  let data;

  if (opts.data) {
    console.log(`📁 Loading: ${opts.data}`);
    data = await parser.parse(opts.data);
  } else if (opts.db) {
    console.log(`🗄️ Connecting to: ${opts.db}`);
    data = await parser.fromDatabase(opts.db, opts.prompt);
  } else {
    console.error('Please provide --data or --db');
    process.exit(1);
  }

  console.log(`📊 Rows: ${data.rows.length} | Columns: ${data.columns.length}`);
  console.log(`🤖 Sending to MiMo V2.5...\n`);

  // AI chart generation
  const engine = new MiMoEngine();
  const spec = await engine.generateChartSpec(data, opts.prompt, opts.theme);

  console.log(`📈 Chart type: ${spec.type}`);
  console.log(`🎨 Theme: ${opts.theme}`);

  // Build chart
  const builder = new ChartBuilder();
  const html = builder.build(spec, data, opts.theme);

  fs.writeFileSync(opts.output, html);
  console.log(`\n✅ Chart saved: ${opts.output}`);
  console.log(`🌐 Open in browser to view\n`);
}

main().catch(console.error);
