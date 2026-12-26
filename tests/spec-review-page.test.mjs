import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import { git, initGitRepo, makeTempDir, run } from "./helpers.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = path.join(ROOT, ".claude", "skills", "spec-review-page", "build.py");
const TITLE = "Revue de la spec — été";

// Not uv: it can download a Python, and tests use no network. The Windows Store python3 stub fails
// this probe, and so does a Python older than 3.9, which build.py needs.
const PYTHON = ["python3", "python"]
  .map((name) => run(name, ["-c", "import sys; sys.exit(print(sys.executable) if sys.version_info >= (3, 9) else 1)"]))
  .find((probe) => probe.status === 0)?.stdout.trim();
const skip = PYTHON ? false : "no Python 3.9 or later as python3 or python on the PATH";

function makeSpec(files) {
  const dir = makeTempDir("spec-review-page-test-");
  const spec = path.join(dir, "spec");
  fs.mkdirSync(spec);
  for (const [name, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(spec, name), text, "utf8");
  }
  return { dir, spec, page: path.join(spec, "review.md") };
}

// spawnSync blocks the event loop, so a node:test timeout could not stop a build that hangs (on a
// FIFO, say); the child gets its own limit instead.
const BUILD_TIMEOUT = 30_000;

// The build finds this file on the PATH as `gh`. It cannot run (gh.exe is no script), so the wrapper
// below answers in its place. The search on the PATH and the call itself are the build's own code.
const GH_NAME = process.platform === "win32" ? "gh.exe" : "gh";
function makeGhFolder(folder) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, GH_NAME), "", { mode: 0o755 });
  return folder;
}
const TOOLS = makeTempDir("spec-review-page-tools-");
const GH_FOLDER = makeGhFolder(path.join(TOOLS, "bin"));
const WRAPPER = path.join(TOOLS, "wrapper.py");
fs.writeFileSync(WRAPPER, String.raw`
import html, json, os, re, runpy, subprocess, sys
real = subprocess.run

def run(argv, **kw):
    if os.path.basename(argv[0]) != "${GH_NAME}":
        return real(argv, **kw)
    assert os.path.isabs(argv[0]) and argv[1:] == ["api", "markdown", "--input", "-"], argv
    assert not kw.get("shell") and kw["timeout"] == 60 and "GH_DEBUG" not in kw["env"], kw
    body = json.loads(kw["input"])
    assert set(body) == {"mode", "text"} and body["mode"] == "gfm", body
    mode = os.environ["FAKE_GH"]
    if mode == "timeout":
        raise subprocess.TimeoutExpired(argv, 60)
    if mode == "cannot start":
        raise PermissionError(13, "Permission denied")
    if mode == "no login":
        return subprocess.CompletedProcess(argv, 4, b"", b"To get started, run gh auth login\nsecond line\n")
    # As the real renderer: Markdown in a fence, a code span or a <summary> stays as escaped text.
    fence = r"^(\x60{3,}|~{3,})[^\n]*\n.*?^\1$"
    span = r"(?<!\x60)(\x60+)(?!\x60)(?:(?!\n\n).)+?(?<!\x60)\2(?!\x60)"
    summary = r"(?<=<summary>).*?(?=</summary>)"
    link = r"\[(?:\\.|[^\]\\])*\]\((?P<url>[^)\s]+)\)"

    def answer(m):
        return f'<a href="{html.escape(m["url"])}">x</a>' if m["url"] and mode != "no links" else html.escape(m[0])

    # The real renderer drops the cells after the last column; the tables here have three columns.
    text = re.sub(r"(?m)^(\|(?:[^|\n]*\|){3}).+$", r"\1", body["text"])
    text = re.sub(f"(?ms){fence}|{span}|{summary}|{link}", answer, text)
    return subprocess.CompletedProcess(argv, 0, text.encode(), b"")

subprocess.run = run
sys.argv = sys.argv[1:]
runpy.run_path(sys.argv[0], run_name="__main__")
`);

function childEnv(searchPath, gh) {
  // On Windows the variable can be named Path.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== "PATH"));
  return { ...env, PATH: searchPath, FAKE_GH: gh, GH_DEBUG: "api" };
}
const SEARCH_PATH = [GH_FOLDER, process.env.PATH].join(path.delimiter);

