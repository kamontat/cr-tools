import { expect, test } from "vitest"

import { clampWidth, DEFAULT_WIDTH, initialWidth, MAX_RATIO, MIN_WIDTH, readWidth, writeWidth } from "#lib/panel-width"

function memoryStorage(): Storage {
	const data = new Map<string, string>()
	return {
		get length() {
			return data.size
		},
		clear: () => data.clear(),
		getItem: (key) => data.get(key) ?? null,
		key: (index) => [...data.keys()][index] ?? null,
		removeItem: (key) => {
			data.delete(key)
		},
		setItem: (key, value) => {
			data.set(key, value)
		},
	}
}

const refusing = {
	getItem: () => {
		throw new Error("denied")
	},
	setItem: () => {
		throw new Error("denied")
	},
	removeItem: () => {
		throw new Error("denied")
	},
}

test("a panel may take 60% of the page, whatever its id", () => {
	expect(MIN_WIDTH).toBe(360)
	expect(MAX_RATIO).toBe(0.6)
})

test("a width stays between 360px and 60% of the page", () => {
	expect(clampWidth(100, 1200)).toBe(360)
	expect(clampWidth(1000, 1200)).toBe(720)
	expect(clampWidth(500, 1200)).toBe(500)
	expect(clampWidth(500.6, 1200)).toBe(501)
})

test("every panel opens at 460px; the editor fills the page and has no width of its own", () => {
	expect(DEFAULT_WIDTH).toBe(460)
	expect(initialWidth(null, "editor", 1400)).toBe(460)
})

test("a stored width reads back under frame:panel-width:<id>, and anything else reads as none", () => {
	const storage = memoryStorage()
	expect(readWidth(storage, "about")).toBeNull()
	writeWidth(storage, "about", 480)
	expect(storage.getItem("frame:panel-width:about")).toBe("480")
	expect(readWidth(storage, "about")).toBe(480)
	expect(readWidth(storage, "editor")).toBeNull()
	writeWidth(storage, "about", null)
	expect(readWidth(storage, "about")).toBeNull()
	storage.setItem("frame:panel-width:editor", "wide")
	expect(readWidth(storage, "editor")).toBeNull()
	storage.setItem("frame:panel-width:editor", "-5")
	expect(readWidth(storage, "editor")).toBeNull()
})

test("a browser that refuses storage, or has none, still resizes, it only forgets", () => {
	expect(readWidth(refusing, "about")).toBeNull()
	expect(() => writeWidth(refusing, "about", 480)).not.toThrow()
	expect(readWidth(null, "about")).toBeNull()
	expect(() => writeWidth(null, "about", 480)).not.toThrow()
})

test("a panel opens at its stored width, clamped to the page it opens on", () => {
	const storage = memoryStorage()
	writeWidth(storage, "about", 1400)
	expect(initialWidth(storage, "about", 1000)).toBe(600)
	expect(initialWidth(refusing, "about", 1400)).toBe(460)
	expect(initialWidth(null, "about", 1400)).toBe(460)
})
