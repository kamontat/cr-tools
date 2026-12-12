<script lang="ts">
import type { SavedCode } from "#lib/combi/saved"

import { tick, untrack } from "svelte"

import Button from "#components/atoms/Button.svelte"
import Tabs from "#components/atoms/Tabs.svelte"
import CodeDisplay from "#components/molecules/CodeDisplay.svelte"
import Panel from "#components/molecules/Panel.svelte"
import EditorBoostsTab from "#components/organisms/EditorBoostsTab.svelte"
import EditorMainTab from "#components/organisms/EditorMainTab.svelte"
import EditorRolesTab from "#components/organisms/EditorRolesTab.svelte"
import EditorRunLogTab from "#components/organisms/EditorRunLogTab.svelte"
import EditorTreasuresTab from "#components/organisms/EditorTreasuresTab.svelte"
import ShareBox from "#components/organisms/ShareBox.svelte"
import { CODE_LENGTH } from "#lib/combi/codec"
import { describeRun } from "#lib/combi/describe"
import { codeOf, type Draft, draftFromCode, isDirty, keptRounds, tabBadges, tabEnabled } from "#lib/combi/draft"
import { canJump, jumpTab, ROLES, type Role } from "#lib/combi/editor"
import { combiSectionOf } from "#lib/combi/full-code"
import { hintsFor } from "#lib/combi/hints"
import { CodeError, issue, issueText } from "#lib/combi/issues"
import { cleanCode, rememberTab, storedTab, TAB_NAMES, type TabName } from "#lib/combi/state"
import { messagesFor } from "#lib/i18n/messages"
import { currentLang, type Lang, onLangChange } from "#lib/lang"
import { localStore } from "#lib/storage"

interface Props {
	draft: Draft
	/** The saved entry the draft was opened from, or null for a new code. */
	saved: SavedCode | null
	open: boolean
	/**
	 * In the list's place on the page, with a back arrow, rather than beside it.
	 * The editor is never a pop-up either way.
	 */
	view: boolean
	onclose: () => void
	onchange: (draft: Draft) => void
	oncopy: () => void
	onsave: () => void
	onupdate: () => void
	onsaveasnew: () => void
	ondelete: () => void
	onreset: () => void
	/** A typed code that reads; the caller opens it and shows its warnings. */
	ontypecode: (code: string) => void
	/** A tab to show, asked for from outside; a new object asks again, even for the same tab. */
	request?: { tab: TabName } | null
}

let {
	draft,
	saved,
	open,
	view,
	onclose,
	onchange,
	oncopy,
	onsave,
	onupdate,
	onsaveasnew,
	ondelete,
	onreset,
	ontypecode,
	request = null,
}: Props = $props()

let lang = $state<Lang>(currentLang(document))
const m = $derived(messagesFor(lang))

$effect(() => onLangChange(document, (next) => (lang = next)))

/** Unique per mount: every field id starts with it. */
const uid = $props.id()
const store = localStore()

let chosen = $state<TabName>(store === null ? "main" : storedTab(store))
/** A tab the episode switches off falls back to Main, and comes back when it allows it again. */
const tab = $derived(tabEnabled(draft, chosen) ? chosen : "main")

const code = $derived(codeOf(draft))

/** Share opens in place, under the code; another entry opening folds it away. */
let sharing = $state(false)
$effect.pre(() => {
	void draft.from
	sharing = false
})
const hints = $derived(hintsFor(code, m))
const summary = $derived(describeRun(draft.full, m).join(" · "))
const badges = $derived(tabBadges(draft))
const tabs = $derived(
	TAB_NAMES.map((value) => ({
		value,
		label: m.combi.editor.tabs[value],
		badge: badges[value],
		disabled: !tabEnabled(draft, value),
	})),
)

const editing = $derived(saved !== null)
const canUpdate = $derived(saved !== null && draft.from !== null && isDirty(draft, saved))
const canSaveAsNew = $derived(saved !== null && code !== saved.code)

function pickTab(next: string) {
	chosen = next as TabName
	if (store !== null) rememberTab(store, chosen)
}

/** Follows only `request`: picking a tab reads `chosen`, which must not re-run this and undo a later click. */
$effect(() => {
	const asked = request
	if (asked !== null) untrack(() => pickTab(asked.tab))
})

/** The field each group of characters leads to, by the id its `Field` was given. */
const FIELDS: Readonly<Record<string, string>> = {
	mode: "mode",
	goal: "goal",
	episode: "episode",
	floor: "floor",
	action: "action",
	treasures: "order",
	treasureOrder: "order",
	boosts: "boosts",
	randomBoost: "randomBoost",
	cookiePowers: "powers",
}