function build({ dir, spec }, content, options = {}) {
  const { snapshot = "abc1234", title = TITLE, ticket = "#105", gh = "ok", searchPath = SEARCH_PATH, cwd } = options;
  const file = options.file ?? path.join(dir, "content.md");
  fs.writeFileSync(file, content);
  return run(PYTHON, [
    "-B", WRAPPER, BUILD, spec, file,
    "--ticket", ticket, "--title", title, "--snapshot", snapshot, "--date", "2026-10-20"
  ], { cwd, env: childEnv(searchPath, gh), timeout: BUILD_TIMEOUT });
}

function assertFails(result, message) {
  assert.equal(result.error?.code, undefined, "the build timed out");
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, message);
  assert.ok(!result.stderr.includes("Traceback"), result.stderr);
}

function buildOk(ctx, content, options) {
  const result = build(ctx, content, options);
  assert.equal(result.error?.code, undefined, "the build timed out");
  assert.equal(result.status, 0, result.stderr);
  return result;
}

const SPEC_MD = "# Spec\n\nCafé — the first claim.\n";
const GOOD = "## The change\n\nCafé — claim [[cite spec.md:3]]\n";
const WITH_DELTA = `${GOOD}\n## What moved since you last read it\n\nMoved [[cite spec.md:1]]\n`;
const marker = (snapshot) =>
  `<!-- spec-review-page: generated by .claude/skills/spec-review-page; snapshot: ${snapshot} -->`;
const NO_COMMIT = 'the commit of the previous page does not exist any more: leave out "What moved"';

function makeSpecWithCommit() {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  initGitRepo(ctx.dir);
  git(ctx.dir, "add", "spec/spec.md");
  git(ctx.dir, "commit", "-m", "Add a spec");
  return { ...ctx, commit: git(ctx.dir, "rev-parse", "--short", "HEAD").trim() };
}

test("the skill gives the colours of a changed box and the rules of an alert box", () => {
  const text = fs.readFileSync(path.join(path.dirname(BUILD), "SKILL.md"), "utf8").replace(/\s+/g, " ");
  for (const part of [
    "classDef removed fill:#ffebe9,stroke:#cf222e,color:#1f2328", "classDef new fill:#dafbe1,stroke:#1a7f37,color:#1f2328",
    "classDef changed fill:#fff8c5,stroke:#9a6700,color:#1f2328", "Use no colours in a `sequenceDiagram`", "still says in words",
    "At most two alert boxes on a page", "tables, lists, alert boxes,", "`WARNING` or `CAUTION` above", "`IMPORTANT` for the one decision", "`NOTE` when nothing changes for users",
    "`TIP` for where to start", "`> [!WARNING]` alone on the first line", "never in a list, a table or `<details>`", "The build does not check the colours"
  ]) {
    assert.ok(text.includes(part), `missing: ${part}`);
  }
});

test("a Python is on the PATH in CI", { skip: !process.env.CI }, () => {
  assert.ok(PYTHON, "CI must run the spec-review-page build tests");
});

test("the build writes a page with the marker, the title and a link for each citation", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  const result = buildOk(ctx, GOOD);
  assert.match(result.stdout, /wrong citations: 0/);
  assert.ok(result.stdout.includes("spec.md:   3  Café — the first claim."), result.stdout);
  const page = fs.readFileSync(ctx.page, "utf8");
  assert.equal(page, [
    marker("abc1234"),
    "# \\#105 Revue de la spec — été",
    "",
    "Snapshot `abc1234`, 2026-10-20, 1 source file.",
    "",
    "## The change",
    "",
    "Café — claim [spec.md:3](spec.md?plain=1#L3)",
    ""
  ].join("\n"));
  const last = result.stdout.trimEnd().split(/\r?\n/).at(-1);
  assert.equal(last, `wrote ${ctx.page.replaceAll(path.sep, "/")}  (${Buffer.byteLength(page).toLocaleString("en-US")} bytes)`);
  assert.deepEqual(fs.readdirSync(ctx.spec).sort(), ["review.md", "spec.md"], "no temp file is left");
});

