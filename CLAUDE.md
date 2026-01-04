# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Codebase Overview

This repository contains an n8n custom node for integrating with ModelScope's image generation API, specifically for the Qwen/Qwen-Image-2512 model. The node allows generating images from text prompts within n8n workflows.

## Node Structure

- `nodes/ModelScopeImage/ModelScopeImage.node.ts`: Main node implementation
- `nodes/ModelScopeImage/ModelScopeImage.credentials.ts`: Credentials handler for ModelScope API

## Development Commands

### Testing the Node

1. Install the node in your n8n instance:
   ```bash
   npm install -g .
   ```

2. Start n8n with custom nodes enabled:
   ```bash
   n8n start --tunnel
   ```

3. In the n8n UI:
   - Create a new workflow
   - Add the "ModelScope Image" node
   - Configure credentials with your ModelScope API key
   - Set the prompt and other parameters
   - Execute the workflow

## API Integration Details

The node uses ModelScope's asynchronous image generation API:
- Base URL: `https://api-inference.modelscope.cn/`
- Workflow: Submit generation request → Poll task status → Retrieve generated image
- Default model: `Qwen/Qwen-Image-2512`

## Important Notes

- API keys should be stored using n8n's credential system (never hardcoded)
- The node handles both successful image generation and error cases
- Images are returned as binary data compatible with n8n's binary data handling