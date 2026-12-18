import fs from "fs";
import path from "path";
import { performance } from "perf_hooks";

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Usage: node bench_ts.mjs <bundle_js_path> <packages_json_path>");
  process.exit(1);
}

const [bundlePath, packagesPath] = args;
const { verifyPackage } = await import(path.resolve(bundlePath));
const payload = JSON.parse(fs.readFileSync(packagesPath, "utf-8"));
const { packages, trustedLogPub, trustedIssuerPubs } = payload;

const t0 = performance.now();
for (const pkg of packages) {
  const res = verifyPackage(pkg, { trustedLogPub, trustedIssuerPubs });
  if (!res.valid || !res.keys_verified) {
    throw new Error(`TS verifyPackage failed for index ${pkg.index}: ${res.errors.join(", ")}`);
  }
}
const totalMs = performance.now() - t0;
console.log(JSON.stringify({ count: packages.length, total_ms: totalMs, per_proof_ms: totalMs / packages.length }));
