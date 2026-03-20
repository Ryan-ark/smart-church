<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { Textarea as ShadTextarea } from '$lib/components/ui/textarea';
	import { cn } from '$lib/utils';

	type Props = HTMLTextareaAttributes & {
		label: string;
		error?: string;
	};

	let { label, error, id, class: className = '', ...rest }: Props = $props();
</script>

<label class="flex flex-col gap-2 text-sm font-medium text-ink" for={id}>
	<span class="text-[0.95rem]">{label}</span>
	<ShadTextarea
		{id}
		aria-invalid={Boolean(error)}
		class={cn(
			'min-h-32 rounded-[1.25rem] px-4 py-3.5 text-sm shadow-sm transition placeholder:text-muted',
			error
				? 'border-danger/70 focus-visible:border-danger focus-visible:ring-danger/30'
				: 'border-line bg-white focus-visible:border-brand focus-visible:ring-brand/30',
			className
		)}
		{...rest}
	></ShadTextarea>
	{#if error}
		<span class="text-sm text-danger">{error}</span>
	{/if}
</label>