test("markup in the ticket and the title is escaped, and a line break does not end the title", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  buildOk(ctx, GOOD, { ticket: "#1<b>", title: "a_b *c* [d](e) `f` &amp; \\\n## g" });
  const line = fs.readFileSync(ctx.page, "utf8").split("\n")[1];
  assert.equal(line, "# \\#1\\<b\\> a\\_b \\*c\\* \\[d\\](e) \\`f\\` \\&amp; \\\\ \\#\\# g");
});

test("a citation of a file in a subfolder has its path escaped, and its label too", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  fs.mkdirSync(path.join(ctx.spec, "été 1"));
  fs.writeFileSync(path.join(ctx.spec, "été 1", "a_(b)#[c].md"), "one\ntwo\n");
  const result = buildOk(ctx, "[[cite été 1/a_(b)#[c].md:2]] and again [[cite été 1/a_(b)#[c].md:2]]\n");
  const link = "[été 1/a\\_(b)\\#\\[c\\].md:2](%C3%A9t%C3%A9%201/a_%28b%29%23%5Bc%5D.md?plain=1#L2)";
  assert.ok(fs.readFileSync(ctx.page, "utf8").includes(`${link} and again ${link}`));
  assert.match(result.stdout, /cited lines: 1 /);
});

test("a second build reads the snapshot of the page and does not count the page as a source", { skip }, () => {
  const ctx = makeSpecWithCommit();
  buildOk(ctx, GOOD, { snapshot: `${ctx.commit}-wip` });
  const result = buildOk(ctx, WITH_DELTA, { snapshot: "def5678" });
  assert.ok(result.stdout.includes(`previous page snapshot: ${ctx.commit}-wip `), result.stdout);
  assert.ok(!result.stdout.includes(NO_COMMIT));
  assert.match(result.stdout, /files: 1 /);
  const page = fs.readFileSync(ctx.page, "utf8");
  assert.ok(page.startsWith(`${marker("def5678")}\n`));
  assert.ok(page.includes("2026-10-20, 1 source file."));
  assertFails(build(ctx, "[[cite review.md:1]]\n"), /fix the wrong citations/);
});

test("a review.md in a subfolder is a source", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  fs.mkdirSync(path.join(ctx.spec, "notes"));
  fs.writeFileSync(path.join(ctx.spec, "notes", "review.md"), "one\n");
  assert.match(buildOk(ctx, "[[cite notes/review.md:1]]\n").stdout, /files: 2 /);
});

test("a folder that holds only the page has no source", { skip }, () => {
  assertFails(build(makeSpec({ "Review.MD": `${marker("abc1234")}\n` }), GOOD), /no Markdown files/);
});

test("What moved with no previous page fails", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  assertFails(build(ctx, WITH_DELTA), /there is no previous page/);
  assert.ok(!fs.existsSync(ctx.page));
  buildOk(ctx, "```markdown\n## What moved since you last read it\n```\n");
});

test("a previous page whose commit does not exist gives a note, and What moved fails", { skip }, () => {
  const ctx = makeSpecWithCommit();
  buildOk(ctx, GOOD, { snapshot: "0000000" });
  const before = fs.readFileSync(ctx.page, "utf8");
  const result = build(ctx, WITH_DELTA);
  assertFails(result, /the commit of the previous page does not exist/);
  assert.ok(result.stdout.includes(NO_COMMIT), result.stdout);
  assert.equal(fs.readFileSync(ctx.page, "utf8"), before);
  assert.ok(buildOk(ctx, GOOD).stdout.includes(NO_COMMIT));
});

test("a review.html of the old builder is the previous page only while there is no review.md", { skip }, () => {
  const ctx = makeSpecWithCommit();
  const old = path.join(ctx.spec, "review.html");
  const html = `<!doctype html>\n<!-- spec-review-page: generated by x -->\n<meta name="spec-review-snapshot" content="${ctx.commit}">\n`;
  fs.writeFileSync(old, html);
  assert.ok(buildOk(ctx, WITH_DELTA, { snapshot: "def5678" }).stdout.includes(`previous page snapshot: ${ctx.commit} `));
  assert.equal(fs.readFileSync(old, "utf8"), html);
  assert.match(buildOk(ctx, GOOD).stdout, /previous page snapshot: def5678 /);
});