let body = $state<HTMLElement | null>(null)
let foot = $state<HTMLElement | null>(null)

/** Whose picker the Cookies tab has open, if any. */
let role = $state<Role | null>(null)

/**
 * Selects the tab that owns a group of characters — and on the Cookies tab
 * the role — and focuses its control: the pressed one, else the first.
 */
async function jump(group: string) {
	const owner = jumpTab(group)
	if (owner === null || body === null) return
	pickTab(owner)
	// A role's picker is a pop-up, which focuses its own pick.
	if ((ROLES as readonly string[]).includes(group)) {
		role = group as Role
		return
	}
	await tick()
	const slot = /^treasure(\d)$/.exec(group)
	const field = Object.hasOwn(FIELDS, group) ? FIELDS[group] : undefined
	const box = slot
		? body.querySelector<HTMLElement>(`[data-slot="${slot[1]}"]`)
		: field === undefined
			? null
			: body.querySelector<HTMLElement>(`[aria-labelledby="${uid}-${field}-label"]`)
	if (box === null) return
	const controls = Array.from(box.querySelectorAll<HTMLElement>("button, input, textarea")).filter(
		(control) => !(control as HTMLButtonElement).disabled && !control.matches('[aria-controls$="-help"]'),
	)
	const target = controls.find((control) => control.getAttribute("aria-pressed") === "true") ?? controls[0]
	box.scrollIntoView?.({ block: "nearest" })
	target?.focus()
}

// Typing a code: the input under the code display, opened from the menu.
let typing = $state(false)
let typed = $state("")
let typeInput = $state<HTMLInputElement | null>(null)

type Reading = { kind: "hint" | "count" | "error"; text: string } | { kind: "ok"; text: "" }

function readTyped(text: string): Reading {
	if (text === "") return { kind: "hint", text: m.combi.editor.typeHint }
	const game = combiSectionOf(text)
	if (game.length !== CODE_LENGTH) return { kind: "count", text: m.combi.editor.typeCount(game.length, CODE_LENGTH) }
	try {
		draftFromCode(text)
		return { kind: "ok", text: "" }
	} catch (error) {
		const unread = error instanceof CodeError ? error.issue : issue("unreadableLine")
		return { kind: "error", text: issueText(unread, m) }
	}
}

const reading = $derived(readTyped(typed))
/** The last code this typing sent, so Enter after Done (or twice) applies it once. */
let sent: string | null = null

async function startTyping() {
	menuOpen = false
	typed = ""
	sent = null
	typing = true
	await tick()
	typeInput?.focus()
}

function typeInputChanged(event: Event & { currentTarget: HTMLInputElement }) {
	const input = event.currentTarget
	const clean = cleanCode(input.value)
	if (input.value !== clean) {
		const at = input.selectionStart
		// The caret stays after the same character, less the spaces dropped before it.
		const caret = at === null ? null : cleanCode(input.value.slice(0, at)).length
		input.value = clean
		if (caret !== null) input.setSelectionRange(caret, caret)
	}
	typed = clean
}

/** Closes the typing row and puts focus back on ⋯, which opened it. */
async function stopTyping() {
	typing = false
	await tick()
	moreButton?.focus()
}

/** Enter or Done: applies a code that reads, once; one that does not keeps the row open with its issue. */
function commitTyped() {
	if (reading.kind !== "ok") return
	if (typed !== sent) {
		sent = typed
		ontypecode(typed)
	}
	void stopTyping()
}

function typeKeydown(event: KeyboardEvent) {
	if (event.key === "Escape") {
		event.preventDefault()
		void stopTyping()
	} else if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
		event.preventDefault()
		commitTyped()
	}
}

/** Focus leaving the row closes it; when it goes nowhere (the row is gone) it returns to ⋯. */
function typingFocusout(event: FocusEvent) {
	const next = event.relatedTarget as Node | null
	if (next !== null && (event.currentTarget as HTMLElement).contains(next)) return
	if (next === null) void stopTyping()
	else typing = false
}

// The ⋯ menu.
let menuOpen = $state(false)
/** Delete was pressed once and now asks to be pressed again; closing the menu takes the question back. */
let arming = $state(false)
$effect(() => {
	if (!menuOpen) arming = false
})
let menuWrap = $state<HTMLElement | null>(null)
let menu = $state<HTMLElement | null>(null)
let moreButton = $state<HTMLButtonElement | null>(null)

