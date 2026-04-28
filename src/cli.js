const path = require("path");

function parseArgs(argv) {
  const result = {};

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      continue;
    }

    const key = arg.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      result[key] = true;
      continue;
    }

    result[key] = next;
    i += 1;
  }

  return result;
}

function getArg(args, key, fallback = undefined) {
  return args[key] ?? fallback;
}

function getNumberArg(args, key, fallback) {
  const value = getArg(args, key, fallback);
  return Number(value);
}

function requireArg(args, key) {
  const value = getArg(args, key);
  if (!value) {
    throw new Error(`Missing required argument: --${key}`);
  }
  return value;
}

function resolveFromCwd(input) {
  return path.resolve(process.cwd(), input);
}

module.exports = {
  getArg,
  getNumberArg,
  parseArgs,
  requireArg,
  resolveFromCwd
};
