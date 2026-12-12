import { fireEvent, render, screen } from "@testing-library/svelte"
import { afterEach, expect, test, vi } from "vitest"

import Chips from "#components/atoms/Chips.svelte"

afterEach(() => {
	document.body.innerHTML = ""
})

const options = [
	{ value: "a", label: "Alpha", icon: "/assets/a.png" },
	{ value: "b", label: "Beta" },
	{ value: "c", label: "Gamma", disabled: true },
]

test("single mode replaces the value", async () => {
	const onchange = vi.fn()
	render(Chips, { props: { label: "Pick", options, value: ["a"], onchange } })
	await fireEvent.click(screen.getByRole("button", { name: "Beta" }))
	expect(onchange).toHaveBeenCalledWith(["b"])
})

test("multiple mode toggles a value on and off", async () => {
	const onchange = vi.fn()
	render(Chips, { props: { label: "Pick", options, value: ["a"], multiple: true, onchange } })
	await fireEvent.click(screen.getByRole("button", { name: "Beta" }))
	expect(onchange).toHaveBeenLastCalledWith(["a", "b"])
	await fireEvent.click(screen.getByRole("button", { name: "Alpha" }))
	expect(onchange).toHaveBeenLastCalledWith([])
})

test("a disabled option is disabled and does not fire", async () => {
	const onchange = vi.fn()
	render(Chips, { props: { label: "Pick", options, value: [], onchange } })
	const gamma = screen.getByRole("button", { name: "Gamma" }) as HTMLButtonElement
	expect(gamma.disabled).toBe(true)
	await fireEvent.click(gamma)
	expect(onchange).not.toHaveBeenCalled()
})

test("the group is named, pressed follows the value, and the icon is decorative", () => {
	const { container } = render(Chips, { props: { label: "Pick", options, value: ["b"], onchange: vi.fn() } })
	expect(screen.getByRole("group", { name: "Pick" })).toBeTruthy()
	expect(screen.getByRole("button", { name: "Beta" }).getAttribute("aria-pressed")).toBe("true")
	expect(screen.getByRole("button", { name: "Alpha" }).getAttribute("aria-pressed")).toBe("false")
	const img = container.querySelector("img")
	expect(img?.getAttribute("alt")).toBe("")
	expect(img?.getAttribute("src")).toBe("/assets/a.png")
})

test("an option's count shows beside its label, out of its name", () => {
	const counted = [{ value: "a", label: "Alpha", count: 3 }]
	render(Chips, { props: { label: "Pick", options: counted, value: [], onchange: vi.fn() } })
	const alpha = screen.getByRole("button", { name: "Alpha" })
	expect(alpha.querySelector(".count")?.textContent).toBe("3")
})

test("a picked chip starts with a check mark, which is not part of its name", () => {
	render(Chips, { props: { label: "Pick", options, value: ["b"], onchange: vi.fn() } })
	const beta = screen.getByRole("button", { name: "Beta" })
	expect(beta.querySelector(".check")?.getAttribute("aria-hidden")).toBe("true")
	expect(screen.getByRole("button", { name: "Alpha" }).querySelector(".check")).toBeNull()
})

test("tiles lay each option out as a cell, the icon on top and the label under it", () => {
	const { container } = render(Chips, {
		props: { label: "Pick", options, value: ["a"], tiles: true, onchange: vi.fn() },
	})
	expect(container.querySelector(".chips")?.classList.contains("tiles")).toBe(true)
	const alpha = screen.getByRole("button", { name: "Alpha" })
	const img = alpha.querySelector("img")
	expect(img?.getAttribute("width")).toBe("40")
	expect(img?.nextElementSibling?.classList.contains("name")).toBe(true)
	expect(alpha.querySelector(".check")).toBeNull()
})

test("without tiles the chips stay pills", () => {
	const { container } = render(Chips, { props: { label: "Pick", options, value: [], onchange: vi.fn() } })
	expect(container.querySelector(".chips")?.classList.contains("tiles")).toBe(false)
})