test("a review.html without the marker is no previous page", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD, "review.html": "<!doctype html><p>Written by hand.</p>\n" });
  assertFails(build(ctx, WITH_DELTA), /there is no previous page/);
});

test("line numbers count LF as git and grep do, CRLF counts once, and a BOM is dropped", { skip }, () => {
  const ctx = makeSpec({ "spec.md": "\ufeff# Spec\r\n\r\nx\fy\u2028y\r\nz\rw\r\r\nlast\n" });
  const { stdout } = buildOk(ctx, "\ufeff[[cite spec.md:1]]\r\n[[cite spec.md:3]]\r\n[[cite spec.md:4]] [[cite spec.md:5]]\r\n");
  // Characters that could break a line on screen are shown as symbols, so line numbers still match.
  for (const line of ["1  # Spec", "3  x␌y␤y", "4  z␍w␍", "5  last"]) {
    assert.ok(stdout.includes(`spec.md:   ${line}`), stdout);
  }
  const page = fs.readFileSync(ctx.page, "utf8");
  assert.ok(!page.includes("\ufeff") && !page.includes("\r"));
});

test("every control and separator character in a cited line is shown as a symbol", { skip }, () => {
  const ch = (...codes) => String.fromCharCode(...codes);
  // NUL, ESC, backspace, VT, FS, US, DEL, C1 edges and middle, NEL, LS, PS, an RLO; a tab stays.
  const raw = `a${ch(0x00, 0x1b, 0x08, 0x0b, 0x1c, 0x1f, 0x7f, 0x80, 0x90, 0x9f, 0x85, 0x2028, 0x2029, 0x202e)}\tb`;
  const shown = `a${ch(0x2400, 0x241b, 0x2408, 0x240b, 0x241c, 0x241f, 0x2421, 0x2426, 0x2426, 0x2426, 0x2424, 0x2424, 0x2424, 0xfffd)}\tb`;
  const ctx = makeSpec({ "spec.md": `# Spec\n${raw}\n` });
  const result = buildOk(ctx, "[[cite spec.md:2]]\n");
  assert.ok(result.stdout.includes(`spec.md:   2  ${shown}`), result.stdout);
});

test("the counts skip details bodies, diagram text and citations, and a tag in code is no tag", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  const content = [
    "one `<details>` three [[cite spec.md:3]]", "",
    "```mermaid", "graph LR", "  a-->b", "```", "",
    "```html", "<details>", "```", "",
    "<DETAILS><summary>no</summary>", "",
    "~~~mermaid", "graph TD", "~~~", "",
    "not counted", "", "</DETAILS>", "",
    "five", "", "````Mermaid", "graph TD", "```", "x", "````", ""
  ].join("\n");
  const { stdout } = buildOk(ctx, content);
  assert.match(stdout, /open-section words: 5 /);
  assert.match(stdout, /open diagrams: 2 /);
});

test("a refresh over a read-only page leaves no temp file", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  buildOk(ctx, GOOD);
  fs.chmodSync(ctx.page, 0o444);
  const result = build(ctx, GOOD);
  fs.chmodSync(ctx.page, 0o644);
  // Windows refuses to replace a read-only file; POSIX replaces it. Either way nothing is left behind.
  if (process.platform === "win32") {
    assertFails(result, /not written: /);
  } else {
    assert.equal(result.status, 0, result.stderr);
  }
  assert.deepEqual(fs.readdirSync(ctx.spec).sort(), ["review.md", "spec.md"]);
});

for (const [gh, message] of [
  ["no login", /^not written: gh api markdown ended with exit 4: To get started, run gh auth login\r?\n$/],
  ["timeout", /took more than 60 seconds/],
  ["cannot start", /cannot run .*: Permission denied/],
  ["no links", /does not show each of these citations as a link: spec\.md:3\./]
]) {
  test(`a gh with the result "${gh}" fails and keeps the previous page`, { skip }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    buildOk(ctx, GOOD);
    const before = fs.readFileSync(ctx.page, "utf8");
    assertFails(build(ctx, `${GOOD}\nMore.\n`, { gh }), message);
    assert.equal(fs.readFileSync(ctx.page, "utf8"), before);
    assert.deepEqual(fs.readdirSync(ctx.spec).sort(), ["review.md", "spec.md"]);
  });
}

