<script lang="ts" module>
	import type { Component } from 'svelte';

	export type AppNavItem = {
		label: string;
		href: string;
		icon: Component;
		visible: boolean;
	};

	export type AppNavGroup = {
		label: string;
		items: AppNavItem[];
	};
</script>

<script lang="ts">
	import { appConfig } from '$config/app';
	import { Avatar, Fallback as AvatarFallback } from '$lib/components/ui/avatar';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import * as Sidebar from '$lib/components/ui/sidebar';

	let {
		groups,
		pathname,
		userName,
		role
	}: {
		groups: AppNavGroup[];
		pathname: string;
		userName?: string | null;
		role: string;
	} = $props();

	function isRouteActive(href: string, currentPath: string) {
		return href === '/' ? currentPath === '/' : currentPath === href || currentPath.startsWith(`${href}/`);
	}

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

<Sidebar.Root variant="inset">
	<Sidebar.Header class="border-sidebar-border border-b">
		<div class="flex flex-col gap-4 px-2 py-2">
			<a class="flex items-center gap-3 text-sidebar-foreground no-underline" href="/">
				<div class="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg text-sm font-semibold">
					SC
				</div>
				<div class="grid min-w-0 flex-1 text-left text-sm leading-tight">
					<span class="truncate font-semibold">{appConfig.name}</span>
					<span class="truncate text-xs text-sidebar-foreground/60">Church Workspace</span>
				</div>
			</a>
			<Badge variant="secondary" class="w-fit bg-sidebar-accent text-sidebar-accent-foreground">
				Authenticated Shell
			</Badge>
		</div>
	</Sidebar.Header>

	<Sidebar.Content>
		{#each groups as group}
			{#if group.items.some((item) => item.visible)}
				<Sidebar.Group>
					<Sidebar.GroupLabel>{group.label}</Sidebar.GroupLabel>
					<Sidebar.GroupContent>
						<Sidebar.Menu>
							{#each group.items.filter((item) => item.visible) as item}
								<Sidebar.MenuItem>
									<Sidebar.MenuButton
										isActive={isRouteActive(item.href, pathname)}
										tooltipContent={item.label}
									>
										{#snippet child({ props }: { props: Record<string, unknown> })}
											<a href={item.href} {...props}>
												<item.icon />
												<span>{item.label}</span>
											</a>
										{/snippet}
									</Sidebar.MenuButton>
								</Sidebar.MenuItem>
							{/each}
						</Sidebar.Menu>
					</Sidebar.GroupContent>
				</Sidebar.Group>
			{/if}
		{/each}
	</Sidebar.Content>

	<Sidebar.Footer class="border-sidebar-border border-t">
		<div class="flex items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-3">
			<Avatar class="size-10 rounded-lg">
				<AvatarFallback class="bg-sidebar-primary text-sidebar-primary-foreground rounded-lg">
					{getInitials(userName)}
				</AvatarFallback>
			</Avatar>
			<div class="min-w-0 flex-1">
				<p class="truncate text-sm font-medium text-sidebar-foreground">{userName || 'Church Staff'}</p>
				<p class="truncate text-xs text-sidebar-foreground/60">{role}</p>
			</div>
		</div>

		<form class="mt-3" method="POST" action="/logout">
			<Button type="submit" variant="outline" class="w-full justify-start border-sidebar-border">
				Logout
			</Button>
		</form>
	</Sidebar.Footer>

	<Sidebar.Rail />
</Sidebar.Root>
