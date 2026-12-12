import { cleanup, render, screen } from "@testing-library/svelte"
import { afterEach, expect, test, vi } from "vitest"

import EditorRolesTab from "#components/organisms/EditorRolesTab.svelte"
import { newDraft, setRole } from "#lib/combi/draft"
import { entryOptions } from "#lib/combi/editor"
import { en } from "#lib/i18n/en"

afterEach(cleanup)

function roles() {
	const chips = screen
		.getAllByRole("group", { name: en.combi.editor.roles })
		.find((el) => el.classList.contains("chips"))
	if (!chips) throw new Error("no role chips")
	return chips
}

test("cookie, relay and pet are tiles like the episodes", () => {
	render(EditorRolesTab, {
		props: { uid: "t", draft: newDraft(), m: en, role: "cookie", onrole: vi.fn(), onchange: vi.fn() },
	})
	expect(roles().classList.contains("tiles")).toBe(true)
})

test("a role's tile shows the picture of what it holds", () => {
	const cookie = entryOptions("cookies", []).find((option) => option.src !== null)
	if (!cookie) throw new Error("no cookie with a picture")
	const draft = setRole(newDraft(), "cookie", cookie.id)
	render(EditorRolesTab, { props: { uid: "t", draft, m: en, role: "cookie", onrole: vi.fn(), onchange: vi.fn() } })
	const tile = roles().querySelector("button")
	expect(tile?.textContent).toContain(cookie.name)
	expect(tile?.querySelector("img")?.getAttribute("src")).toBe(cookie.src)
})
