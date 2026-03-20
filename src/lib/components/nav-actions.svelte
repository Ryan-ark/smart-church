<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Avatar, Fallback as AvatarFallback } from '$lib/components/ui/avatar';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';

	let {
		userName,
		role
	}: {
		userName?: string | null;
		role: string;
	} = $props();

	function getInitials(value?: string | null) {
		return (
			value
				?.split(' ')
				.filter(Boolean)
				.slice(0, 2)
				.map((part) => part[0]?.toUpperCase())
				.join('') || 'SC'
		);
	}
</script>

<div class="flex items-center gap-2 sm:gap-3">
	<Button
		type="button"
		variant="outline"
		class="text-muted-foreground hidden h-9 min-w-56 justify-start md:inline-flex"
	>
		<SearchIcon />
		<span>Search workspace</span>
	</Button>

	<div class="flex items-center gap-3 rounded-lg border bg-background px-3 py-2">
		<Avatar class="size-9 rounded-lg">
			<AvatarFallback class="rounded-lg bg-primary text-primary-foreground">
				{getInitials(userName)}
			</AvatarFallback>
		</Avatar>

		<div class="hidden min-w-0 sm:block">
			<p class="truncate text-sm font-medium text-foreground">{userName || 'Church Staff'}</p>
			<p class="text-muted-foreground text-xs">{role}</p>
		</div>

		<Badge variant="secondary" class="hidden md:inline-flex">
			{role}
		</Badge>
	</div>
</div>
