// Run against the NoctraTech checkout. Never initialize an SMTP transport.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { argv } from "node:process";
import { resolve } from "node:path";
import ts from "typescript";
import { NextResponse } from "next/server.js";

const source = readFileSync(resolve(argv[2], "src/app/api/send-mail/route.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
} });
const env = {};
const routes = {};
const messages = [];
let fail = false;
const mail = { createTransport: () => ({
  async sendMail(message) {
    if (fail) throw Error("Simulated delivery failure");
    messages.push(message);
  },
}) };
function dependency(name) {
  if (name === "next/server") return { NextResponse };
  if (name === "nodemailer") return mail;
  throw Error("Unexpected import " + name);
}
new Function("exports", "require", "process", "console", compiled.outputText)(
  routes, dependency, { env }, { error() {} },
);
const body = { email: "demo@example.test", name: "Test", businessName: "Example", projectDescription: "Local check" };
async function check(data, status) {
  const response = await routes.POST({ json: async () => data });
  assert.equal(response.status, status);
}
await check({ ...body, email: "invalid" }, 400);
await check(body, 503);
Object.assign(env, { EMAIL_USER: "sink@example.test", EMAIL_PASS: "fixture" });
await check(body, 200);
assert.equal(messages[0].replyTo, body.email);
assert.equal(messages[0].to, env.EMAIL_USER);
fail = true;
await check(body, 502);
assert.equal(messages.length, 1);
