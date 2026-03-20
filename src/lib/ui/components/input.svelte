<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';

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
		aria-invalid={Boolean(error)}
		class={cn(
			'border-input dark:bg-input/30 text-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-12 w-full min-w-0 rounded-[1.15rem] border px-4 py-3.5 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:ring-3 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
			error
				? 'border-danger/70 focus-visible:border-danger focus-visible:ring-danger/30'
				: 'border-line bg-white focus-visible:border-brand focus-visible:ring-brand/30',
			className
		)}
		{...rest}
	/>
	{#if error}
		<span class="text-sm text-danger">{error}</span>
	{/if}
</label>
