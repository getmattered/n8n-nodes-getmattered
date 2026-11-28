# n8n-nodes-getmattered

An [n8n](https://n8n.io/) community node for the [GetMattered](https://getmattered.com) developer API.

GetMattered finds jobs that fit a person, tailors a resume for each posting and applies on the employer's own hiring system. An application counts as sent only when the employer confirms it. This node adds three GetMattered API calls to your n8n workflows:

| Resource | Operation | What it does | Cost |
| --- | --- | --- | --- |
| Resume | Score | Scores a resume for ATS compatibility, against a job posting if you add one. It returns the score, matched and missing keywords, section scores and suggestions. | Spends API tokens |
| Job | Search | Finds jobs GetMattered can apply to now, by title and place. It returns at most 10, best first. | Free |
| Application | Get Many | Lists your applications, newest first, with their state and the employer's confirmation. | Free |

An n8n AI Agent can also use the node as a tool.

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n docs. The package name is `n8n-nodes-getmattered`.

## Credentials

The node uses a GetMattered developer API key.

1. Sign in at [getmattered.com](https://getmattered.com).
2. Open Developers in your dashboard and create a key. The key starts with `gm_live_`.
3. In n8n, add a new GetMattered API credential and paste the key.

n8n tests the key with a free call to `GET /developer/balance`. The node sends the key in the header `Authorization: Bearer <key>`.

API calls spend your API balance. That balance is separate from any GetMattered app plan. The [API docs](https://getmattered.com/docs) list what each call costs.

## Operations

### Resume: Score

- Resume Text is required. Send the resume as plain text or Markdown, 50 to 50,000 characters.
- Job Description is optional. Send the posting to score against, 50 to 50,000 characters. Leave it empty for a general ATS score.

Each call spends API tokens. The `usage` field in the response shows how many.

### Job: Search

- Job Title and Location are optional. Leave them empty to search the titles and countries in the saved preferences of the account that owns the key.
- Filters: remote only, needs visa sponsorship, posted within days (1 to 30) and minimum yearly pay in US dollars.

Each job comes back as its own item, with `title`, `company`, `location`, `jobUrl` and more.

### Application: Get Many

- Choose Return All, or set a Limit from 1 to 50.
- Filters: status and a start date. The statuses are in progress, held for review, needs you, landed, held and not landed.

An application is `landed` when the employer confirmed it with a receipt email or its own confirmation page.

## Example workflow

This workflow posts a daily list of confirmed applications.

1. Schedule Trigger runs every day at 9:00.
2. GetMattered uses Application, Get Many, with the filters Status = Landed and Started Since = `{{ $now.minus({ days: 1 }).toISO() }}`.
3. Slack or Send Email posts `{{ $json.jobTitle }} at {{ $json.company }}` for each item.

To score a resume against a posting, add a GetMattered node with Resume, Score. Map the resume text and the job text from an earlier node.

## Compatibility

The package is built with `@n8n/node-cli`. It has no runtime dependencies.

## Resources

- [GetMattered API docs](https://getmattered.com/docs)
- [OpenAPI spec](https://getmattered.com/docs/openapi.json)
- [n8n community nodes docs](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
