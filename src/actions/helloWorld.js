import api, { route } from '@forge/api';

const PROJECTS_ROUTE = route`/rest/api/3/project/search?maxResults=5&orderBy=key`;

/**
 * Tries to read projects as the calling user first (respects their permissions),
 * then falls back to the app identity. Reports which mode worked so we learn
 * whether asUser() is usable inside Rovo actions.
 */
export async function readProjects(client = api) {
  const attempts = [
    ['asUser', () => client.asUser().requestJira(PROJECTS_ROUTE)],
    ['asApp', () => client.asApp().requestJira(PROJECTS_ROUTE)],
  ];
  const errors = [];
  for (const [mode, call] of attempts) {
    try {
      const res = await call();
      if (!res.ok) {
        errors.push(`${mode}: HTTP ${res.status}`);
        continue;
      }
      const body = await res.json();
      return { mode, projects: (body.values || []).map((p) => p.key), errors };
    } catch (e) {
      errors.push(`${mode}: ${e.message}`);
    }
  }
  return { mode: null, projects: [], errors };
}

export async function helloWorld(payload = {}, _context, client = api) {
  const name = payload.name || 'Delivery Manager';
  const { mode, projects, errors } = await readProjects(client);
  return {
    greeting: `Hello, ${name}! DM News is alive.`,
    jiraAccessMode: mode,
    projectKeys: projects,
    errors,
  };
}
