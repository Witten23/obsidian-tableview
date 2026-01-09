# TableView Enhanced

Enhanced table view plugin for Obsidian with multiple visualization modes: table, chart, calendar and kanban.

## Features

- 📊 **Table View**: Enhanced table display with sorting, filtering, and grouping
- 📈 **Chart View**: Visualize data with bar charts, line charts, pie charts, and more
- 📅 **Calendar View**: Display date-based data in a calendar layout
- 📋 **Kanban View**: Organize data in kanban boards (coming soon)

## Installation

### Manual Installation

1. Download the latest release from GitHub
2. Extract the files to your vault's `.obsidian/plugins/obsidian-tableview/` directory
3. Reload Obsidian
4. Enable the plugin in Settings → Community Plugins

### For Development

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start compilation in watch mode
4. Copy `main.js`, `manifest.json` to your vault's plugins folder

## Usage

### Basic Usage

Create a tableview code block in your markdown file:

\`\`\`tableview
view: table
source: path/to/your/file.md
\`\`\`

### Configuration Options

- `view`: View type (`table`, `chart`, `calendar`, `kanban`)
- `source`: Path to the markdown file containing the table

### Example

\`\`\`tableview
view: table
source: data/tasks.md
\`\`\`

## Development Status

This plugin is currently in early development. Features being implemented:

- [x] Project structure and configuration
- [x] Markdown table parser
- [x] Basic table view
- [x] View switching
- [x] Advanced table features (sorting, filtering, grouping)
- [x] Chart visualization
  - [x] Bar chart
  - [x] Line chart
  - [x] Pie chart
  - [x] Doughnut chart
  - [x] Area chart
  - [x] Scatter chart
  - [x] Chart export (PNG/SVG)
  - [x] Data aggregation and sorting
  - [x] Configurable data labels and legends
- [x] Calendar view
  - [x] Month view
  - [x] Week view
  - [x] Day view
  - [x] List view
  - [x] Event rendering
  - [x] Color mapping
- [ ] Kanban view
- [x] Data editing capabilities

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Author

Your Name

## Support

If you find this plugin helpful, consider supporting its development:
- [Buy me a coffee](https://buymeacoffee.com/yourusername)
