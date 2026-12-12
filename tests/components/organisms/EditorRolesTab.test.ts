import type { Draft } from "#lib/combi/draft"
import type { Role } from "#lib/combi/editor"

import { cleanup, fireEvent, render, screen, within } from "@testing-library/svelte"
import { afterEach, expect, test, vi } from "vitest"

import EditorRolesTab from "#components/organisms/EditorRolesTab.svelte"
import { newDraft, setEpisode, setRole } from "#lib/combi/draft"
import { entryOptions } from "#lib/combi/editor"
import { en } from "#lib/i18n/en"

afterEach(cleanup)

const f = en.combi.describe.fields

function roles() {
	const chips = screen
		.getAllByRole("group", { name: en.combi.editor.roles })
		.find((el) => el.classList.contains("chips"))
	if (!chips) throw new Error("no role chips")
	return chips
}

const tile = (field: string) => screen.getByRole("button", { name: new RegExp(`^${field}:`) })

/** The tab with its role and draft held the way the editor holds them. */
function setup(draft: Draft = newDraft(), role: Role | null = null) {
	const props = { uid: "t", draft, m: en, role, onrole: vi.fn(), onchange: vi.fn() }
	props.onrole = vi.fn((next: Role | null) => void result.rerender({ role: next }))
	props.onchange = vi.fn((next: Draft) => void result.rerender({ draft: next }))
	const result = render(EditorRolesTab, { props })
	return props
}

test("cookie, relay and pet are tiles like the episodes, each opening a pop-up", () => {
	setup()
	expect(roles().classList.contains("tiles")).toBe(true)
	expect(tile(f.cookie).getAttribute("aria-haspopup")).toBe("dialog")
	expect(tile(f.cookie).hasAttribute("aria-pressed")).toBe(false)
	expect(screen.queryByRole("dialog")).toBeNull()
	expect(screen.queryByRole("searchbox")).toBeNull()
})

test("a role's tile shows the picture of what it holds", () => {
	const cookie = entryOptions("cookies", []).find((option) => option.src !== null)
	if (!cookie) throw new Error("no cookie with a picture")
	setup(setRole(newDraft(), "cookie", cookie.id))
	expect(tile(f.cookie).textContent).toContain(cookie.name)
	expect(tile(f.cookie).querySelector("img")?.getAttribute("src")).toBe(cookie.src)
})

test("a tile opens its role's picker in a pop-up, and a pick sets the role and closes it", async () => {
	const props = setup()
	await fireEvent.click(tile(f.pet))
	expect(props.onrole).toHaveBeenLastCalledWith("pet")
	const dialog = screen.getByRole("dialog", { name: f.pet })
	await fireEvent.click(within(dialog).getByRole("button", { name: en.combi.editor.anyPet }))
	expect(props.onchange.mock.lastCall?.[0].picks.loadout.pet).not.toBeNull()
	expect(props.onrole).toHaveBeenLastCalledWith(null)
	expect(screen.queryByRole("dialog")).toBeNull()
})

test("Clear in the pop-up sets the role to none", async () => {
	const props = setup(setRole(newDraft(), "cookie", entryOptions("cookies", [])[1]?.id ?? null), "cookie")
	const dialog = screen.getByRole("dialog", { name: f.cookie })
	await fireEvent.click(within(dialog).getByRole("button", { name: en.combi.editor.clear }))
	expect(props.onchange.mock.lastCall?.[0].picks.loadout.cookie).toBeNull()
})

test("Close shuts the pop-up without a change", async () => {
	const props = setup(newDraft(), "cookie")
	await fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: en.frame.close }))
	expect(props.onrole).toHaveBeenLastCalledWith(null)
	expect(props.onchange).not.toHaveBeenCalled()
	expect(screen.queryByRole("dialog")).toBeNull()
})

test("on an episode with no relay, the relay tile is off and its pop-up never shows", () => {
	setup(setEpisode(newDraft(), "special1"), "relay")
	expect((tile(f.relay) as HTMLButtonElement).disabled).toBe(true)
	expect(screen.queryByRole("dialog")).toBeNull()
})
