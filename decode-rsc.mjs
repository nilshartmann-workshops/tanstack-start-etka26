#!/usr/bin/env node
// decode-rsc.mjs — "Blick unter die Haube" für den TanStack-Start-RSC-Transport.
//
// Ein createServerFn-Handler, der renderServerComponent(...) zurückgibt, schickt
// NICHT den nackten React-Flight-Stream über die Leitung, sondern verpackt ihn in
// TanStack Starts seroval-basiertem Transport-Envelope. Auf der Leitung sieht man
// nur base64 (z. B. "AAAAAAAAAAFXeyJ0Ijox...").
//
// Dieses Script dekodiert diesen Envelope und macht die eingebetteten Rows lesbar:
// den seroval-Envelope (Frame mit stream 0) und die darin transportierten
// RSC-Flight-Rows (RawStream, stream 1+).
//
// Format (nach base64-Dekodierung): eine Folge von Frames, je
//   [1 Byte type][4 Byte stream-id, big-endian][4 Byte länge, big-endian][länge Bytes UTF-8]
//
// Verwendung:
//   node decode-rsc.mjs <datei>     # base64-Response aus Datei
//   pbpaste | node decode-rsc.mjs   # base64-Response aus der Zwischenablage (macOS)
//   node decode-rsc.mjs             # interaktiv: Payload einfügen, dann mit
//                                   # leerer Zeile (Enter) oder Ctrl+D abschließen

import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";

const C = process.stdout.isTTY
  ? {
      dim: (s) => `\x1b[2m${s}\x1b[0m`,
      cyan: (s) => `\x1b[36m${s}\x1b[0m`,
      green: (s) => `\x1b[32m${s}\x1b[0m`,
      yellow: (s) => `\x1b[33m${s}\x1b[0m`,
      bold: (s) => `\x1b[1m${s}\x1b[0m`,
    }
  : new Proxy({}, { get: () => (s) => s });

function stripWhitespace(raw) {
  // Whitespace/Zeilenumbrüche aus dem kopierten Base64 entfernen.
  return raw.replace(/\s+/g, "");
}

// Interaktiv: Prompt ausgeben und Zeilen sammeln, bis eine leere Zeile (Enter)
// oder Ctrl+D (EOF) kommt. So lässt sich der Payload bequem reinkopieren.
function readInteractive() {
  return new Promise((resolve) => {
    process.stdout.write(
      C.bold("Payload einfügen") +
        C.dim(" (base64 aus dem Network-Tab), dann leere Zeile / Ctrl+D:\n"),
    );
    const rl = createInterface({ input: process.stdin });
    const lines = [];
    rl.on("line", (line) => {
      if (line.trim() === "") rl.close();
      else lines.push(line);
    });
    rl.on("close", () => resolve(stripWhitespace(lines.join(""))));
  });
}

async function readInput() {
  const file = process.argv[2];
  if (file) return stripWhitespace(readFileSync(file, "utf8"));
  // Pipe (kein TTY) → komplettes stdin lesen; sonst interaktiv nachfragen.
  if (!process.stdin.isTTY) return stripWhitespace(readFileSync(0, "utf8"));
  return readInteractive();
}

// Eine seroval-/Flight-Row hat die Form  <id>:<TAG?><rest>
// z. B.  "3:[\"$\",\"div\",...]",  "1:D{\"time\":0.22}",  "2:{...}".
function renderRow(line) {
  const m = line.match(/^([0-9a-f]+):([A-Z]?)(.*)$/s);
  if (!m) return "  " + line;
  const [, id, tag, rest] = m;
  const label = C.cyan(id + ":") + (tag ? C.yellow(tag) : "");
  let body = rest;
  // Flight-Rows sind oft JSON (Array oder Objekt) — hübsch ausgeben.
  if (rest.startsWith("[") || rest.startsWith("{")) {
    try {
      body = JSON.stringify(JSON.parse(rest), null, 2)
        .split("\n")
        .map((l, i) => (i === 0 ? l : "  " + l))
        .join("\n");
    } catch {
      /* kein valides JSON (z. B. abgeschnittener Chunk) — roh lassen */
    }
  }
  const isFlight = rest.startsWith('["$"');
  return "  " + label + (isFlight ? C.green(" ⚛ Flight ") : "") + body;
}

async function main() {
  const buf = Buffer.from(await readInput(), "base64");

  let pos = 0;
  let frame = 0;
  while (pos + 9 <= buf.length) {
    const type = buf[pos];
    const streamId = buf.readUInt32BE(pos + 1);
    const len = buf.readUInt32BE(pos + 5);
    const payload = buf.subarray(pos + 9, pos + 9 + len);
    pos += 9 + len;

    const kind = streamId === 0 ? "seroval-Envelope" : `RawStream-Chunk (RSC)`;
    const truncated = payload.length < len ? C.yellow(` [abgeschnitten ${payload.length}/${len}]`) : "";
    console.log(
      C.bold(`\n── Frame #${frame}`) +
        C.dim(`  type=${type} stream=${streamId} len=${len}B`) +
        `  ${kind}${truncated}`,
    );

    const text = payload.toString("utf8");
    for (const line of text.split("\n")) {
      if (line.length) console.log(renderRow(line));
    }
    frame++;
  }

  if (pos < buf.length) {
    console.log(C.yellow(`\n⚠ ${buf.length - pos} Rest-Bytes ohne vollständigen Frame-Header.`));
  }
}

main();