for (const [name, code] of [
  ["a fenced code block", "```\n[[cite spec.md:3]]\n```\n"],
  ["a ~~~ fence", "~~~\n[[cite spec.md:3]]\n~~~\n"],
  ["a code span", "`[[cite spec.md:3]]`\n"],
  ["a code span with two backticks", "`` ` [[cite spec.md:3]] ``\n"],
  ["a <summary>", "<details><summary>[[cite spec.md:3]]</summary>\n\nx\n\n</details>\n"],
  ["a table cell too many", "| a | b | c |\n| --- | --- | --- |\n| 1 | 2 | 3 | [[cite spec.md:3]] |\n"]
]) {
  test(`a citation in ${name} fails, also when the same citation is a link elsewhere`, { skip }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    assertFails(build(ctx, `${GOOD}\n${code}`), /as a link: spec\.md:3\./);
    assert.ok(!fs.existsSync(ctx.page));
  });
}

test("a link written by hand does not hide a citation in a code span to the same line", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  const content = '`[[cite spec.md:3]]` <a href="spec.md?plain=1&#35;L3">x</a>\n';
  assertFails(build(ctx, content), /as a link: spec\.md:3\./);
  assert.ok(!fs.existsSync(ctx.page));
});

for (const [name, searchPath] of [
  ["no gh on the PATH", () => TOOLS],
  ["an empty PATH", () => ""],
  ["a gh only in a relative folder of the PATH", () => ["bin", ".", ""].join(path.delimiter)],
  ["a gh only in the current folder", (cwd) => cwd]
]) {
  test(`${name} fails, and nothing is written`, { skip }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    makeGhFolder(ctx.dir);
    makeGhFolder(path.join(ctx.dir, "bin"));
    assertFails(build(ctx, GOOD, { cwd: ctx.dir, searchPath: searchPath(ctx.dir) }), /gh was not found/);
    assert.ok(!fs.existsSync(ctx.page));
  });
}

test("on Windows only gh.exe counts, not gh or gh.cmd", { skip: skip || (process.platform !== "win32" && "Windows program names") }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  for (const name of ["gh", "gh.cmd", "gh.bat"]) fs.writeFileSync(path.join(ctx.dir, name), "");
  assertFails(build(ctx, GOOD, { searchPath: ctx.dir }), /gh was not found/);
});

test("a content file in the spec folder is refused, also through a link", { skip }, (t) => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  fs.mkdirSync(path.join(ctx.spec, "sub"));
  assertFails(build(ctx, GOOD, { file: path.join(ctx.spec, "content.md") }), /keep the content file outside/);
  assertFails(build(ctx, GOOD, { file: path.join(ctx.spec, "sub", "content.txt") }), /keep the content file outside/);
  assert.ok(!fs.existsSync(ctx.page));
  const linked = path.join(ctx.dir, "linked");
  try {
    fs.symlinkSync(ctx.spec, linked, "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  assertFails(build(ctx, GOOD, { file: path.join(linked, "content.md") }), /keep the content file outside/);
});

for (const snapshot of ["", "abc 123", "abc-->", "abc\n"]) {
  test(`the snapshot ${JSON.stringify(snapshot)} is refused`, { skip }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    assertFails(build(ctx, GOOD, { snapshot }), /--snapshot can hold only/);
    assert.ok(!fs.existsSync(ctx.page));
  });
}

const posix = skip || (process.platform === "win32" && "POSIX file modes");

test("a new page gets the mode a plain write gives, and a refresh keeps the old page's mode", { skip: posix }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  buildOk(ctx, GOOD);
  const plain = path.join(ctx.dir, "plain.txt");
  fs.writeFileSync(plain, "x");
  assert.equal(fs.statSync(ctx.page).mode & 0o777, fs.statSync(plain).mode & 0o777);
  fs.chmodSync(ctx.page, 0o640);
  buildOk(ctx, GOOD);
  assert.equal(fs.statSync(ctx.page).mode & 0o777, 0o640);
});

test("a previous page that cannot be read fails with a message", { skip: posix || (process.getuid?.() === 0 && "root reads any file") }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  buildOk(ctx, GOOD);
  fs.chmodSync(ctx.page, 0o000);
  const result = build(ctx, GOOD);
  fs.chmodSync(ctx.page, 0o644);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /cannot read the previous page/);
  assert.ok(!result.stderr.includes("Traceback"), result.stderr);
});

