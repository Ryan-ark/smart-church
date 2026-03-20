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
</script>

<section class="space-y-6">
	<div class="dashboard-mobile-hero rounded-[2rem] p-6 text-white sm:p-8">
		<div class="flex items-start justify-between gap-4">
			<div>
				<p
					class="text-xs font-semibold uppercase tracking-[0.24em] text-white/78"
				>
					{getGreeting()}
				</p>
				<h1
					class="mt-3 max-w-xl font-display text-4xl font-semibold tracking-tight sm:text-5xl"
				>
					{data.auth.user?.name?.split(' ')[0] || 'Team'}, ministry operations
					stay close at hand.
				</h1>
			</div>

			{#if data.auth.permissions.view_livestream}
				<a href="/live">
					<Button
						variant="ghost"
						class="border-white/25 bg-white/12 text-white hover:bg-white/18"
					>
						Go live
					</Button>
				</a>
			{/if}
		</div>

		<div class="mobile-search-bar mt-6 border-white/20 bg-white/14 text-white">
			<svg
				viewBox="0 0 24 24"
				class="h-5 w-5 shrink-0 fill-none stroke-current stroke-[1.8] text-white/75"
			>
				<path
					d="m21 21-4.35-4.35M10.75 18a7.25 7.25 0 1 1 0-14.5 7.25 7.25 0 0 1 0 14.5Z"
					stroke-linecap="round"
					stroke-linejoin="round"
				></path>
			</svg>
			<input
				aria-label="Quick search"
				placeholder="Search for members, attendance, or live rooms"
				readonly
				value=""
				class="placeholder:text-white/72 text-white"
			/>
		</div>

		<div class="mt-6 flex flex-wrap gap-3">
			<span class="mobile-stat-chip">Members {data.summary.totalMembers}</span>
			<span class="mobile-stat-chip"
				>Attendance today {data.summary.attendanceToday}</span
			>
			<span class="mobile-stat-chip"
				>Live now {data.summary.activeLivestream}</span
			>
		</div>
	</div>

	<div class="grid gap-6 lg:grid-cols-[1.18fr_0.82fr]">
		<section
			class="dashboard-feature-card rounded-[2rem] p-6 text-white sm:p-8"
		>
			<p
				class="text-xs font-semibold uppercase tracking-[0.22em] text-white/62"
			>
				{featuredCard.eyebrow}
			</p>
			<h2
				class="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-[2.5rem]"
			>
				{featuredCard.title}
			</h2>
			<p class="mt-4 max-w-xl text-sm leading-7 text-white/74 sm:text-base">
				{featuredCard.copy}
			</p>

			<div class="mt-8 flex flex-wrap gap-3">
				<a href={featuredCard.href}>
					<Button class="bg-white text-brand-strong hover:bg-white/92"
						>{featuredCard.cta}</Button
					>
				</a>
				{#if data.auth.permissions.view_members}
					<a href="/members">
						<Button
							variant="ghost"
							class="border-white/20 bg-white/12 text-white hover:bg-white/18"
						>
							View members
						</Button>
					</a>
				{/if}
			</div>
		</section>

		<section class="panel rounded-[2rem] p-6 sm:p-8">
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="kicker">Quick Actions</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Start the next task
					</h2>
				</div>
				<span class="mobile-header-chip hidden sm:inline-flex"
					>{data.auth.role}</span
				>
			</div>

			<div class="dashboard-quick-grid mt-6">
				{#each quickActions as action}
					<a
						class="rounded-[1.5rem] border border-line/80 bg-white px-4 py-5 text-ink no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-brand/25"
						href={action.href}
					>
						<p class="font-semibold">{action.label}</p>
						<p class="mt-2 text-sm text-muted">{action.copy}</p>
					</a>
				{/each}
			</div>
		</section>
	</div>

	<div class="grid gap-6 lg:grid-cols-[0.94fr_1.06fr]">
		<section class="panel rounded-[2rem] p-6 sm:p-8">
			<div class="flex items-center justify-between gap-4">
				<div>
					<p class="kicker">Snapshot</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Today at a glance
					</h2>
				</div>
			</div>

			<div class="mt-6 grid gap-3 sm:grid-cols-2">
				<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-muted"
					>
						Directory
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{data.summary.totalMembers}
					</p>
					<p class="mt-2 text-sm text-muted">
						Total member records available for check-in.
					</p>
				</div>
				<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-muted"
					>
						Attendance
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{data.summary.attendanceToday}
					</p>
					<p class="mt-2 text-sm text-muted">
						Records already captured for active events.
					</p>
				</div>
				<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-muted"
					>
						Live
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{data.summary.activeLivestream}
					</p>
					<p class="mt-2 text-sm text-muted">
						Current broadcast rooms available to the church.
					</p>
				</div>
				<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-muted"
					>
						Upcoming
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{data.summary.upcomingEvents.length}
					</p>
					<p class="mt-2 text-sm text-muted">
						Scheduled services and activities coming next.
					</p>
				</div>
			</div>
		</section>

		<section class="panel rounded-[2rem] p-6 sm:p-8">
			<div class="flex items-center justify-between gap-4">
				<div>
					<p class="kicker">Upcoming Events</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Next scheduled services
					</h2>
				</div>
				<a class="text-sm font-semibold no-underline" href="/attendance"
					>Attendance</a
				>
			</div>

			{#if data.summary.upcomingEvents.length === 0}
				<p
					class="mt-6 rounded-[1.5rem] border border-dashed border-line bg-canvas/70 px-4 py-6 text-sm text-muted"
				>
					No church events have been scheduled yet. The attendance hub is ready
					once your next service is added.
				</p>
			{:else}
				<div class="mt-6 space-y-4">
					{#each data.summary.upcomingEvents.slice(0, 3) as event}
						<a
							class="mobile-list-card block no-underline transition hover:-translate-y-0.5 hover:border-brand/20"
							href="/attendance"
						>
							<div class="flex items-start justify-between gap-3">
								<div>
									<h3 class="font-display text-2xl font-semibold text-ink">
										{event.title}
									</h3>
									<p class="mt-2 text-sm leading-6 text-muted">
										{event.description || 'No description yet.'}
									</p>
								</div>
								<span
									class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong"
								>
									{event.eventType.replace('_', ' ')}
								</span>
							</div>
							<p class="mt-4 text-sm text-muted">
								{formatDate(event.eventDate)}
							</p>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	</div>
</section>
