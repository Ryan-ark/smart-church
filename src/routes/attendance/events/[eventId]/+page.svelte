<script lang="ts">
	import type { PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';

	let { data }: { data: PageData } = $props();

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}
</script>

<section class="space-y-6">
	<div class="panel p-6 sm:p-8">
		<p class="kicker">Event</p>
		<h1 class="page-title mt-3">{data.event.title}</h1>
		<p class="page-copy mt-4">
			{data.event.description ||
				'No description has been added for this event yet.'}
		</p>

		<div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
			<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
					Event date
				</p>
				<p class="mt-2 text-sm text-ink">{formatDate(data.event.eventDate)}</p>
			</div>
			<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
					Event type
				</p>
				<p class="mt-2 text-sm text-ink">{data.event.eventType}</p>
			</div>
			<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
					Attendance mode
				</p>
				<p class="mt-2 text-sm text-ink">{data.event.attendanceMode}</p>
			</div>
			<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
					Total attendance
				</p>
				<p class="mt-2 text-sm text-ink">{data.summary.total}</p>
			</div>
		</div>

		{#if data.event.location}
			<p class="mt-4 text-sm text-muted">Location: {data.event.location}</p>
		{/if}

		<div class="mt-6 flex flex-wrap gap-3">
			{#if data.canScanQr}
				<a href={`/scanner?eventId=${data.event.id}`}>
					<Button>Open scanner</Button>
				</a>
			{/if}

			{#if data.canManageAttendance}
				<a href={`/attendance/manual?eventId=${data.event.id}`}>
					<Button variant="secondary">Add manual attendance</Button>
				</a>
				<a href={`/attendance/events/${data.event.id}/edit`}>
					<Button variant="ghost">Edit event</Button>
				</a>
			{/if}
		</div>
	</div>

	<div class="grid gap-6 xl:grid-cols-[0.34fr_0.66fr]">
		<div class="panel p-6 sm:p-8">
			<p class="kicker">Summary</p>
			<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
				Status overview
			</h2>
			<div class="mt-6 space-y-4">
				<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
					<p class="text-sm text-muted">Present</p>
					<p class="mt-2 font-display text-4xl font-semibold text-ink">
						{data.summary.present}
					</p>
				</div>
				<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
					<p class="text-sm text-muted">Late</p>
					<p class="mt-2 font-display text-4xl font-semibold text-ink">
						{data.summary.late}
					</p>
				</div>
				<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
					<p class="text-sm text-muted">Absent</p>
					<p class="mt-2 font-display text-4xl font-semibold text-ink">
						{data.summary.absent}
					</p>
				</div>
			</div>
		</div>

		<div class="panel p-6 sm:p-8">
			<div class="flex items-center justify-between gap-4">
				<div>
					<p class="kicker">Roster</p>
					<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
						Event attendance roster
					</h2>
				</div>
				<p class="text-sm text-muted">{data.roster.length} entry(ies)</p>
			</div>

			{#if data.roster.length === 0}
				<div class="mt-6">
					<EmptyState
						title="No attendance recorded yet"
						copy="QR scans and manual attendance entries for this event will appear here."
					/>
				</div>
			{:else}
				<div class="mt-6 space-y-4">
					{#each data.roster as record}
						<div class="rounded-[1.75rem] border border-line bg-white/90 p-5">
							<div class="flex flex-wrap items-start justify-between gap-4">
								<div>
									<h3 class="font-display text-2xl font-semibold text-ink">
										{record.memberName}
									</h3>
									<p class="mt-1 text-sm text-muted">
										{record.memberCode} - {record.memberStatus}
									</p>
								</div>
								<div
									class="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.16em]"
								>
									<span
										class="rounded-full bg-brand-soft px-3 py-1 text-brand-strong"
									>
										{record.status}
									</span>
									<span
										class="rounded-full bg-white px-3 py-1 text-muted ring-1 ring-line"
									>
										{record.source.replace('_', ' ')}
									</span>
								</div>
							</div>

							<p class="mt-4 text-sm text-muted">
								{formatDate(record.scannedAt)}
							</p>
							{#if record.notes}
								<p class="mt-3 text-sm text-muted">{record.notes}</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>
