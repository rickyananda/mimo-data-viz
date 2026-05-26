const fs = require('fs');
const path = require('path');
const { parse: csvParse } = require('csv-parse/sync');

class DataParser {
  async parse(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const content = fs.readFileSync(filePath, 'utf-8');

    switch (ext) {
      case '.csv':
        return this.parseCSV(content);
      case '.json':
        return this.parseJSON(content);
      case '.xlsx':
        return this.parseXLSX(filePath);
      default:
        throw new Error(`Unsupported format: ${ext}`);
    }
  }

  parseCSV(content) {
    const records = csvParse(content, { columns: true, skip_empty_lines: true });
    return {
      rows: records,
      columns: Object.keys(records[0] || {}),
      type: 'tabular'
    };
  }

  parseJSON(content) {
    const data = JSON.parse(content);
    const rows = Array.isArray(data) ? data : data.data || data.records || [data];
    return {
      rows,
      columns: Object.keys(rows[0] || {}),
      type: 'tabular'
    };
  }

  parseXLSX(filePath) {
    const XLSX = require('xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);
    return {
      rows,
      columns: Object.keys(rows[0] || {}),
      type: 'tabular'
    };
  }

  async fromDatabase(dbUrl, prompt) {
    // Placeholder — would connect to DB and run query
    throw new Error('Database support requires pg/mysql driver. Install with: npm install pg');
  }
}

module.exports = DataParser;