/** Focus leaving the menu closes it; when it goes nowhere it returns to ⋯. */
function menuFocusout(event: FocusEvent) {
	const next = event.relatedTarget as Node | null
	// Already closing (an item was chosen), or focus stays inside: nothing to do.
	if (!menuOpen || (next !== null && menuWrap?.contains(next))) return
	menuOpen = false
	if (next === null) moreButton?.focus()
}

async function toggleMenu() {
	menuOpen = !menuOpen
	if (!menuOpen) {
		moreButton?.focus()
		return
	}
	await tick()
	menu?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
}

function menuKeydown(event: KeyboardEvent) {
	if (menu === null) return
	const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))
	const at = items.indexOf(event.target as HTMLElement)
	if (event.key === "Escape") {
		event.preventDefault()
		menuOpen = false
		moreButton?.focus()
	} else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
		event.preventDefault()
		const step = event.key === "ArrowDown" ? 1 : -1
		items[(at + step + items.length) % items.length]?.focus()
	}
}

/**
 * Safari and iOS give a pressed button no focus: focus leaves the typing row or
 * the menu for nowhere, which closes it before the click lands. Stopping the
 * press at mousedown keeps focus where it is, so the click arrives.
 */
const keepFocus = (event: MouseEvent) => event.preventDefault()

/** The first press asks, as a saved row's Delete does; the second, on the same item, deletes. */
function deleteItem() {
	if (!arming) {
		arming = true
		return
	}
	void choose(ondelete)
}

/** Runs a menu item; focus, still on the item, goes back to ⋯ if the editor is still there. */
async function choose(action: () => void) {
	menuOpen = false
	action()
	await tick()
	if (moreButton?.isConnected && !typing) moreButton.focus()
}

function saveOrUpdate() {
	if (saved === null) onsave()
	else if (canUpdate) onupdate()
}

/** Ctrl/Cmd+Enter saves or updates from anywhere in the editor; a click outside the menu closes it. */
function onkeydown(event: KeyboardEvent) {
	if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return
	const target = event.target as Node | null
	if (target === null || !(body?.contains(target) || foot?.contains(target))) return
	event.preventDefault()
	saveOrUpdate()
}

function onclick(event: MouseEvent) {
	if (menuOpen && menuWrap !== null && !menuWrap.contains(event.target as Node)) menuOpen = false
}
</script>

<svelte:document {onkeydown} {onclick} />

