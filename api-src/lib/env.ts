export interface EnvMatch {
  name: string;
  value: string;
}

export function findEnv(
  names: readonly string[],
  accept: (value: string) => boolean = () => true,
  env: NodeJS.ProcessEnv = process.env,
): EnvMatch | null {
  for (const name of names) {
    const matches = Object.keys(env)
      .filter((key) => key === name || key.endsWith(`_${name}`))
      .filter((key) => {
        const value = (env[key] ?? "").trim();
        return value !== "" && accept(value);
      })
      .sort((a, b) => a.length - b.length || a.localeCompare(b));

    const match = matches[0];
    if (match !== undefined) return { name: match, value: (env[match] as string).trim() };
  }

  return null;
}

export function envValue(
  names: readonly string[],
  accept?: (value: string) => boolean,
  env?: NodeJS.ProcessEnv,
): string | undefined {
  return findEnv(names, accept, env)?.value;
}
