/**
 * Reads an environment variable and cleans the most common copy-paste mistakes:
 * surrounding quotes ("..." or '...'), a leading `KEY=` prefix, and stray whitespace or newlines.
 * Vercel stores values literally, so pasting `"postgresql://..."` with quotes breaks the connection.
 */
export function cleanEnv(name: string): string | undefined {
  let v = process.env[name];
  if (v === undefined) return undefined;
  v = v.trim();
  if (v.startsWith(`${name}=`)) v = v.slice(name.length + 1).trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1).trim();
  return v === "" ? undefined : v;
}