const unreadable = posix || (process.getuid?.() === 0 && "root reads any file");

// A file symlink on Windows needs developer mode, so such a case skips there; a folder link is made
// as a junction on Windows, which needs no rights, so those cases run on every system.
for (const [name, makeLink, message] of [
  ["a Markdown file link to a file outside the spec folder", (ctx, secret) => {
    fs.symlinkSync(secret, path.join(ctx.spec, "leak.md"), "file");
  }, /leak\.md is a link/],
  ["a folder link (a junction on Windows) to a folder outside", (ctx, secret) => {
    fs.symlinkSync(path.dirname(secret), path.join(ctx.spec, "linked"), "junction");
  }, /linked is a link/],
  ["a folder link inside a subfolder", (ctx, secret) => {
    fs.mkdirSync(path.join(ctx.spec, "contracts"));
    fs.symlinkSync(path.dirname(secret), path.join(ctx.spec, "contracts", "linked"), "junction");
  }, /contracts\/linked is a link/],
  ["a folder link back into the spec folder (a loop)", (ctx) => {
    fs.symlinkSync(ctx.spec, path.join(ctx.spec, "loop"), "junction");
  }, /loop is a link/],
  ["a review.md that is a link", (ctx, secret) => {
    fs.symlinkSync(secret, ctx.page, "file");
  }, /review\.md is a link/]
]) {
  test(`${name} is refused`, { skip }, (t) => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    const outside = path.join(ctx.dir, "outside");
    fs.mkdirSync(outside);
    const secret = path.join(outside, "secret.md");
    fs.writeFileSync(secret, "TOKEN=do-not-embed\n");
    try {
      makeLink(ctx, secret);
    } catch {
      t.skip("this system cannot make this kind of link");
      return;
    }
    const result = build(ctx, GOOD);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.equal(fs.readFileSync(secret, "utf8"), "TOKEN=do-not-embed\n");
    const page = fs.lstatSync(ctx.page, { throwIfNoEntry: false });
    assert.ok(!page || page.isSymbolicLink(), "no page was written");
  });
}

test("a spec folder that is itself a link is refused", { skip }, (t) => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  const linked = path.join(ctx.dir, "linked-spec");
  try {
    fs.symlinkSync(ctx.spec, linked, "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = build({ dir: ctx.dir, spec: linked }, GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /linked-spec is a link/);
  assert.ok(!fs.existsSync(ctx.page));
});

function buildFrom(cwd, spec, content) {
  return build({ dir: cwd, spec }, content, { cwd });
}

test("a relative spec path through a linked parent folder (a committed .specify/specs link) is refused", { skip }, (t) => {
  const repo = makeTempDir("spec-review-page-test-");
  const outside = makeTempDir("spec-review-page-test-");
  fs.mkdirSync(path.join(outside, "105-x"));
  fs.writeFileSync(path.join(outside, "105-x", "spec.md"), "TOKEN=do-not-embed\n");
  // Outside the try: a missing parent must fail the test, not skip it.
  fs.mkdirSync(path.join(repo, ".specify"));
  try {
    fs.symlinkSync(outside, path.join(repo, ".specify", "specs"), "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = buildFrom(repo, path.join(".specify", "specs", "105-x"), GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /specs is a link/);
  assert.ok(!fs.existsSync(path.join(outside, "105-x", "review.md")));
});

test("a spec folder under .specify/specs builds from a relative path", { skip }, () => {
  const repo = makeTempDir("spec-review-page-test-");
  const spec = path.join(repo, ".specify", "specs", "105-x");
  fs.mkdirSync(spec, { recursive: true });
  fs.writeFileSync(path.join(spec, "spec.md"), SPEC_MD, "utf8");
  const result = buildFrom(repo, path.join(".specify", "specs", "105-x"), GOOD);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /wrong citations: 0/);
  assert.ok(fs.readFileSync(path.join(spec, "review.md"), "utf8").includes("(spec.md?plain=1#L3)"));
});

test("a relative spec path through a linked .specify folder is refused", { skip }, (t) => {
  const repo = makeTempDir("spec-review-page-test-");
  const outside = makeTempDir("spec-review-page-test-");
  const spec = path.join(outside, "specs", "105-x");
  fs.mkdirSync(spec, { recursive: true });
  fs.writeFileSync(path.join(spec, "spec.md"), "TOKEN=do-not-embed\n");
  try {
    fs.symlinkSync(outside, path.join(repo, ".specify"), "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = buildFrom(repo, path.join(".specify", "specs", "105-x"), GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /\.specify is a link/);
  assert.ok(!fs.existsSync(path.join(spec, "review.md")));
});

test("a relative spec path with '..' and no link builds", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  const sub = path.join(ctx.dir, "sub");
  fs.mkdirSync(sub);
  const result = buildFrom(sub, path.join("..", "spec"), GOOD);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(ctx.page));
});

test("a spec path with '..' is refused, because the system resolves '..' through a link", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  fs.mkdirSync(path.join(ctx.spec, "sub"));
  // A plain string: path.join would remove the '..' before the build sees it.
  const result = build({ dir: ctx.dir, spec: `${ctx.spec}${path.sep}sub${path.sep}..` }, GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /pass the spec folder without '\.\.'/);
});

test("a review.md that is a FIFO fails with a message, without hanging", { skip: posix }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  assert.equal(run("mkfifo", [ctx.page]).status, 0);
  assertFails(build(ctx, GOOD), /is not a regular file/);
});

