<script lang="ts">
	import '../app.css';

	import CalendarCheckIcon from '@lucide/svelte/icons/calendar-check';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import CircleUserRoundIcon from '@lucide/svelte/icons/circle-user-round';
	import HouseIcon from '@lucide/svelte/icons/house';
	import RadioTowerIcon from '@lucide/svelte/icons/radio-tower';
	import ScanQrCodeIcon from '@lucide/svelte/icons/scan-qr-code';
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { page } from '$app/state';
	import AppSidebar from '$lib/components/app-sidebar.svelte';
	import NavActions from '$lib/components/nav-actions.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import favicon from '$lib/assets/favicon.svg';
	import { appConfig } from '$config/app';
	import { ModeWatcher } from 'mode-watcher';
	import type { LayoutData } from './$types';

	type RouteMeta = {
		title: string;
		eyebrow?: string;
		backHref?: string;
	};

	let {
		data,
		children
	}: { data: LayoutData; children: import('svelte').Snippet } = $props();

	function getPrimaryNav() {
		return [
			{
				label: 'Overview',
				items: [{ label: 'Dashboard', href: '/', icon: HouseIcon, visible: true }]
			},
			{
				label: 'Operations',
				items: [
					{
						label: 'Members',
						href: '/members',
						icon: UsersIcon,
						visible: data.auth.permissions.view_members
					},
					{
						label: 'Attendance',
						href: '/attendance',
						icon: CalendarCheckIcon,
						visible: data.auth.permissions.view_attendance
					},
					{
						label: 'QR Scanner',
						href: '/scanner',
						icon: ScanQrCodeIcon,
						visible: data.auth.permissions.scan_qr
					},
					{
						label: 'Live',
						href: '/live',
						icon: RadioTowerIcon,
						visible: data.auth.permissions.view_livestream
					}
				]
			},
			{
				label: 'Administration',
				items: [
					{
						label: 'Roles',
						href: '/roles',
						icon: ShieldCheckIcon,
						visible: data.auth.permissions.view_roles
					},
					{
						label: 'Users',
						href: '/users',
						icon: CircleUserRoundIcon,
						visible: data.auth.permissions.manage_users
					}
				]
			}
		];
	}

	function getRouteMeta(pathname: string): RouteMeta | null {
		if (pathname === '/login') {
			return null;
		}

		if (pathname === '/') {
			return {
				title: 'Dashboard',
				eyebrow: 'Church Operations'
			};
		}

		if (pathname === '/scanner') {
			return {
				title: 'QR Scanner',
				eyebrow: 'Check-in Station'
			};
		}

		if (pathname === '/members') {
			return {
				title: 'Members',
				eyebrow: 'Directory'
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
				eyebrow: 'Operations Hub'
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
				eyebrow: 'Broadcast'
			};
		}

		if (pathname === '/roles') {
			return {
				title: 'Roles',
				eyebrow: 'Access Control'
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
				eyebrow: 'Workspace Access'
			};
		}

		return {
			title: appConfig.name,
			eyebrow: 'Smart Church Workspace'
		};
	}

	const pathname = $derived(page.url.pathname);
	const routeMeta = $derived(getRouteMeta(pathname));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{appConfig.name}</title>
	<meta name="description" content={appConfig.description} />
</svelte:head>

<ModeWatcher defaultMode="dark" themeColors={{ dark: '#020817', light: '#ffffff' }} />

{#if data.auth.isAuthenticated}
	<Sidebar.Provider>
		<AppSidebar
			groups={getPrimaryNav()}
			{pathname}
			userName={data.auth.user?.name}
			role={data.auth.role}
		/>

		<Sidebar.Inset class="bg-muted/30">
			<header class="bg-background/90 sticky top-0 z-30 border-b backdrop-blur">
				<div class="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6">
					<div class="flex min-w-0 items-center gap-3">
						<Sidebar.Trigger class="md:hidden" />

						<div class="min-w-0">
							{#if routeMeta?.eyebrow}
								<p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.2em]">
									{routeMeta.eyebrow}
								</p>
							{/if}

							<div class="mt-1 flex items-center gap-2">
								{#if routeMeta?.backHref}
									<Button href={routeMeta.backHref} variant="ghost" size="icon-sm">
										<ChevronLeftIcon />
									</Button>
								{/if}

								<h1 class="truncate text-lg font-semibold sm:text-2xl">
									{routeMeta?.title || appConfig.name}
								</h1>
							</div>
						</div>
					</div>

					<NavActions userName={data.auth.user?.name} role={data.auth.role} />
				</div>
			</header>

			<main class="route-content px-4 py-6 sm:px-6">
				{@render children()}
			</main>
		</Sidebar.Inset>
	</Sidebar.Provider>
{:else}
	{@render children()}
{/if}
