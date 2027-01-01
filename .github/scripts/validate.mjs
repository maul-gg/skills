import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { stripVTControlCharacters } from "node:util";

const errors = [];
const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const sameItems = (a, b) => JSON.stringify(a.toSorted()) === JSON.stringify(b.toSorted());

// Skill files. The Skills CLI check below catches invalid YAML.
const names = readdirSync("skills", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const expectedRows = [];

for (const name of names) {
  const file = `skills/${name}/SKILL.md`;
  const [, frontmatter, body] =
    (existsSync(file) && read(file).match(/^---\n(.+?)\n---\n(.+)$/s)) || [];
  if (!body?.trim()) {
    errors.push(`${file}: needs frontmatter and instructions`);
    continue;
  }

  const field = (key) => frontmatter.match(new RegExp(`^${key}: *(.*)$`, "m"))?.[1].trim();
  const description = field("description");
  if (name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) errors.push(`${file}: invalid skill name`);
  if (field("name") !== name) errors.push(`${file}: name must be ${name}`);
  if (!description || /^["'>|]/.test(description)) {
    errors.push(`${file}: description must be unquoted text on one line`);
  }
  expectedRows.push(`| [\`${name}\`](${file}) | ${description} |`);
}

// Skills CLI
const listing = stripVTControlCharacters(execSync("npx --yes skills@latest add . --list", { encoding: "utf8" }));
const listed = [...listing.matchAll(/^[│|] {4}([\w-]+)\s*$/gm)].map((match) => match[1]);
if (!names.length || !sameItems(listed, names)) {
  errors.push(`Skills CLI listed [${listed}], expected [${names}]\n${listing}`);
}

// README table, without its two header lines
const section = read("README.md").split("\n## Skills\n")[1]?.split("\n## ")[0] ?? "";
const rows = section
  .split("\n")
  .filter((line) => line.startsWith("|"))
  .slice(2)
  .map((line) => line.trim().replace(/\s+/g, " "));
if (!sameItems(rows, expectedRows.map((row) => row.replace(/\s+/g, " ")))) {
  errors.push(`README.md: the skills table must contain\n${expectedRows.join("\n")}`);
}

// Local links, ignoring code
const markdownFiles = readdirSync(".", { recursive: true })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".md") && !/(^|\/)(node_modules|\.git)\//.test(file));

for (const file of markdownFiles) {
  const text = read(file).replace(/^\s*(```|~~~).*?^\s*\1/gms, "").replace(/`[^`\n]*`/g, "");
  for (const [, inline, reference] of text.matchAll(/\]\(<?([^)\s>]+)|^\[[^\]]+\]: *<?([^\s>]+)/gm)) {
    const target = decodeURIComponent((inline ?? reference).split(/[?#]/)[0]);
    if (!target || /^([a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
    const path = target.startsWith("/") ? target.slice(1) : join(dirname(file), target);
    if (!existsSync(path)) errors.push(`${file}: broken link to ${target}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${names.length} skills are valid`);
