#!/usr/bin/env node
/**
 * Cross-platform remote deploy for poke-collection.
 *
 * Connects to 192.168.1.38:22 as user "consus" over SSH, then on the remote host:
 *   1. cd ~/Projects/poke-collection
 *   2. git pull origin master
 *   3. npm run deploy:docker  (levanta los servicios app, mcp y redis)
 * Streams remote output live, waits for completion, and prints SUCCESS or ERROR
 * based on the remote exit code.
 *
 * Usage:
 *   node deploy-remote.js <password>
 *   node deploy-remote.js --password <password>
 *   SSH_PASSWORD=<password> node deploy-remote.js
 *
 * Requires the "ssh2" package (npm install ssh2).
 */

const { Client } = require("ssh2");

const CONFIG = {
  host: "192.168.1.38",
  port: 22,
  username: "consus",
  projectDir: "~/Projects/poke-collection",
};

// Abort on the first failing step so a failed pull won't proceed to the deploy.
const REMOTE_COMMAND = [
  "set -e",
  `cd ${CONFIG.projectDir}`,
  "git pull origin master",
  "npm run deploy:docker",
].join(" && ");

function getPassword() {
  const args = process.argv.slice(2);
  const flagIdx = args.findIndex((a) => a === "--password" || a === "-p");
  if (flagIdx !== -1 && args[flagIdx + 1]) return args[flagIdx + 1];
  if (args[0] && !args[0].startsWith("-")) return args[0];
  if (process.env.SSH_PASSWORD) return process.env.SSH_PASSWORD;
  return null;
}

function main() {
  const password = getPassword();
  if (!password) {
    console.error("ERROR: No password provided.");
    console.error("Usage: node deploy-remote.js <password>");
    console.error("   or: SSH_PASSWORD=<password> node deploy-remote.js");
    process.exit(1);
  }

  const conn = new Client();

  conn
    .on("ready", () => {
      console.log(
        `Connected to ${CONFIG.username}@${CONFIG.host}:${CONFIG.port}`
      );
      console.log(`Running: ${REMOTE_COMMAND}`);
      console.log("-".repeat(60));

      // Request a PTY so tools that check for a TTY (docker, npm) behave well.
      conn.exec(REMOTE_COMMAND, { pty: true }, (err, stream) => {
        if (err) {
          console.error("-".repeat(60));
          console.error(`ERROR: Failed to start remote command: ${err.message}`);
          conn.end();
          process.exitCode = 1;
          return;
        }

        stream
          .on("close", (code, signal) => {
            conn.end();
            console.log("-".repeat(60));
            if (code === 0) {
              console.log(`SUCCESS: Deploy completed on ${CONFIG.host}.`);
              process.exitCode = 0;
            } else {
              const reason =
                signal != null ? `signal ${signal}` : `exit code ${code}`;
              console.error(
                `ERROR: Deploy failed on ${CONFIG.host} (${reason}).`
              );
              process.exitCode = code || 1;
            }
          })
          .on("data", (data) => process.stdout.write(data))
          .stderr.on("data", (data) => process.stderr.write(data));
      });
    })
    .on("error", (err) => {
      console.error("-".repeat(60));
      console.error(`ERROR: SSH connection failed: ${err.message}`);
      process.exitCode = 1;
    })
    .connect({
      host: CONFIG.host,
      port: CONFIG.port,
      username: CONFIG.username,
      password,
      // Cache the host key on first use; set to a fixed check for stricter security.
      readyTimeout: 30000,
    });
}

main();
