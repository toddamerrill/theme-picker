# WP Theme Picker

Browse WordPress.org themes, select one visually, and get matched shadcn/ui color specs for building modern web apps. Works as a **Claude Desktop MCP server** or standalone CLI.

---

## Features

- Browse popular, new, and featured WordPress themes from WordPress.org
- Visual theme picker with live preview in browser
- Auto-extract color palettes from theme screenshots
- Match to shadcn/ui color themes automatically
- Generate spec files for theme conversion

---

## Installation

```bash
git clone https://github.com/toddamerrill/theme-picker.git
cd theme-picker
npm install
```

---

## Usage

### Option 1: Claude Desktop MCP Server (Recommended)

Add to your Claude Desktop config file:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "wp-theme-picker": {
      "command": "/path/to/wp-theme-picker/start-mcp.sh",
      "args": []
    }
  }
}
```

**Important:** Update the path to match where you cloned the repo.

Then restart Claude Desktop. You'll have two tools available:

| Tool | Description |
|------|-------------|
| `pick_theme` | Opens visual theme picker, returns spec files |
| `list_shadcn_themes` | Lists all available shadcn/ui color themes |

**Example prompt:**
> "Use pick_theme to select a WordPress theme. Output to ~/Projects/my-app"

### Option 2: Standalone CLI

```bash
npm start
```

Follow the interactive prompts to browse themes and convert to Next.js/React/Astro.

---

## MCP Troubleshooting

### Node Version Issues

The MCP server requires Node.js 18+. If you use nvm or volta, the `start-mcp.sh` script handles PATH setup. If you still have issues:

1. Check which Node Claude Desktop is using:
   ```bash
   cat ~/Library/Logs/Claude/mcp-server-wp-theme-picker.log | tail -50
   ```

2. Edit `start-mcp.sh` to explicitly set your Node path:
   ```bash
   #!/bin/bash
   export PATH="$HOME/.volta/bin:$PATH"  # or your nvm path
   cd "$(dirname "$0")"
   exec npx tsx mcp-server.ts
   ```

### Server Disconnects

Check logs at:
- macOS: `~/Library/Logs/Claude/mcp-server-wp-theme-picker.log`
- Windows: `%APPDATA%\Claude\logs\`

---

## How It Works

```
WordPress.org Themes API
        ↓
  Browse & Select Theme (visual picker in browser)
        ↓
  Extract colors from screenshot
        ↓
  Match to shadcn/ui theme
        ↓
  Output: Spec files for theme conversion
```

---

## Output Files

When you select a theme, two spec files are generated:

1. **`{theme-slug}-landing-spec.md`** - WordPress theme details, layout info, component mapping
2. **`shadcn-{color}-theme.md`** - Matched shadcn/ui color configuration

Use these specs with Claude to generate a complete Next.js/React/Astro project.

---

## Prerequisites

- **Node.js 18+**
- **Claude Desktop** (for MCP mode)
- **wget** (optional, for full theme scraping): `brew install wget`

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | For CLI conversion | Your Anthropic API key |

---

## License

MIT - see [LICENSE](./LICENSE)

---

## Author

Todd Merrill - [todd@silverbackcto.com](mailto:todd@silverbackcto.com)

---

## Disclaimer

This project is not affiliated with, endorsed by, or sponsored by WordPress, the WordPress Foundation, or Automattic. "WordPress" is a registered trademark of the WordPress Foundation. This tool simply interacts with publicly available WordPress.org APIs.
