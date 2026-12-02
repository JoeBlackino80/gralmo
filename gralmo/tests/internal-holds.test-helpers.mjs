import { build } from "esbuild";
export async function hash(value) {
  const result = await build({
    entryPoints: ["supabase/functions/_shared/internal-holds.ts"],
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  const m = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
  return m.hashInternalHoldRequest(m.parseInternalHoldInput(value));
}
