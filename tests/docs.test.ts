import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { expect, test } from "vitest"

const root = join(import.meta.dirname, "..")
const docsDir = join(root, "docs")

function filesUnder(dir: string): string[] {
	return readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => relative(root, join(entry.parentPath, entry.name)))
}

// docs/ holds the design as it is today, nothing else: no plans, no dated proposals.
test("docs/ holds only the current design documents", () => {
	expect(filesUnder(docsDir).sort()).toEqual(["docs/design/look.md", "docs/design/site.md"])
})

// What the repository's guidance points at must exist.
const guidance = [
	"AGENTS.md",
	"README.md",
	...filesUnder(join(root, ".claude", "skills")),
	...filesUnder(join(root, "src")),
	...filesUnder(join(root, "tests")),
	...filesUnder(join(root, "docs")),
].filter((file) => /\.(md|ts|css|svelte|astro)$/.test(file))

test.each(guidance)("every docs/ path %s names exists", (file) => {
	const source = readFileSync(join(root, file), "utf8")
	const paths = [...source.matchAll(/\bdocs\/[\w./-]*\w/g)].map((match) => match[0])
	for (const path of paths) expect(existsSync(join(root, path)), `${file} names ${path}`).toBe(true)
})
