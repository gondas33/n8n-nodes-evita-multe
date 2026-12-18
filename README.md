# n8n-nodes-evita-multe

An [n8n](https://n8n.io/) community node for vehicles registered in Italy. Give it an Italian license plate and get:

- **Insurance**: motor insurance (RCA) status, insurer, policy number, expiry date and end of the grace period
- **Inspection history**: every inspection (revisione) since June 2018 with date, result and odometer reading, the next due date, and a flag when the mileage went down
- **Vehicle data**: vehicle type, Euro emission class, novice-driver eligibility
- **Road tax** (beta): bollo amount, period and payment deadline
- **Full check**: all of the above in one call
- **VIN lookup**: make, model, version, fuel, power and engine size from a VIN, Italy and the rest of Europe

It uses the [Evita Multe API](https://evita-multe.it/en/italian-license-plate-api). The node can also be used as a tool by n8n AI agents.

## Installation

In n8n, go to **Settings > Community Nodes > Install** and enter `n8n-nodes-evita-multe`. See the [n8n guide to community nodes](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. Sign up for free at [api.evita-multe.it/portal/signup](https://api.evita-multe.it/portal/signup?lang=en&src=n8n). No card. After you confirm your email you get 20 free credits on the live key.
2. Copy a key from the dashboard:
   - `em_live_...` returns real data and uses credits.
   - `em_test_...` returns the same sample vehicle for every plate and uses no credits. Good for building a workflow.
3. In n8n, create an **Evita Multe API** credential and paste the key. n8n checks it with the free `/v1/account` call.

## Operations

| Resource | Operation | Credits |
|:---|:---|:---|
| Vehicle | Get Insurance | 1 |
| Vehicle | Get Inspection History | 2 |
| Vehicle | Get Vehicle Data | 1 |
| Vehicle | Get Road Tax (option: region, default `auto`) | 1 |
| Vehicle | Get Full Check (option: region, to add road tax) | up to 3 |
| Vehicle | Get by VIN | 1 |
| Account | Get Balance | free |

Credits are charged only when data is found. A plate that is not found (404) or a source that is down (503) costs nothing. Answers are JSON with Italian field names (`successo`, `dati`, `errore`); the [API documentation](https://api.evita-multe.it/portal/docs?lang=en) explains every field in English.

Inspection history, road tax and the full check can take up to about 60 seconds; the node waits up to 95 seconds.

## Example workflows

- **Fleet insurance alert**: a Schedule trigger reads plates from Google Sheets, runs Get Insurance for each, and emails you the vehicles whose status is not `ATTIVA` or whose policy expires within 30 days.
- **Used car check**: a form or webhook receives a plate, runs Get Full Check, and flags `anomalia_km` (odometer rolled back) before you buy.

## Compatibility

Built with `@n8n/node-cli` 1.7 and tested on n8n 1.x.

## Resources

- [Evita Multe API documentation](https://api.evita-multe.it/portal/docs?lang=en)
- [OpenAPI specification](https://api.evita-multe.it/openapi.json?lang=en)
- [MCP server](https://api.evita-multe.it/mcp) for Claude, Cursor and other AI clients
- [Prices](https://evita-multe.it/en/italian-license-plate-api)

Evita Multe is a private service, not affiliated with the Italian Ministry of Transport or any public body.

## License

[MIT](LICENSE)
