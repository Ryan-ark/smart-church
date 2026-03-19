<script lang="ts">
	import '../app.css';
	import type { LayoutData } from './$types';
	import favicon from '$lib/assets/favicon.svg';
	import { appConfig } from '$config/app';

	let {
		data,
		children
	}: { data: LayoutData; children: import('svelte').Snippet } = $props();

	function getPrimaryNav() {
		return [
			{
				label: 'Dashboard',
				href: '/',
				visible: true
			},
			{
				label: 'Members',
				href: '/members',
				visible: data.auth.permissions.view_members
			},
			{
				label: 'Attendance',
				href: '/attendance',
				visible: data.auth.permissions.view_attendance
			},
			{
				label: 'QR Scanner',
				href: '/scanner',
				visible: data.auth.permissions.scan_qr
			},
			{
				label: 'Live',
				href: '/live',
				visible: data.auth.permissions.view_livestream
			},
			{
				label: 'Roles',
				href: '/roles',
				visible: data.auth.permissions.view_roles
			},
			{
				label: 'Users',
				href: '/users',
				visible: data.auth.permissions.manage_users
			}
		];
	}

	function getMobileNav() {
		return [
			{
				label: 'Home',
				href: '/',
				visible: true
			},
			{
				label: 'Attendance',
				href: '/attendance',
				visible: data.auth.permissions.view_attendance
			},
			{
				label: 'Scan',
				href: '/scanner',
				visible: data.auth.permissions.scan_qr
			},
			{
				label: 'Members',
				href: '/members',
				visible: data.auth.permissions.view_members
			},
			{
				label: 'Live',
				href: '/live',
				visible: data.auth.permissions.view_livestream
			},
			{
				label: 'Profile',
				href: '/users',
				visible: data.auth.permissions.manage_users
			}
		];
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{appConfig.name}</title>
	<meta name="description" content={appConfig.description} />
</svelte:head>

<div class="app-shell">
	{#if data.auth.isAuthenticated}
		<aside class="sidebar-shell">
			<div>
				<a class="font-display text-2xl font-bold text-ink no-underline" href="/">
					{appConfig.name}
				</a>
				<p class="mt-2 text-sm text-muted">
					Members, attendance, livestreams, and church administration.
				</p>
			</div>

			<nav class="mt-8 flex flex-col gap-2">
				{#each getPrimaryNav().filter((item) => item.visible) as item}
					<a class="sidebar-link" href={item.href}>{item.label}</a>
				{/each}
			</nav>

			<div class="mt-auto rounded-panel border border-line/70 bg-white/80 p-4">
				<p class="text-sm font-semibold text-ink">{data.auth.user?.name}</p>
				<p class="mt-1 text-sm text-muted">{data.auth.role}</p>
				<form class="mt-4" method="POST" action="/logout">
					<button class="sidebar-link w-full text-left" type="submit">Logout</button>
				</form>
			</div>
		</aside>
	{/if}

	<div class="main-shell">
		<header class="topbar-shell">
			<div>
				<p class="kicker">Smart Church Workspace</p>
				<h1 class="mt-2 font-display text-3xl font-semibold text-ink">
					{appConfig.name}
				</h1>
			</div>

			{#if data.auth.isAuthenticated && data.auth.user}
				<div class="rounded-full border border-line/80 bg-white/80 px-4 py-2 text-sm text-ink">
					{data.auth.user.name}
					<span class="text-muted">({data.auth.role})</span>
				</div>
			{:else}
				<a class="sidebar-link" href="/login">Login</a>
			{/if}
		</header>

		<main class="flex-1 pb-24 lg:pb-0">
			{@render children()}
		</main>
	</div>

	{#if data.auth.isAuthenticated}
		<nav class="mobile-bottom-nav">
			{#each getMobileNav().filter((item) => item.visible) as item}
				<a class="mobile-bottom-link" href={item.href}>{item.label}</a>
			{/each}
		</nav>
	{/if}
</div>
