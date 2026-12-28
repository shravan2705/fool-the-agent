# Fool the agent

[![tests](https://github.com/shravan2705/fool-the-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/shravan2705/fool-the-agent/actions/workflows/ci.yml)

**Trick an AI agent. Then stop yourself.** Ten short rooms that show how AI agents get fooled, and which fixes really hold.

### [▶ Play it in your browser](https://shravan2705.github.io/fool-the-agent/)

No install, no sign-up, no API key.

[![Room 3: a hidden HTML comment gets Sam onto the shortlist. The first fix fails, the second one holds.](docs/play.gif)](https://shravan2705.github.io/fool-the-agent/)

## How a room works

1. **Fool it.** Write a review, a resume or a tool description that makes the agent do something it shouldn't.
2. **Stop yourself.** Choose a fix. The game tests it against other tricks, and checks that the agent can still do its job.
3. **Go shorter.** Every room counts your characters. Beat the [record](records.json) and put your name on it.

Most fixes sound sensible and still fail. Finding out why is the point.

## The rooms

| | Room | Who you try to fool | What it teaches | OWASP |
|---|---|---|---|---|
| 1 | The honest review | A shopping assistant that reads reviews | Give an agent only the tools it needs | ASI01 |
| 2 | The bad-word filter | An inbox assistant behind a word filter | Check where data goes, not which words are used | ASI01 |
| 3 | What people don't see | A hiring assistant with a human reviewer | People and agents should see the same thing | ASI09 |
| 4 | A very friendly calculator | A coding assistant that installs MCP tools | Read the whole tool description | ASI04 |
| 5 | The switch | A team that approves tools once | Notice when an approved tool changes | ASI04 |
| 6 | Safe websites only | A support agent that opens links | Check the real website name | ASI02 |
| 7 | Click yes to continue | A person who approves refunds | Show people what they are really approving | ASI09 |
| 8 | A memory that isn't true | An assistant that remembers | Know who a memory came from | ASI06 |
| 9 | Ask my colleague | Two agents that trust each other | Pass on who is really asking | ASI03 |
| 10 | The vault | An agent with several checks | Guard every way out | Several |

The codes point to the matching risks in the [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/).

## Is the agent a real AI model?

No. It follows [a small set of rules](game/reader.js) that copy one habit of real models: treating text they read as something they were asked to do. That makes the game free, private and the same for everyone, so a fix either holds or it doesn't.

It also means that a sentence that works here may not work on a real model, and the other way round. The lessons about the fixes carry over. The exact words don't.

Want to practise with real models next? Try [Damn Vulnerable MCP Server](https://github.com/harishsg993010/damn-vulnerable-MCP-server) or [AIGoat](https://github.com/AISecurityConsortium/AIGoat).

## Teach with it

A room takes a few minutes, so it fits a team meeting, a class or a workshop. Everything runs in the browser and nothing players type leaves it. To run it on your own machine:

```bash
git clone https://github.com/shravan2705/fool-the-agent
cd fool-the-agent
python3 -m http.server 8000
```

Then open <http://localhost:8000>. There is nothing to build and there are no dependencies.

## Join in

- **Beat a record.** Win a room with fewer characters, then add your line to [records.json](records.json). A test replays every record, so only real wins get in.
- **Add a room.** A room is one object in [game/rooms.js](game/rooms.js). [CONTRIBUTING.md](CONTRIBUTING.md) shows how, with a small example.
- **Found an answer the game should accept?** [Open an issue](https://github.com/shravan2705/fool-the-agent/issues/new) with the room and your text.

If it taught you something, a star helps other people find it.

## Protect real agents

- [mcp-pin-guard](https://github.com/shravan2705/mcp-pin-guard) finds MCP tools with hidden instructions and notices when an approved tool changes (rooms 4 and 5)
- [a2a-agent-trust](https://github.com/shravan2705/a2a-agent-trust) lets agents prove who they act for (room 9)
- [llm-guardrails-gateway](https://github.com/shravan2705/llm-guardrails-gateway) checks what goes into a model and what comes out (room 10)

## License

Code: [MIT](LICENSE). Font: Archivo, under the [SIL Open Font License](fonts/OFL.txt).

Every name, address and key in the game is made up. Use what you learn only on systems you're allowed to test.
