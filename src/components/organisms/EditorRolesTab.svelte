<script lang="ts">
import type { Messages } from "#lib/i18n/messages"

import Chips from "#components/atoms/Chips.svelte"
import EntryPicker from "#components/molecules/EntryPicker.svelte"
import Field from "#components/molecules/Field.svelte"
import Overlay from "#components/molecules/Overlay.svelte"
import { type Draft, limitsFor, setRole } from "#lib/combi/draft"
import { entryOf, entryOptions, episodeName, ROLES, type Role, roleName, sectionOf } from "#lib/combi/editor"

interface Props {
	/** Prefix of every field id, unique to this editor. */
	uid: string
	draft: Draft
	m: Messages
	/** Whose picker is open, or null for none; the shell holds it so a jump from the code can open one. */
	role: Role | null
	onrole: (role: Role | null) => void
	onchange: (draft: Draft) => void
}

let { uid, draft, m, role, onrole, onchange }: Props = $props()

const loadout = $derived(draft.picks.loadout)
const noRelay = $derived(!limitsFor(draft).relay)
/** The relay's picker never opens on an episode with none. */
const open = $derived<Role | null>(role === "relay" && noRelay ? null : role)

const tiles = $derived(
	ROLES.map((value) => ({
		value,
		label: `${m.combi.describe.fields[value]}: ${roleName(value, loadout[value], m)}`,
		disabled: value === "relay" && noRelay,
		icon: loadout[value] === null ? null : entryOf(sectionOf(value), loadout[value]).src,
	})),
)

const help = $derived(ROLES.map((value) => m.combi.help[value]).join(" "))

function pick(id: string | null) {
	if (open === null) return
	onchange(setRole(draft, open, id))
	onrole(null)
}
</script>

<!-- The field id is `roles`, not one named after cookies: a content blocker hides those (project-components). -->
<Field
	id="{uid}-roles"
	label={m.combi.editor.tabs.cookies}
	{help}
	helpLabel={m.combi.editor.help}
	note={noRelay ? m.combi.editor.noRelay(episodeName(draft)) : undefined}>
	<Chips
		label={m.combi.editor.roles}
		options={tiles}
		value={[]}
		tiles
		opener
		onchange={([next]) => next && onrole(next as Role)} />
</Field>

{#if open !== null}
	<Overlay
		id="entry-picker"
		title={m.combi.describe.fields[open]}
		open={true}
		onclose={() => onrole(null)}
		closeLabel={m.frame.close}
		resizeLabel={m.frame.resize}
		expandLabel={m.frame.expand}
		focus={'[aria-pressed="true"]'}>
		{#snippet actions()}
			{#if loadout[open] !== null}
				<button type="button" class="clear" onclick={() => pick(null)}>{m.combi.editor.clear}</button>
			{/if}
		{/snippet}
		<EntryPicker
			label={m.combi.describe.fields[open]}
			searchLabel={m.combi.editor.search}
			noMatchLabel={m.combi.editor.noMatch}
			options={entryOptions(
				sectionOf(open),
				[loadout[open]],
				open === "pet" ? m.combi.editor.anyPet : m.combi.editor.anyCookie,
			)}
			value={loadout[open]}
			onpick={pick} />
	</Overlay>
{/if}

<style>
.clear {
	min-height: 32px;
	padding: 4px 12px;
	border: 1px solid var(--line);
	border-radius: var(--radius);
	background: var(--surface);
	color: var(--text);
	font: inherit;
	cursor: pointer;
}

@media (pointer: coarse) {
	.clear {
		min-height: var(--tap);
	}
}

.clear:hover {
	background: var(--hover);
}
</style>
