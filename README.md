# DM News

A Rovo agent (Atlassian Forge app) that briefs a Delivery Manager on the risk
of their Jira projects. Built for Codegeist 2026.

> Status: scaffold. Only a `hello-world` smoke-test action exists. The full
> README (problem, architecture, install, permissions) comes later.

## Develop

Requires Node.js and the Forge CLI (`npm install -g @forge/cli`).

```bash
npm install
npm test
forge login
forge register "DM News"   # writes app.id into manifest.yml
forge lint
forge deploy
forge install              # choose Jira and your site
```

Then open the Rovo chat in Jira and talk to **DM News**.

## Permissions

Read-only: `read:jira-work`. The app never writes to Jira.
