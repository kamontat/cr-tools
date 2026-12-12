<script lang="ts">
interface Props {
	label: string
	/** `icon` is an image URL; it is decorative, since the label already names the option. */
	options: { value: string; label: string; icon?: string | null; disabled?: boolean; count?: number }[]
	value: string[]
	multiple?: boolean
	/** Lay the options out as a grid of cells, the icon on top and the label centred under it, like the episodes. */
	tiles?: boolean
	/**
	 * Each option opens a pop-up rather than being picked: no pressed state,
	 * `aria-haspopup="dialog"`, and a click reports the option alone.
	 */
	opener?: boolean
	onchange: (value: string[]) => void
}

let { label, options, value, multiple = false, tiles = false, opener = false, onchange }: Props = $props()

function pick(option: string) {
	if (opener || !multiple) return onchange([option])
	onchange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])
}
</script>

<!-- biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own border and layout to a row of buttons -->
<div class="chips" class:tiles role="group" aria-label={label}>
	{#each options as option (option.value)}
		<button
			type="button"
			disabled={option.disabled}
			aria-pressed={opener ? undefined : value.includes(option.value)}
			aria-haspopup={opener ? "dialog" : undefined}
			onclick={() => pick(option.value)}>
			{#if option.icon}
				<img width={tiles ? 40 : 20} height={tiles ? 40 : 20} src={option.icon} alt="" loading="lazy">
			{/if}
			{#if !tiles && value.includes(option.value)}
				<span class="check" aria-hidden="true">✓</span>
			{/if}
			<span class="name">{option.label}</span>
			{#if option.count !== undefined}
				<span class="count" aria-hidden="true">{option.count}</span>
			{/if}
		</button>
	{/each}
</div>

<style>
.chips {
	display: flex;
	flex-flow: row wrap;
	gap: 6px;
}

/* Outlined pills; a picked one turns yellow and leads with a check mark. */
button {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	min-height: 26px;
	padding: 2px 10px;
	border: var(--border) solid var(--ink);
	border-radius: var(--radius-ctl);
	background: var(--surface);
	color: var(--text);
	font-family: var(--font-ui);
	font-size: 13px;
	cursor: pointer;
}

@media (pointer: coarse) {
	button {
		min-height: var(--tap);
	}
}

button:hover:not(:disabled, [aria-pressed="true"]) {
	background: var(--hover);
}

button[aria-pressed="true"] {
	background: var(--pick);
	color: var(--on-pick);
}

button:focus-visible {
	outline: 2px solid var(--accent);
	outline-offset: 2px;
}

button:disabled {
	opacity: 0.45;
	cursor: not-allowed;
}

.check {
	font-weight: 600;
}

/* How many the option would show: quieter than the label, digits in step down a list. */
.count {
	opacity: 0.7;
	font-size: 0.75rem;
	font-variant-numeric: tabular-nums;
}

img {
	width: 20px;
	height: 20px;
	border-radius: calc(var(--radius-sm) - 6px);
	object-fit: contain;
}

/* Tiles: the episode picker's cells — picture on top, label centred under it, the pick shown by colour alone. */
.tiles {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
	gap: 8px;
}

.tiles button {
	flex-direction: column;
	justify-content: center;
	gap: 4px;
	min-width: 0;
	min-height: 76px;
	padding: 6px 4px;
	border-color: var(--line);
	border-radius: var(--radius-sm);
	color: var(--muted);
	font-family: inherit;
	font-size: 0.75rem;
}

.tiles button[aria-pressed="true"] {
	border-color: var(--ink);
	color: var(--on-pick);
}

.tiles .name {
	max-width: 100%;
	text-align: center;
	overflow-wrap: anywhere;
}

.tiles img {
	width: 40px;
	height: 40px;
}
</style>
