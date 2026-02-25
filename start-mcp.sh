#!/bin/bash

# MCP Server startup script
# Ensures correct Node.js version is used regardless of version manager

# Try Volta first (if installed)
if [ -d "$HOME/.volta" ]; then
  export PATH="$HOME/.volta/bin:$PATH"
fi

# Try nvm (if installed)
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh" > /dev/null 2>&1
  nvm use 18 > /dev/null 2>&1 || nvm use default > /dev/null 2>&1
fi

# Try fnm (if installed)
if command -v fnm &> /dev/null; then
  eval "$(fnm env)" > /dev/null 2>&1
fi

# Change to script directory
cd "$(dirname "$0")"

# Start MCP server
exec npx tsx mcp-server.ts
