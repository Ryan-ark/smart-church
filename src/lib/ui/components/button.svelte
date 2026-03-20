<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { buttonVariants } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
	type Size = 'sm' | 'md' | 'lg';

	type Props = HTMLButtonAttributes & {
		children?: Snippet;
		variant?: Variant;
		size?: Size;
		block?: boolean;
	};

	const variantMap: Record<Variant, 'default' | 'secondary' | 'outline' | 'destructive'> = {
		primary: 'default',
		secondary: 'secondary',
		ghost: 'outline',
		danger: 'destructive'
	};

	const sizeClasses: Record<Size, string> = {
		sm: 'h-10 rounded-[1rem] px-4 py-2.5 text-sm',
		md: 'h-11 rounded-full px-5 py-3 text-sm',
		lg: 'h-[3.35rem] rounded-full px-6 py-3.5 text-sm'
	};

	const variantClasses: Record<Variant, string> = {
		primary: 'bg-brand text-white hover:bg-brand-strong shadow-[var(--shadow-soft)]',
		secondary: 'bg-ink text-white hover:bg-ink/90 shadow-[var(--shadow-soft)]',
		ghost:
			'border-line bg-white/88 text-ink hover:border-brand/20 hover:bg-brand-soft/30',
		danger: 'bg-danger text-white hover:bg-danger/90'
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
	class={cn(
		buttonVariants({ variant: variantMap[variant], size: 'default' }),
		'font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
		'border',
		sizeClasses[size],
		variantClasses[variant],
		block && 'w-full',
		className
	)}
	type={rest.type ?? 'button'}
	{...rest}
>
	{@render children?.()}
</button>
