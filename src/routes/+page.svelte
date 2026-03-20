<script lang="ts">
	import type { PageData } from './$types';

	import Button from '$ui/components/button.svelte';

	let { data }: { data: PageData } = $props();

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}

	function getGreeting() {
		const hour = new Date().getHours();

		if (hour < 12) {
			return 'Good morning';
		}

		if (hour < 18) {
			return 'Good afternoon';
		}

		return 'Good evening';
	}

	function getFeaturedCard() {
		if (data.summary.activeLivestream > 0) {
			return {
				eyebrow: 'Live Right Now',
				title: 'Your church stream is active',
				copy: 'Jump straight into the live room and keep the congregation experience front and center.',
				href: '/live',
				cta: 'Open live'
			};
		}

		const nextEvent = data.summary.upcomingEvents[0];

		if (nextEvent) {
			return {
				eyebrow: nextEvent.eventType.replace('_', ' '),
				title: nextEvent.title,
				copy:
					nextEvent.description ||
					'The next scheduled service is ready for attendance and scanner workflows.',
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
	const quickActions = $derived(
		[
			data.auth.permissions.scan_qr
				? { label: 'Scan QR', href: '/scanner', copy: 'Fast entry' }
				: null,
			data.auth.permissions.view_attendance
				? { label: 'Attendance', href: '/attendance', copy: 'Today and logs' }
				: null,
			data.auth.permissions.view_members
				? { label: 'Members', href: '/members', copy: 'Directory' }
				: null,
			data.auth.permissions.view_livestream
				? { label: 'Live', href: '/live', copy: 'Broadcast' }
				: null
		].filter(Boolean) as { label: string; href: string; copy: string }[]
	);

	const todaySnapshot = $derived([
		{
			label: 'Today attendance',
			value: data.summary.attendanceToday,
			copy: 'Records already captured across current church events.'
		},
		{
			label: 'Members',
			value: data.summary.totalMembers,
			copy: 'Directory records available for attendance and care follow-up.'
		},
		{
			label: 'Live rooms',
			value: data.summary.activeLivestream,
			copy: 'Broadcast sessions active for the congregation right now.'
		},
		{
			label: 'Upcoming events',
			value: data.summary.upcomingEvents.length,
			copy: 'Services and ministry activities scheduled next.'
		}
	]);
</script>

<section class="workspace-page">
	<header class="page-header dashboard-mobile-hero text-white">
		<div class="page-header-grid">
			<div>
				<p class="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">
					{getGreeting()}
				</p>
				<h1 class="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
					{data.auth.user?.name?.split(' ')[0] || 'Team'}, keep church operations moving.
				</h1>
				<p class="mt-4 max-w-2xl text-sm leading-7 text-white/76 sm:text-base">
					Use the dashboard as the desktop home for attendance, scanner readiness,
					member care, and live service oversight.
				</p>
			</div>

			<div class="action-strip">
				<a href={featuredCard.href}>
					<Button class="bg-white text-brand-strong hover:bg-white/94">
						{featuredCard.cta}
					</Button>
				</a>
				{#if data.auth.permissions.scan_qr}
					<a href="/scanner">
						<Button
							variant="ghost"
							class="border-white/20 bg-white/10 text-white hover:bg-white/16"
						>
							Open scanner
						</Button>
					</a>
				{/if}
			</div>
		</div>

		<div class="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
			{#each todaySnapshot as item}
				<div class="rounded-[1.4rem] border border-white/14 bg-white/10 px-4 py-4">
					<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/62">
						{item.label}
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-white">
						{item.value}
					</p>
					<p class="mt-2 text-sm leading-6 text-white/72">{item.copy}</p>
				</div>
			{/each}
		</div>
	</header>

	<div class="workspace-grid">
		<div class="space-y-6">
			<section class="section-card">
				<div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
					<div>
						<p class="kicker">{featuredCard.eyebrow}</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
							{featuredCard.title}
						</h2>
						<p class="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
							{featuredCard.copy}
						</p>
					</div>

					<span class="badge-muted">{data.auth.role}</span>
				</div>
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Action Queue</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Start the next church task
						</h2>
					</div>
				</div>

				<div class="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
					{#each quickActions as action}
						<a
							class="desktop-surface block px-4 py-5 text-ink no-underline transition hover:-translate-y-0.5"
							href={action.href}
						>
							<p class="font-semibold">{action.label}</p>
							<p class="mt-2 text-sm leading-6 text-muted">{action.copy}</p>
						</a>
					{/each}
				</div>
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Upcoming Events</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Next scheduled services
						</h2>
					</div>
					<a class="text-sm font-semibold no-underline" href="/attendance">
						Open attendance
					</a>
				</div>

				{#if data.summary.upcomingEvents.length === 0}
					<div class="mt-6">
						<p class="rounded-[1.4rem] border border-dashed border-line bg-canvas/80 px-5 py-6 text-sm text-muted">
							No church events have been scheduled yet. Create the next service in the attendance
							workspace to prepare QR and manual check-in.
						</p>
					</div>
				{:else}
					<div class="mt-6 space-y-4">
						{#each data.summary.upcomingEvents.slice(0, 4) as event}
							<a
								class="desktop-surface block p-5 text-ink no-underline transition hover:-translate-y-0.5"
								href="/attendance"
							>
								<div class="flex flex-wrap items-start justify-between gap-3">
									<div class="min-w-0 flex-1">
										<h3 class="font-display text-2xl font-semibold text-ink">
											{event.title}
										</h3>
										<p class="mt-2 text-sm leading-6 text-muted">
											{event.description || 'No event description has been added yet.'}
										</p>
									</div>
									<span class="badge-brand">{event.eventType.replace('_', ' ')}</span>
								</div>
								<p class="mt-4 text-sm text-muted">{formatDate(event.eventDate)}</p>
							</a>
						{/each}
					</div>
				{/if}
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Attendance Activity</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Today&apos;s operating context
						</h2>
					</div>
				</div>

				<div class="mt-6 grid gap-4 md:grid-cols-3">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Scanner readiness
						</p>
						<p class="mt-3 text-sm leading-7 text-muted">
							QR check-in remains one click away for desk and entry volunteers.
						</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Attendance movement
						</p>
						<p class="mt-3 text-sm leading-7 text-muted">
							{data.summary.attendanceToday} attendance records have already been captured today.
						</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Live support
						</p>
						<p class="mt-3 text-sm leading-7 text-muted">
							{data.summary.activeLivestream > 0
								? 'A livestream is currently active and available for broadcast oversight.'
								: 'No livestream is active right now. The live workspace is ready for the next service.'}
						</p>
					</div>
				</div>
			</section>
		</div>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Summary</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					At a glance
				</h2>
				<div class="mt-6 space-y-3">
					{#each todaySnapshot as item}
						<div class="metric-card">
							<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
								{item.label}
							</p>
							<p class="mt-2 font-display text-3xl font-semibold text-ink">{item.value}</p>
						</div>
					{/each}
				</div>
			</section>

			<section class="section-card">
				<p class="kicker">Quick Links</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Operational shortcuts
				</h2>
				<div class="mt-6 space-y-3">
					<a class="aside-card block text-ink no-underline" href="/attendance">
						<p class="font-semibold">Attendance workspace</p>
						<p class="mt-2 text-sm leading-6 text-muted">
							Review events, logs, and the latest check-in activity.
						</p>
					</a>
					{#if data.auth.permissions.view_members}
						<a class="aside-card block text-ink no-underline" href="/members">
							<p class="font-semibold">Member directory</p>
							<p class="mt-2 text-sm leading-6 text-muted">
								Search members, open QR cards, and review directory coverage.
							</p>
						</a>
					{/if}
					{#if data.auth.permissions.view_livestream}
						<a class="aside-card block text-ink no-underline" href="/live">
							<p class="font-semibold">Livestream hub</p>
							<p class="mt-2 text-sm leading-6 text-muted">
								Monitor the current service stream and supporting context panels.
							</p>
						</a>
					{/if}
				</div>
			</section>
		</aside>
	</div>
</section>
