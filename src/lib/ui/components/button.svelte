<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
	type Size = 'sm' | 'md' | 'lg';

	type Props = HTMLButtonAttributes & {
		children?: Snippet;
		variant?: Variant;
		size?: Size;
		block?: boolean;
	};

	const variantClasses: Record<Variant, string> = {
		primary:
			'bg-brand text-white hover:bg-brand-strong shadow-[var(--shadow-soft)]',
		secondary: 'bg-ink text-white hover:bg-ink/90 shadow-[var(--shadow-soft)]',
		ghost:
			'border border-line bg-white/88 text-ink hover:border-brand/20 hover:bg-brand-soft/30',
		danger: 'bg-danger text-white hover:bg-danger/90'
	};

	const sizeClasses: Record<Size, string> = {
		sm: 'min-h-10 rounded-[1rem] px-4 py-2.5 text-sm',
		md: 'min-h-12 rounded-full px-5 py-3 text-sm',
		lg: 'min-h-[3.35rem] rounded-full px-6 py-3.5 text-sm'
	};

	let {
		children,
		variant = 'primary',
		size = 'md',
		block = false,
		class: className = '',
		...rest
	}: Props = $props();
</script>

<button
	class={`inline-flex items-center justify-center font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${block ? 'w-full' : ''} ${className}`}
	{...rest}
>
	{@render children?.()}
</button>
