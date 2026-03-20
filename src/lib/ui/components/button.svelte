<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

	type Props = HTMLButtonAttributes & {
		children?: Snippet;
		variant?: Variant;
		block?: boolean;
	};

	const variantClasses: Record<Variant, string> = {
		primary:
			'bg-brand text-white hover:bg-brand-strong shadow-[var(--shadow-soft)]',
		secondary: 'bg-ink text-white hover:bg-ink/90 shadow-[var(--shadow-soft)]',
		ghost: 'border border-line bg-white/85 text-ink hover:bg-brand-soft/40',
		danger: 'bg-danger text-white hover:bg-danger/90'
	};

	let {
		children,
		variant = 'primary',
		block = false,
		class: className = '',
		...rest
	}: Props = $props();
</script>

<button
	class={`inline-flex min-h-12 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${block ? 'w-full' : ''} ${className}`}
	{...rest}
>
	{@render children?.()}
</button>
