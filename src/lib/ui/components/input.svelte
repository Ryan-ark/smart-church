<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & {
		label: string;
		error?: string;
	};

	let { label, error, id, class: className = '', ...rest }: Props = $props();
</script>

<label class="flex flex-col gap-2 text-sm font-medium text-ink" for={id}>
	<span class="text-[0.95rem]">{label}</span>
	<input
		{id}
		class={`w-full rounded-[1.15rem] border px-4 py-3.5 text-sm shadow-sm transition placeholder:text-muted focus:border-brand focus:ring-brand ${error ? 'border-danger/70 focus:border-danger focus:ring-danger' : 'border-line bg-white'} ${className}`}
		{...rest}
	/>
	{#if error}
		<span class="text-sm text-danger">{error}</span>
	{/if}
</label>
