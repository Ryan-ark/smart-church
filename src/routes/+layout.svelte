<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import type { LayoutData } from './$types';
	import favicon from '$lib/assets/favicon.svg';
	import { appConfig } from '$config/app';

	type NavIcon =
		| 'home'
		| 'attendance'
		| 'scan'
		| 'members'
		| 'live'
		| 'roles'
		| 'users';
	type RouteMeta = {
		title: string;
		eyebrow?: string;
		backHref?: string;
		showMobileHeader?: boolean;
	};

	let {
		data,
		children
	}: { data: LayoutData; children: import('svelte').Snippet } = $props();

	function getPrimaryNav() {
		return [
			{ label: 'Dashboard', href: '/', icon: 'home' as const, visible: true },
			{
				label: 'Members',
				href: '/members',
				icon: 'members' as const,
				visible: data.auth.permissions.view_members
			},
			{
				label: 'Attendance',
				href: '/attendance',
				icon: 'attendance' as const,
				visible: data.auth.permissions.view_attendance
			},
			{
				label: 'QR Scanner',
				href: '/scanner',
				icon: 'scan' as const,
				visible: data.auth.permissions.scan_qr
			},
			{
				label: 'Live',
				href: '/live',
				icon: 'live' as const,
				visible: data.auth.permissions.view_livestream
			},
			{
				label: 'Roles',
				href: '/roles',
				icon: 'roles' as const,
				visible: data.auth.permissions.view_roles
			},
			{
				label: 'Users',
				href: '/users',
				icon: 'users' as const,
				visible: data.auth.permissions.manage_users
			}
		];
	}

	function getMobileNav() {
		return [
			{
				label: 'Home',
				href: '/',
				icon: 'home' as const,
				emphasis: false,
				visible: true
			},
			{
				label: 'Attendance',
				href: '/attendance',
				icon: 'attendance' as const,
				emphasis: false,
				visible: data.auth.permissions.view_attendance
			},
			{
				label: 'Scan',
				href: '/scanner',
				icon: 'scan' as const,
				emphasis: true,
				visible: data.auth.permissions.scan_qr
			},
			{
				label: 'Members',
				href: '/members',
				icon: 'members' as const,
				emphasis: false,
				visible: data.auth.permissions.view_members
			},
			{
				label: 'Live',
				href: '/live',
				icon: 'live' as const,
				emphasis: false,
				visible: data.auth.permissions.view_livestream
			}
		];
	}

	function isRouteActive(href: string, pathname: string) {
		return href === '/'
			? pathname === '/'
			: pathname === href || pathname.startsWith(`${href}/`);
	}

	function getRouteMeta(pathname: string): RouteMeta | null {
		if (pathname === '/' || pathname === '/login' || pathname === '/scanner') {
			return null;
		}

		if (pathname === '/members') {
			return {
				title: 'Members',
				eyebrow: 'Church Directory',
				showMobileHeader: true
			};
		}

		if (pathname.startsWith('/members/') && pathname.endsWith('/qr')) {
			return {
				title: 'Member QR',
				backHref: '/members'
			};
		}

		if (pathname === '/attendance') {
			return {
				title: 'Attendance',
				eyebrow: 'Operations Hub',
				showMobileHeader: true
			};
		}

		if (pathname.startsWith('/attendance/logs')) {
			return {
				title: 'Attendance Logs',
				backHref: '/attendance'
			};
		}

		if (pathname.startsWith('/attendance/manual')) {
			return {
				title: 'Manual Attendance',
				backHref: '/attendance'
			};
		}

		if (/^\/attendance\/events\/[^/]+\/edit$/.test(pathname)) {
			return {
				title: 'Edit Event',
				backHref: '/attendance'
			};
		}

		if (/^\/attendance\/events\/[^/]+$/.test(pathname)) {
			return {
				title: 'Event Details',
				backHref: '/attendance'
			};
		}

		if (pathname === '/live' || pathname.startsWith('/live/')) {
			return {
				title: 'Live',
				eyebrow: 'Broadcast',
				showMobileHeader: pathname === '/live'
			};
		}

		if (pathname === '/roles') {
			return {
				title: 'Roles',
				eyebrow: 'Access Control',
				showMobileHeader: true
			};
		}

		if (pathname === '/roles/create') {
			return {
				title: 'Create Role',
				backHref: '/roles'
			};
		}

		if (/^\/roles\/[^/]+\/edit$/.test(pathname)) {
			return {
				title: 'Edit Role',
				backHref: '/roles'
			};
		}

		if (pathname === '/users') {
			return {
				title: 'Users',
				eyebrow: 'Workspace Access',
				showMobileHeader: true
			};
		}

		return {
			title: appConfig.name,
			showMobileHeader: true
		};
	}

	function getIconPath(icon: NavIcon) {
		switch (icon) {
			case 'home':
				return 'M3 10.75 12 3l9 7.75V21a1 1 0 0 1-1 1h-5.5v-7h-5v7H4a1 1 0 0 1-1-1z';
			case 'attendance':
				return 'M7 3v3m10-3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm3 8h6m-6 4h4';
			case 'scan':
				return 'M7 4H5a1 1 0 0 0-1 1v2m0 10v2a1 1 0 0 0 1 1h2m10 0h2a1 1 0 0 0 1-1v-2m0-10V5a1 1 0 0 0-1-1h-2M8 12h8';
			case 'members':
				return 'M16 20a4 4 0 0 0-8 0m10-8a3 3 0 1 0-2.999-3A3 3 0 0 0 18 12zM12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4z';
			case 'live':
				return 'M4 8.5a9.5 9.5 0 0 1 16 0M7 12a6 6 0 0 1 10 0M10.75 15.5a2.5 2.5 0 1 1 2.5 0v3.75h-2.5z';
			case 'roles':
				return 'M12 3 4 7v5c0 5.25 3.4 8.77 8 10 4.6-1.23 8-4.75 8-10V7zm0 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z';
			case 'users':
				return 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 9a7 7 0 0 1 14 0';
		}
	}

	const pathname = $derived(page.url.pathname);
	const routeMeta = $derived(getRouteMeta(pathname));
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
				<a
					class="font-display text-2xl font-bold text-ink no-underline"
					href="/"
				>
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
					<button class="sidebar-link w-full text-left" type="submit"
						>Logout</button
					>
				</form>
			</div>
		</aside>
	{/if}

	<div class="main-shell">
		{#if data.auth.isAuthenticated}
			<header class="topbar-shell hidden lg:flex">
				<div>
					<p class="kicker">Smart Church Workspace</p>
					<h1 class="mt-2 font-display text-3xl font-semibold text-ink">
						{appConfig.name}
					</h1>
				</div>

				<div
					class="rounded-full border border-line/80 bg-white/80 px-4 py-2 text-sm text-ink"
				>
					{data.auth.user?.name}
					<span class="text-muted">({data.auth.role})</span>
				</div>
			</header>
		{/if}

		<main class="route-content">
			{#if data.auth.isAuthenticated && routeMeta?.showMobileHeader}
				<div class="mobile-route-header">
					<div>
						{#if routeMeta.eyebrow}
							<p class="kicker">{routeMeta.eyebrow}</p>
						{/if}
						<h1
							class="mt-2 font-display text-[2rem] font-semibold tracking-tight text-ink"
						>
							{routeMeta.title}
						</h1>
					</div>

					{#if routeMeta.backHref}
						<a
							class="mobile-header-back"
							href={routeMeta.backHref}
							aria-label="Go back"
						>
							<svg
								viewBox="0 0 24 24"
								class="h-5 w-5 fill-none stroke-current stroke-[1.8]"
							>
								<path
									d="M15 18 9 12l6-6"
									stroke-linecap="round"
									stroke-linejoin="round"
								></path>
							</svg>
						</a>
					{:else}
						<span class="mobile-header-chip">{data.auth.role}</span>
					{/if}
				</div>
			{/if}

			{@render children()}
		</main>
	</div>

	{#if data.auth.isAuthenticated}
		<nav class="mobile-bottom-nav">
			{#each getMobileNav().filter((item) => item.visible) as item}
				<a
					class="mobile-bottom-link"
					href={item.href}
					data-active={isRouteActive(item.href, pathname)}
					data-emphasis={item.emphasis}
				>
					<span class="mobile-bottom-link-icon" aria-hidden="true">
						<svg
							viewBox="0 0 24 24"
							class="h-5 w-5 fill-none stroke-current stroke-[1.8]"
						>
							<path
								d={getIconPath(item.icon)}
								stroke-linecap="round"
								stroke-linejoin="round"
							></path>
						</svg>
					</span>
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>
	{/if}
</div>
