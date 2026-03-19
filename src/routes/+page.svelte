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
</script>

<section class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
	<div class="panel overflow-hidden p-8 sm:p-10">
		<p class="kicker">Church Operations</p>
		<h1 class="page-title mt-4 max-w-3xl">
			Run members, attendance, and livestreams from one calm, role-aware workspace.
		</h1>
		<p class="page-copy mt-5 max-w-2xl">
			Smart Church is moving from starter infrastructure into a church-first
			platform. The dashboard now centers on ministry operations instead of
			generic project management.
		</p>

		<div class="mt-8 flex flex-wrap gap-3">
			{#if data.auth.permissions.create_members}
				<a href="/members">
					<Button>Add members</Button>
				</a>
			{/if}
			<a href="/attendance">
				<Button variant={data.auth.permissions.create_members ? 'ghost' : 'primary'}
					>View attendance</Button
				>
			</a>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
		<div class="stat-tile">
			<p class="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
				Members
			</p>
			<p class="mt-3 font-display text-4xl font-bold text-ink">
				{data.summary.totalMembers}
			</p>
		</div>
		<div class="stat-tile">
			<p class="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
				Attendance Today
			</p>
			<p class="mt-3 font-display text-4xl font-bold text-ink">
				{data.summary.attendanceToday}
			</p>
		</div>
		<div class="stat-tile">
			<p class="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
				Live Streams
			</p>
			<p class="mt-3 font-display text-4xl font-bold text-ink">
				{data.summary.activeLivestream}
			</p>
		</div>
		<div class="stat-tile">
			<p class="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
				Upcoming Events
			</p>
			<p class="mt-3 font-display text-4xl font-bold text-ink">
				{data.summary.upcomingEvents.length}
			</p>
		</div>
	</div>
</section>

<section class="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
	<div class="panel p-6">
		<p class="kicker">Implementation Focus</p>
		<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
			What this first church-focused slice now supports
		</h2>
		<ul class="mt-5 space-y-3 text-sm leading-6 text-muted">
			<li>
				Church-specific database tables now exist for members, events,
				attendance, livestream sessions, settings, and dynamic permissions.
			</li>
			<li>
				The layout resolves permission state for church operations so later
				modules can be role-aware without duplicating logic.
			</li>
			<li>
				The dashboard reports church activity instead of project/task sample
				stats.
			</li>
			<li>
				Members can now be managed as a dedicated church domain instead of being
				treated as application accounts only.
			</li>
		</ul>
	</div>

	<div class="panel p-6">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Upcoming Events</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Next scheduled services and activities
				</h2>
			</div>
			<a class="text-sm font-semibold no-underline" href="/attendance">View attendance</a
			>
		</div>

		{#if data.summary.upcomingEvents.length === 0}
			<p
				class="mt-5 rounded-3xl border border-dashed border-line bg-canvas/70 px-4 py-6 text-sm text-muted"
			>
				No church events have been scheduled yet. Add your first service or event
				when the events module is ready.
			</p>
		{:else}
			<div class="mt-5 space-y-4">
				{#each data.summary.upcomingEvents as event}
					<a
						class="block rounded-3xl border border-line bg-white/80 p-5 no-underline transition hover:-translate-y-0.5 hover:border-brand"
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
								{event.eventType}
							</span>
						</div>
						<p class="mt-4 text-sm text-muted">
							{formatDate(event.eventDate)}
						</p>
					</a>
				{/each}
			</div>
		{/if}
	</div>
</section>