<Panel
	id="editor"
	title={draft.from === null ? m.combi.editor.newTitle : m.combi.editor.editTitle}
	{open}
	back={view}
	{onclose}
	closeLabel={view ? m.combi.editor.back : m.frame.close}
	resizeLabel={m.frame.resize}>
	<div class="editor" bind:this={body}>
		<div class="head">
			<CodeDisplay {code} {summary} {hints} onjump={jump} canJump={(group) => canJump(draft, group)} />
			{#if typing}
				<div row class="typing" onfocusout={typingFocusout}>
					<input
						bind:this={typeInput}
						type="text"
						name="code"
						class="type-code"
						aria-label={m.combi.editor.code}
						aria-describedby="{uid}-type-status"
						aria-invalid={reading.kind === "error" ? "true" : undefined}
						autocapitalize="characters"
						autocomplete="off"
						spellcheck="false"
						value={typed}
						oninput={typeInputChanged}
						onkeydown={typeKeydown}>
					<Button onmousedown={keepFocus} onclick={commitTyped}>{m.combi.editor.done}</Button>
				</div>
				<p class="type-status" class:error={reading.kind === "error"} id="{uid}-type-status" aria-live="polite">
					{reading.text}
				</p>
			{/if}
			{#if sharing}
				<ShareBox entry={{ code, note: draft.note, rounds: keptRounds(draft) }} />
			{/if}
		</div>

		<div class="tabs">
			<Tabs label={m.combi.editor.sections} {tabs} value={tab} onchange={pickTab} />
		</div>

		{#each TAB_NAMES as name (name)}
			<div class="tabpanel" role="tabpanel" aria-label={m.combi.editor.tabs[name]} hidden={name !== tab}>
				{#if name === tab}
					{#if name === "main"}
						<EditorMainTab {uid} {draft} {m} {onchange} />
					{:else if name === "cookies"}
						<EditorRolesTab {uid} {draft} {m} {role} onrole={(next) => (role = next)} {onchange} />
					{:else if name === "treasures"}
						<EditorTreasuresTab {uid} {draft} {m} {onchange} />
					{:else if name === "boosts"}
						<EditorBoostsTab {uid} {draft} {m} {onchange} />
					{:else}
						<EditorRunLogTab {uid} {draft} {m} {onchange} />
					{/if}
				{/if}
			</div>
		{/each}
	</div>

	{#snippet actions()}
		<div row class="foot" bind:this={foot}>
			<Button variant="primary" onclick={oncopy}>{m.combi.editor.copy}</Button>
			<Button aria-expanded={sharing} onclick={() => (sharing = !sharing)}>{m.combi.editor.share}</Button>
			{#if saved === null}
				<Button onclick={onsave}>{m.combi.editor.save}</Button>
			{:else if canUpdate}
				<Button onclick={onupdate}>{m.combi.editor.update}</Button>
			{/if}
			<div class="menu-wrap" bind:this={menuWrap} onfocusout={menuFocusout}>
				<button
					bind:this={moreButton}
					type="button"
					class="more"
					aria-label={m.combi.editor.more}
					title={m.combi.editor.more}
					aria-haspopup="menu"
					aria-expanded={menuOpen}
					onmousedown={keepFocus}
					onclick={toggleMenu}>
					⋯
				</button>
				{#if menuOpen}
					<div
						class="menu"
						role="menu"
						tabindex="-1"
						aria-label={m.combi.editor.more}
						bind:this={menu}
						onmousedown={keepFocus}
						onkeydown={menuKeydown}>
						<button type="button" role="menuitem" onclick={startTyping}>{m.combi.editor.typeCode}</button>
						<button type="button" role="menuitem" onclick={() => choose(onreset)}>{m.combi.editor.reset}</button>
						{#if canSaveAsNew}
							<button type="button" role="menuitem" onclick={() => choose(onsaveasnew)}>
								{m.combi.editor.saveAsNew}
							</button>
						{/if}
						{#if editing}
							<button type="button" role="menuitem" class="danger" class:armed={arming} onclick={deleteItem}>
								{arming ? m.combi.editor.confirmDelete : m.combi.editor.delete}
							</button>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/snippet}
</Panel>

<style>
.editor {
	gap: var(--gap);
	min-width: 0;
}

.head {
	gap: var(--stack);
}

.typing {
	align-items: center;
	gap: var(--stack);
}

.type-code {
	flex: 1;
	min-width: 0;
	min-height: var(--ctl);
	padding: 3px 14px;
	border: var(--border) solid var(--ink);
	border-radius: var(--radius-ctl);
	background: var(--surface-2);
	color: var(--code);
	font-family: var(--mono);
	font-size: 1rem;
}

.type-code[aria-invalid="true"] {
	border-color: var(--danger);
}

.type-status {
	margin: 0;
	color: var(--muted);
	font-size: 0.8125rem;
}

.type-status.error {
	color: var(--danger);
}

.tabpanel {
	gap: var(--pad);
	min-width: 0;
	padding-block: var(--stack) var(--pad);
}

.foot {
	flex-wrap: wrap;
	align-items: center;
	gap: var(--stack);
	min-width: 0;
}

.foot > :global(.btn) {
	flex: none;
}

@media (pointer: coarse) {
	.more,
	.type-code {
		min-height: var(--tap);
	}
}

.menu-wrap {
	position: relative;
}

/* ⋯ opens the menu: a round sticker beside the actions. */
.more {
	display: grid;
	flex: none;
	place-items: center;
	min-width: var(--ctl);
	min-height: var(--ctl);
	border: var(--border) solid var(--ink);
	border-radius: var(--radius-ctl);
	background: var(--surface);
	color: var(--text);
	font: inherit;
	cursor: pointer;
}

.more:hover,
.more[aria-expanded="true"] {
	background: var(--hover);
}

.menu {
	position: absolute;
	right: 0;
	top: calc(100% + 6px);
	z-index: var(--z-raised);
	min-width: 180px;
	padding: 4px;
	border: var(--border) solid var(--ink);
	border-radius: var(--radius-sm);
	background: var(--surface);
	box-shadow: var(--shadow-pop);
}

.menu button {
	padding: 7px 12px;
	border: 0;
	border-radius: calc(var(--radius-sm) - 4px);
	background: none;
	color: var(--text);
	font: inherit;
	text-align: start;
	cursor: pointer;
}

.menu button:hover,
.menu button:focus-visible {
	background: var(--hover);
}

.menu .danger {
	color: var(--danger);
}

/* Armed, Delete fills in red, as a saved row's Delete for good does. */
.menu .danger.armed,
.menu .danger.armed:hover,
.menu .danger.armed:focus-visible {
	background: var(--danger);
	color: var(--on-danger);
}
</style>
