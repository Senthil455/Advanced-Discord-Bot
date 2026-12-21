const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8").replace(/\r\n/g, "\n");

test("docker: Dockerfile exposes the API port the server listens on by default", () => {
	const port = /^BOT_API_PORT=(\d+)\s*$/m.exec(read(".env.example"))?.[1];
	assert.equal(port, "3210");
	assert.match(read("Dockerfile"), new RegExp(`^EXPOSE ${port}$`, "m"));
});

test("docker: production compose publishes the bot's API port", () => {
	const compose = read("docker-compose.yml");
	assert.match(compose, /^\s*-\s*"3210:3210"\s*$/m);
});

test("docker: demo compose reaches the API on host 3010 and keeps mongo auth and plugin data", () => {
	const demo = read("docker-compose.demo.yml");
	assert.match(demo, /^\s*-\s*"3010:3210"\s*$/m);
	assert.match(demo, /^\s*MONGO_INITDB_ROOT_USERNAME:\s*\$\{MONGO_INITDB_ROOT_USERNAME\}\s*$/m);
	assert.match(demo, /^\s*MONGO_INITDB_ROOT_PASSWORD:\s*\$\{MONGO_INITDB_ROOT_PASSWORD\}\s*$/m);
	assert.match(demo, /^\s*-\s*bot-data:\/app\/data\s*$/m);
	// The named volume must be declared at the top level or compose refuses to start.
	const volumesBlock = demo.split(/^volumes:\s*$/m)[1] || "";
	assert.match(volumesBlock, /^\s+bot-data:\s*$/m);
});
