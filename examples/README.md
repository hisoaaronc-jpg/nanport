# Nanhai Data Port — examples

Models are everywhere. Passage is not.

The examples use four catalogue-listed model IDs. A listing does not prove authorization, callable access, upstream terms, data flow or availability; confirm the selected route in writing and by actual test before use.

| Model | What it does |
|---|---|
| `wan3.0-video` | Text-to-video, 4–10s, 720p/1080p, async |
| `wan3.0-video-prime` | Text-to-video, Prime tier |
| `wan2.7-image-pro` | Text-to-image only, 1K/2K/4K |
| `Xing4.1-Preview` | Text chat, non-streaming |

The boundary, plainly: image-to-video is not open, so we do not sell it, and we do not promise packaging fidelity or character consistency. Keys, authorization, charging, refund treatment, tiered pricing and Paid Pilot scope are confirmed in the written Order Form and route confirmation before use.

- Site: https://aaronalphax.com · OpenAPI: https://aaronalphax.com/openapi.json · llms.txt: https://aaronalphax.com/llms.txt
- Catalogue, no key: `curl https://api.aaronalphax.com/v1/models`
- Contact: WhatsApp +86 195 1065 5537 — if volume is the question, tell us the volume first.

## Run

```bash
export NANHAI_API_KEY=...   # your own key
python3 examples.py models
python3 examples.py chat "One line on ports."
python3 examples.py video "A harbour at night, one lighthouse, slow push-in"
```

## MCP

`nanhai_mcp.py` is a stdlib-only stdio MCP server (list_models, chat, create_video, create_image, get_job). It reads your key from `NANHAI_API_KEY`; no key is bundled.

```json
{"mcpServers":{"nanhai-data-port":{"command":"python3","args":["nanhai_mcp.py"],"env":{"NANHAI_API_KEY":"..."}}}}
```