test("an absolute spec path below the current folder is checked for a linked parent", { skip }, (t) => {
  const repo = makeTempDir("spec-review-page-test-");
  const outside = makeTempDir("spec-review-page-test-");
  fs.mkdirSync(path.join(outside, "105-x"));
  fs.writeFileSync(path.join(outside, "105-x", "spec.md"), "TOKEN=do-not-embed\n");
  fs.mkdirSync(path.join(repo, ".specify"));
  try {
    fs.symlinkSync(outside, path.join(repo, ".specify", "specs"), "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = buildFrom(repo, path.join(repo, ".specify", "specs", "105-x"), GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /specs is a link/);
});

test("an absolute spec path that is a link to the current folder is refused", { skip }, (t) => {
  const repo = makeTempDir("spec-review-page-test-");
  fs.writeFileSync(path.join(repo, "spec.md"), SPEC_MD);
  const shortcut = `${repo}-shortcut`;
  try {
    fs.symlinkSync(repo, shortcut, "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = buildFrom(repo, shortcut, GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /shortcut is a link/);
});

test("an absolute spec path through an alias above the repo (macOS /var) still checks the repo's parts", { skip }, (t) => {
  const real = makeTempDir("spec-review-page-test-");
  const repo = path.join(real, "repo");
  fs.mkdirSync(repo);
  const outside = makeTempDir("spec-review-page-test-");
  fs.mkdirSync(path.join(outside, "105-x"));
  fs.writeFileSync(path.join(outside, "105-x", "spec.md"), "TOKEN=do-not-embed\n");
  const alias = `${real}-alias`;
  fs.mkdirSync(path.join(repo, ".specify"));
  try {
    fs.symlinkSync(real, alias, "junction");
    fs.symlinkSync(outside, path.join(repo, ".specify", "specs"), "junction");
  } catch {
    t.skip("this system cannot make a folder link");
    return;
  }
  const result = buildFrom(repo, path.join(alias, "repo", ".specify", "specs", "105-x"), GOOD);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /specs is a link/);
});

test("a FIFO named like a Markdown file is not read, so the build does not hang", { skip: posix }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD });
  assert.equal(run("mkfifo", [path.join(ctx.spec, "pipe.md")]).status, 0);
  const result = buildOk(ctx, GOOD);
  assert.match(result.stdout, /files: 1 /);
});

test("a folder named like a Markdown file is not read as one; an upper-case .MD file is", { skip }, () => {
  const ctx = makeSpec({ "spec.md": SPEC_MD, "UPPER.MD": "# Upper\n" });
  fs.mkdirSync(path.join(ctx.spec, "notes.md"));
  fs.writeFileSync(path.join(ctx.spec, "notes.md", "inner.md"), "# Inner\n");
  const result = buildOk(ctx, "[[cite notes.md/inner.md:1]] [[cite UPPER.MD:1]]\n");
  assert.match(result.stdout, /files: 3 /);
});

