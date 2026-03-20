<script lang="ts">
	import type { PageData } from './$types';

	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import CalendarDaysIcon from '@lucide/svelte/icons/calendar-days';
	import RadioTowerIcon from '@lucide/svelte/icons/radio-tower';
	import ScanLineIcon from '@lucide/svelte/icons/scan-line';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';

	let { data }: { data: PageData } = $props();

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}

	function getGreeting() {
		const hour = new Date().getHours();

		if (hour < 12) return 'Good morning';
		if (hour < 18) return 'Good afternoon';
		return 'Good evening';
	}

	function getFeaturedCard() {
		if (data.summary.activeLivestream > 0) {
			return {
				eyebrow: 'Live Right Now',
				title: 'Your church stream is active',
				copy: 'Jump straight into the live room and keep the broadcast monitored from the dashboard shell.',
				href: '/live',
				cta: 'Open live'
			};
		}

		const nextEvent = data.summary.upcomingEvents[0];

		if (nextEvent) {
			return {
				eyebrow: 'Next Event',
				title: nextEvent.title,
				copy:
					nextEvent.description ||
					'The next scheduled service is ready for attendance, QR scanning, and volunteer handoff.',
				href: '/attendance',
				cta: 'View attendance'
			};
		}

		return {
			eyebrow: 'Next Step',
			title: 'Prepare the next service flow',
			copy: 'Members, attendance, and livestream routes are ready for the next ministry operation.',
			href: '/attendance',
			cta: 'Open attendance'
		};
	}

	const featuredCard = $derived(getFeaturedCard());
	const todaySnapshot = $derived([
		{
			label: 'Attendance today',
			value: data.summary.attendanceToday,
			copy: 'Records already captured for the current ministry day.',
			icon: ScanLineIcon
		},
		{
			label: 'Total members',
			value: data.summary.totalMembers,
			copy: 'Directory records ready for pastoral and attendance workflows.',
			icon: UsersIcon
		},
		{
			label: 'Live rooms',
			value: data.summary.activeLivestream,
			copy: 'Broadcast sessions currently active for the congregation.',
			icon: RadioTowerIcon
		},
		{
			label: 'Upcoming events',
			value: data.summary.upcomingEvents.length,
			copy: 'Services and gatherings scheduled next.',
			icon: CalendarDaysIcon
		}
	]);
	const quickActions = $derived(
		[
			data.auth.permissions.view_attendance
				? { label: 'Attendance', href: '/attendance', description: 'Manage events and logs' }
				: null,
			data.auth.permissions.view_members
				? { label: 'Members', href: '/members', description: 'Review the directory' }
				: null,
			data.auth.permissions.scan_qr
				? { label: 'QR Scanner', href: '/scanner', description: 'Open check-in mode' }
				: null,
			data.auth.permissions.view_livestream
				? { label: 'Live', href: '/live', description: 'Monitor the active room' }
				: null
		].filter(Boolean) as { label: string; href: string; description: string }[]
	);
	const chartValues = $derived([
		Math.max(data.summary.attendanceToday, 2),
		Math.max(Math.round(data.summary.totalMembers * 0.4), 6),
		Math.max(data.summary.upcomingEvents.length * 5, 4),
		Math.max(data.summary.activeLivestream * 8, 2)
	]);
</script>

