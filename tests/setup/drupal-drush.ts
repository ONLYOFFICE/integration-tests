import { execFileSync } from 'node:child_process';

/**
 * Runs a command in the Drupal container. execFileSync rather than stack.sh(): arguments go to
 * docker as they are, without a shell (cmd.exe on Windows) mangling the quotes in PHP code.
 */
export function drupalExec(container: string, args: string[], options: { user?: string; input?: string } = {}): string {
  try {
    return execFileSync(
      'docker',
      ['exec', '-i', '-u', options.user ?? 'www-data', '-e', 'HOME=/tmp', '-w', '/opt/drupal', container, ...args],
      { encoding: 'utf8', input: options.input ?? '', stdio: ['pipe', 'pipe', 'pipe'] },
    ).trim();
  } catch (error) {
    const { stdout, stderr, status } = error as { stdout?: string; stderr?: string; status?: number };
    const output = [stdout, stderr].filter(Boolean).join('\n') || '(no output)';
    throw new Error(`[drupal] ${args.join(' ')} failed with exit code ${status}:\n${output}`);
  }
}

const drush15 = new Map<string, boolean>();

/**
 * Drush 15, the first to run on Drupal 12, adds its commands to core's own console, vendor/bin/dr
 * (vendor/bin/drush only prints that), which takes --url instead of --uri. By drush's version, not
 * by vendor/bin/dr: core ships that console since Drupal 11.3, next to drush 13.
 */
export function isDrush15(container: string): boolean {
  let found = drush15.get(container);
  if (found === undefined) {
    const version = drupalExec(container, [
      'php',
      '-r',
      "require 'vendor/autoload.php'; echo Composer\\InstalledVersions::getVersion('drush/drush');",
    ]);
    found = Number.parseInt(version, 10) >= 15;
    drush15.set(container, found);
  }
  return found;
}

/** The URL option makes the absolute URLs drush builds (e.g. for the connection check) use the stand's address */
export function drupalDrush(container: string, uri: string, ...args: string[]): string {
  const command = isDrush15(container) ? ['vendor/bin/dr', `--url=${uri}`] : ['vendor/bin/drush', `--uri=${uri}`];
  return drupalExec(container, [...command, ...args]);
}

/**
 * drush on the stand the tests run against — for the few things neither the UI nor JSON:API can
 * set (e.g. a secret the settings form would reject). Published by tests/setup/drupal.ts; absent
 * when the tests reuse an existing Drupal (DRUPAL_URL), so callers skip then.
 */
export function standDrush(): ((...args: string[]) => string) | undefined {
  const container = process.env.DRUPAL_CONTAINER;
  const uri = process.env.DRUPAL_URL;
  return container && uri ? (...args: string[]) => drupalDrush(container, uri, ...args) : undefined;
}