for (const [name, block, message] of [
  ["a Markdown file", (ctx) => path.join(ctx.spec, "spec.md"), /cannot read .*spec\.md/],
  ["a folder", (ctx) => { fs.mkdirSync(path.join(ctx.spec, "contracts")); return path.join(ctx.spec, "contracts"); }, /cannot read .*contracts/]
]) {
  test(`${name} that cannot be read fails with a message, not a traceback`, { skip: unreadable }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    const target = block(ctx);
    fs.chmodSync(target, 0o000);
    const result = build(ctx, GOOD);
    fs.chmodSync(target, 0o755);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.ok(!result.stderr.includes("Traceback"), result.stderr);
  });
}

for (const [name, files, content, message] of [
  ["a Markdown file", { "spec.md": SPEC_MD, "plan.md": Buffer.from([0x23, 0x20, 0xff, 0x0a]) }, GOOD, /plan\.md is not UTF-8/],
  ["the content file", { "spec.md": SPEC_MD }, Buffer.from([0x3c, 0x70, 0x3e, 0xff]), /content\.md is not UTF-8/]
]) {
  test(`${name} that is not UTF-8 fails with its name, not a traceback`, { skip }, () => {
    const result = build(makeSpec(files), content);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.ok(!result.stderr.includes("Traceback"), result.stderr);
  });
}

for (const [name, citation, named] of [
  ["a line past the end", "[[cite spec.md:99]]", "spec.md:99"],
  ["line zero", "[[cite spec.md:0]]", "spec.md:0"],
  ["a zero-padded line number", "[[cite spec.md:03]]", "spec.md:03"],
  ["a file that does not exist", "[[cite plan.md:1]]", "plan.md:1"],
  ["a file in another letter case", "[[cite Spec.md:3]]", "Spec.md:3"],
  ["a file that is not Markdown", "[[cite notes.txt:1]]", "notes.txt:1"],
  ["a file outside the folder", "[[cite ../content.md:1]]", "../content.md:1"],
  ["the page itself", "[[cite review.md:1]]", "review.md:1"],
  ["no line", "[[cite spec.md]]", "[[cite spec.md]]"],
  ["a line range", "[[cite spec.md:1-3]]", "[[cite spec.md:1-3]]"],
  ["no end", "[[cite spec.md:3", "[[cite spec.md:3"]
]) {
  test(`a citation with ${name} fails, is named with the others, and keeps the previous page`, { skip }, () => {
    const ctx = makeSpec({ "spec.md": SPEC_MD, "notes.txt": "one\n" });
    buildOk(ctx, GOOD);
    const before = fs.readFileSync(ctx.page, "utf8");
    const result = build(ctx, `${GOOD}\n[[cite gone.md:7]]\n\n${citation}\n`);
    assertFails(result, /not written: fix the wrong citations first/);
    assert.ok(result.stdout.includes(`WRONG ${named}  (`), result.stdout);
    assert.ok(result.stdout.includes("WRONG gone.md:7  ("), result.stdout);
    assert.equal(fs.readFileSync(ctx.page, "utf8"), before);
  });
}

let cachedPage;
function generatedPage() {
  if (cachedPage === undefined) {
    const ctx = makeSpec({ "spec.md": SPEC_MD });
    buildOk(ctx, GOOD);
    cachedPage = fs.readFileSync(ctx.page, "utf8");
  }
  return cachedPage;
}

// The marker counts only at the start: a page written by hand can quote it.
const HAND_WRITTEN = `# Written by hand\n\n${marker("abc1234")}\n`;

for (const [name, files, existing, message] of [
  ["a hand-written review.md", { "spec.md": SPEC_MD }, () => HAND_WRITTEN, /refusing to overwrite/],
  ["a folder with no Markdown", {}, generatedPage, /no Markdown files/]
]) {
  test(`${name} fails and leaves review.md unchanged`, { skip }, () => {
    const ctx = makeSpec(files);
    const before = existing();
    fs.writeFileSync(ctx.page, before, "utf8");
    const result = build(ctx, GOOD);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.equal(fs.readFileSync(ctx.page, "utf8"), before);
  });
}
