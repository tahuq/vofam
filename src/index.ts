// vofam: uuid trace
// Traces the version and variant of UUIDs, one identifier per line.
import { readFileSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const VERSION = "0.3.6";

export type Status = "OK" | "WARN" | "FIXABLE";
export interface Finding { identifier: number; status: Status; text: string; version?: number; canonical?: string }

/** Strip braces, a urn:uuid: prefix and hyphens; return 32 hex digits or null. */
export function digits(id: string): string | null {
  const s = id.trim().replace(/^urn:uuid:/i, "").replace(/^\{(.*)\}$/, "$1");
  const bare = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s) ? s.replace(/-/g, "") : s;
  return /^[0-9a-f]{32}$/i.test(bare) ? bare.toLowerCase() : null;
}

export function check(id: string): Omit<Finding, "identifier"> {
  const d = digits(id);
  if (d === null) return { status: "WARN", text: id };
  const canonical = `${d.slice(0, 8)}-${d.slice(8, 12)}-${d.slice(12, 16)}-${d.slice(16, 20)}-${d.slice(20)}`;
  if (/^0+$/.test(d) || /^f+$/.test(d)) return { status: "WARN", text: id, canonical };
  const version = parseInt(d[12], 16);
  const variantOk = "89ab".includes(d[16]);
  if (version < 1 || version > 8 || !variantOk) return { status: "WARN", text: id, canonical };
  return { status: canonical === id.trim() ? "OK" : "FIXABLE", text: id, version, canonical };
}

export function analyze(text: string, first = Infinity, stop = false): Finding[] {
  const out: Finding[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (out.length >= first) break;
    const r = check(line);
    out.push({ identifier: out.length + 1, ...r });
    if (stop && r.status !== "OK") break;
  }
  return out;
}

export function run(argv: string[]): number {
  let json = false, stop = false, first = Infinity;
  const paths: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") json = true;
    else if (a === "--stop") stop = true;
    else if (a === "--first") {
      first = Number(argv[++i]);
      if (!Number.isInteger(first) || first < 1) { console.error("vofam: --first needs a positive integer"); return 2; }
    } else if (a.startsWith("--")) { console.error("vofam: unknown option " + a); return 2; }
    else paths.push(a);
  }
  if (paths.length !== 1) { console.error("usage: vofam [--first N] [--json] [--stop] FILE"); return 2; }
  let text: string;
  try { text = readFileSync(paths[0] === "-" ? 0 : paths[0], "utf8"); }
  catch (e) { console.error("vofam: cannot read input: " + (e as Error).message); return 2; }
  const found = analyze(text, first, stop);
  if (json) console.log(JSON.stringify(found.map((f) => ({ identifier: f.identifier, status: f.status, text: f.text.slice(0, 70), version: f.version ?? null }))));
  else for (const f of found) console.log(`[${f.status}] vofam identifier=${f.identifier} ${f.text.slice(0, 70)}${f.version ? ` (v${f.version})` : ""}`);
  return found.some((f) => f.status !== "OK") ? 1 : 0;
}

export function selfTest(): void {
  const eq = (a: unknown, b: unknown) => { if (a !== b) throw new Error(`expected ${String(b)}, got ${String(a)}`); };
  const v4 = "123e4567-e89b-42d3-a456-426614174000";
  eq(check(v4).status, "OK");
  eq(check(v4).version, 4);
  eq(check(v4.toUpperCase()).status, "FIXABLE");
  eq(check(`{${v4}}`).canonical, v4);
  eq(check("urn:uuid:" + v4).status, "FIXABLE");
  eq(check(v4.replace(/-/g, "")).status, "FIXABLE");
  eq(check("00000000-0000-0000-0000-000000000000").status, "WARN");
  eq(check("123e4567-e89b-92d3-a456-426614174000").status, "WARN");
  eq(check("123e4567-e89b-42d3-c456-426614174000").status, "WARN");
  eq(check("not-a-uuid").status, "WARN");
  eq(analyze(`# c\n${v4}\nx\n${v4}\n`, Infinity, true).length, 2);
  eq(analyze(`${v4}\n${v4}\n`, 1).length, 1);
  eq(run([]), 2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  if (process.argv.includes("--self-test")) { selfTest(); console.log("self-test ok"); process.exit(0); }
  process.exit(run(process.argv.slice(2)));
}
