// Automated web deploy for znimnierobie.pl
// Reads FTP credentials from .secrets/ftp.json (gitignored) and uploads the
// contents of dist/ (produced by `npx expo export --platform web`).
//
// Usage:
//   node scripts/deploy-web.mjs            -> upload dist/ to the configured remoteDir
//   node scripts/deploy-web.mjs --list     -> only connect and list remoteDir (no upload)
//
// The script never hardcodes credentials; they live only in .secrets/ftp.json.

import { Client } from "basic-ftp";
import { constants } from "node:fs";
import { access, lstat, mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const distDir = path.join(root, "dist");
const configPath = path.join(root, ".secrets", "ftp.json");

const ALLOWED_DOT_FILES = new Set([".htaccess"]);

export function resolveFtpsAccessOptions(config, argv = []) {
  if (!config || typeof config.host !== "string" || !config.host.trim()) {
    throw new Error("Missing FTPS host in configuration.");
  }
  const allowInsecure = argv.includes("--allow-insecure-ftp");
  const allowSelfSigned = argv.includes("--allow-self-signed");
  const secure = config.secure ?? true;
  if (secure === false && !allowInsecure) {
    throw new Error("Refusing unencrypted FTP transfer (set secure: true or pass --allow-insecure-ftp).");
  }
  const rejectUnauthorized = config.rejectUnauthorized ?? true;
  if (rejectUnauthorized === false && !allowSelfSigned) {
    throw new Error("Refusing disabled TLS certificate validation without --allow-self-signed.");
  }
  const normalizedHost = config.host.trim();
  const explicitTlsServername =
    typeof config.tlsServername === "string" && config.tlsServername.trim().length > 0
      ? config.tlsServername.trim()
      : normalizedHost.toLowerCase() === "znimnierobie.pl"
        ? "ftp.cyber-folks.pl"
        : null;

  return {
    host: normalizedHost,
    port: config.port ?? 21,
    user: config.user,
    password: config.password,
    secure,
    secureOptions: {
      minVersion: "TLSv1.2",
      rejectUnauthorized,
      checkServerIdentity: (host, cert) => {
        const directErr = tls.checkServerIdentity(host, cert);
        if (!directErr) return undefined;
        if (explicitTlsServername && !tls.checkServerIdentity(explicitTlsServername, cert)) {
          return undefined;
        }
        return directErr;
      },
    },
  };
}

export async function validateDeployBundleTree(targetDir) {
  async function walk(currentDir) {
    const entries = await readdir(currentDir);
    for (const name of entries) {
      if (name.startsWith(".") && !ALLOWED_DOT_FILES.has(name)) {
        throw new Error(`Disallowed hidden entry in deploy bundle: ${name}`);
      }
      const fullPath = path.join(currentDir, name);
      const st = await lstat(fullPath);
      if (st.isSymbolicLink()) {
        throw new Error(`Refusing symbolic link in deploy bundle: ${name}`);
      }
      if (st.isDirectory()) {
        await walk(fullPath);
      }
    }
  }
  await walk(targetDir);
}

async function main() {
  const listOnly = process.argv.includes("--list");
  // Load config
  let config;
  try {
    config = JSON.parse(await readFile(configPath, "utf8"));
  } catch (_err) {
    console.error(`✖ Cannot read FTPS config at ${configPath}`);
    console.error("  Provide .secrets/ftp.json with required FTPS connection settings.");
    process.exit(1);
  }

  if (!listOnly) {
    try {
      await access(distDir, constants.F_OK);
    } catch {
      console.error(`✖ dist/ not found at ${distDir}`);
      console.error("  Run `npx expo export --platform web` first.");
      process.exit(1);
    }
    await validateDeployBundleTree(distDir);
  }

  const client = new Client(30_000);
  client.ftp.verbose = false;

  try {
    const accessOpts = resolveFtpsAccessOptions(config, process.argv);
    await client.access(accessOpts);

    const remoteDir = config.remoteDir || "/";
    console.log(`✔ Connected to ${accessOpts.host}`);

    if (listOnly) {
      const list = await client.list(remoteDir);
      console.log(`\nContents of ${remoteDir}:`);
      for (const item of list) {
        console.log(`  ${item.isDirectory ? "[DIR] " : "      "}${item.name}`);
      }
      return;
    }

    console.log(`→ Backing up current app files from ${remoteDir} before overwrite ...`);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupDir = path.join(root, "backups", `www-${stamp}`);
    try {
      await mkdir(backupDir, { recursive: true });
      const distEntries = new Set(await readdir(distDir));
      const remoteEntries = await client.list(remoteDir);
      const baseRemote = remoteDir.endsWith("/") ? remoteDir : `${remoteDir}/`;

      for (const item of remoteEntries) {
        if (
          !item.name ||
          item.name === "." ||
          item.name === ".." ||
          item.name.includes("/") ||
          item.name.includes("\\") ||
          !distEntries.has(item.name)
        ) {
          continue;
        }
        const remoteItemPath = `${baseRemote}${item.name}`;
        const localBackupPath = path.join(backupDir, item.name);
        if (item.isDirectory) {
          await client.downloadToDir(localBackupPath, remoteItemPath);
        } else if (item.isFile) {
          await client.downloadTo(localBackupPath, remoteItemPath);
        }
      }
      console.log(`✔ Remote backup saved to backups/www-${stamp}`);
    } catch (err) {
      console.error(`✖ Backup failed (${err.message}) - aborting deploy to stay safe.`);
      process.exitCode = 1;
      return;
    }

    console.log(`→ Uploading dist/ to ${remoteDir} ...`);
    client.trackProgress((info) => {
      if (info.name) process.stdout.write(`  ↑ ${info.name}\r`);
    });
    await client.ensureDir(remoteDir);
    await client.uploadFromDir(distDir, remoteDir);
    client.trackProgress();
    console.log("\n✔ Web deploy complete.");
  } catch (err) {
    console.error("\n✖ Deploy failed:", err.message);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