<div class="workspace-page">
	<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
		<Card.Card class="overflow-hidden border-border/80">
			<Card.CardHeader class="border-b border-border/60 pb-5">
				<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
					<div class="space-y-3">
						<Badge variant="outline" class="w-fit">
							{getGreeting()}
						</Badge>
						<div>
							<Card.CardTitle class="text-3xl font-semibold tracking-tight sm:text-4xl">
								{data.auth.user?.name?.split(' ')[0] || 'Team'}, keep church operations moving.
							</Card.CardTitle>
							<Card.CardDescription class="mt-2 max-w-2xl text-sm leading-6">
								Use the dashboard as the dark operations home for attendance, members,
								livestream oversight, and scanner readiness.
							</Card.CardDescription>
						</div>
					</div>

					<div class="flex flex-wrap gap-2">
						<Button href={featuredCard.href}>{featuredCard.cta}</Button>
						{#if data.auth.permissions.scan_qr}
							<Button href="/scanner" variant="outline">Open scanner</Button>
						{/if}
					</div>
				</div>
			</Card.CardHeader>

			<Card.CardContent class="grid gap-4 pt-6 md:grid-cols-2 xl:grid-cols-4">
				{#each todaySnapshot as item}
					<div class="rounded-xl border bg-muted/30 p-4">
						<div class="flex items-center justify-between gap-3">
							<p class="text-muted-foreground text-sm font-medium">{item.label}</p>
							<item.icon class="text-muted-foreground size-4" />
						</div>
						<p class="mt-4 text-3xl font-semibold tracking-tight">{item.value}</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">{item.copy}</p>
					</div>
				{/each}
			</Card.CardContent>
		</Card.Card>

		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Session</Card.CardDescription>
				<Card.CardTitle class="text-xl">{data.auth.role}</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="space-y-4">
				<div class="space-y-2 rounded-xl border bg-muted/30 p-4">
					<p class="text-sm font-medium">Primary focus</p>
					<p class="text-muted-foreground text-sm leading-6">{featuredCard.copy}</p>
				</div>
				<div class="space-y-3">
					{#each quickActions.slice(0, 3) as action}
						<a
							class="flex items-center justify-between rounded-lg border px-3 py-2 text-sm no-underline transition-colors hover:bg-muted/50"
							href={action.href}
						>
							<span>{action.label}</span>
							<ArrowUpRightIcon class="size-4" />
						</a>
					{/each}
				</div>
			</Card.CardContent>
		</Card.Card>
	</div>

	<div class="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
		<Card.Card class="border-border/80">
			<Card.CardHeader class="flex flex-row items-start justify-between gap-4">
				<div>
					<Card.CardDescription>Overview</Card.CardDescription>
					<Card.CardTitle class="text-xl">Operational mix</Card.CardTitle>
				</div>
				<Badge variant="secondary">Today</Badge>
			</Card.CardHeader>
			<Card.CardContent class="space-y-6">
				<div class="grid h-64 grid-cols-4 items-end gap-4 rounded-xl border bg-muted/20 p-6">
					{#each chartValues as value, index}
						<div class="flex h-full flex-col justify-end gap-3">
							<div class="flex-1 rounded-md bg-muted/60"></div>
							<div
								class="rounded-md bg-primary/85"
								style={`height:${Math.min(100, value)}%`}
							></div>
							<p class="text-muted-foreground text-xs">
								{todaySnapshot[index]?.label}
							</p>
						</div>
					{/each}
				</div>

				<div class="grid gap-4 md:grid-cols-2">
					<div class="rounded-xl border bg-muted/20 p-4">
						<p class="text-muted-foreground text-sm">Featured action</p>
						<p class="mt-2 text-lg font-semibold">{featuredCard.title}</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">{featuredCard.copy}</p>
					</div>
					<div class="rounded-xl border bg-muted/20 p-4">
						<p class="text-muted-foreground text-sm">Workflow guidance</p>
						<p class="mt-2 text-lg font-semibold">Keep scanner and attendance coordinated</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">
							Use the attendance route for setup, the scanner for live capture, and members for
							follow-up records.
						</p>
					</div>
				</div>
			</Card.CardContent>
		</Card.Card>

		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Upcoming events</Card.CardDescription>
				<Card.CardTitle class="text-xl">Next scheduled services</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="space-y-3">
				{#if data.summary.upcomingEvents.length === 0}
					<div class="rounded-xl border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
						No church events have been scheduled yet. Create the next service in attendance to
						prepare QR and manual check-in.
					</div>
				{:else}
					{#each data.summary.upcomingEvents.slice(0, 5) as event}
						<a
							class="block rounded-xl border bg-muted/20 p-4 no-underline transition-colors hover:bg-muted/40"
							href="/attendance"
						>
							<div class="flex items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="truncate font-medium">{event.title}</p>
									<p class="text-muted-foreground mt-1 text-sm">
										{formatDate(event.eventDate)}
									</p>
								</div>
								<Badge variant="outline">{event.eventType.replace('_', ' ')}</Badge>
							</div>
						</a>
					{/each}
				{/if}
			</Card.CardContent>
		</Card.Card>
	</div>

	<Card.Card class="border-border/80">
		<Card.CardHeader class="flex flex-row items-center justify-between gap-4">
			<div>
				<Card.CardDescription>Quick actions</Card.CardDescription>
				<Card.CardTitle class="text-xl">Open the next church task</Card.CardTitle>
			</div>
			<Badge variant="outline">{quickActions.length} available</Badge>
		</Card.CardHeader>
		<Card.CardContent class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
			{#each quickActions as action}
				<a
					class="group block rounded-xl border bg-muted/20 p-4 no-underline transition-colors hover:bg-muted/40"
					href={action.href}
				>
					<div class="flex items-center justify-between gap-3">
						<p class="font-medium">{action.label}</p>
						<ArrowUpRightIcon class="text-muted-foreground size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
					</div>
					<p class="text-muted-foreground mt-2 text-sm leading-6">{action.description}</p>
				</a>
			{/each}
		</Card.CardContent>
	</Card.Card>
</div>
