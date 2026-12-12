import { cleanup, render, screen } from "@testing-library/svelte"
import { afterEach, expect, test, vi } from "vitest"

import EditorBoostsTab from "#components/organisms/EditorBoostsTab.svelte"
import { newDraft } from "#lib/combi/draft"
import { en } from "#lib/i18n/en"

afterEach(cleanup)

function group(name: string) {
	const chips = screen.getAllByRole("group", { name }).find((el) => el.classList.contains("chips"))
	if (!chips) throw new Error(`no chips named ${name}`)
	return chips
}

test("boosts and cookie powers, which carry pictures, are tiles like the episodes", () => {
	render(EditorBoostsTab, { props: { uid: "t", draft: newDraft(), m: en, onchange: vi.fn() } })
	expect(group(en.combi.describe.fields.boosts).classList.contains("tiles")).toBe(true)
	expect(group(en.combi.describe.fields.cookiePower).classList.contains("tiles")).toBe(true)
})

test("the random boost, which has no pictures, stays pills", () => {
	render(EditorBoostsTab, { props: { uid: "t", draft: newDraft(), m: en, onchange: vi.fn() } })
	expect(group(en.combi.describe.fields.randomBoost).classList.contains("tiles")).toBe(false)
})
