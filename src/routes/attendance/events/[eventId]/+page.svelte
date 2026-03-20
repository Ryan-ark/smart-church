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

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Event Roster</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					{data.event.title}
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					{data.event.description ||
						'No description has been added for this event yet.'}
				</p>
			</div>

			<div class="action-strip">
				{#if data.canScanQr}
					<a href={`/scanner?eventId=${data.event.id}`}>
						<Button>Open scanner</Button>
					</a>
				{/if}
				{#if data.canManageAttendance}
					<a href={`/attendance/manual?eventId=${data.event.id}`}>
						<Button variant="secondary">Manual attendance</Button>
					</a>
					<a href={`/attendance/events/${data.event.id}/edit`}>
						<Button variant="ghost">Edit event</Button>
					</a>
				{/if}
			</div>
		</div>
	</header>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
		<div class="space-y-6">
			<section class="section-card">
				<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Event date
						</p>
						<p class="mt-3 text-sm leading-7 text-ink">{formatDate(data.event.eventDate)}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Event type
						</p>
						<p class="mt-3 text-sm leading-7 text-ink">{data.event.eventType.replace('_', ' ')}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Attendance mode
						</p>
						<p class="mt-3 text-sm leading-7 text-ink">
							{data.event.attendanceMode.replaceAll('_', ' ')}
						</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Location
						</p>
						<p class="mt-3 text-sm leading-7 text-ink">
							{data.event.location || 'No location specified'}
						</p>
					</div>
				</div>
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Roster</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Event attendance roster
						</h2>
					</div>
					<span class="badge-muted">{data.roster.length} entries</span>
				</div>

				{#if data.roster.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No attendance recorded yet"
							copy="QR scans and manual attendance entries for this event will appear here."
						/>
					</div>
				{:else}
					<div class="data-table-wrap mt-6">
						<table class="data-table">
							<thead>
								<tr>
									<th>Member</th>
									<th>Membership</th>
									<th>Status</th>
									<th>Source</th>
									<th>Recorded</th>
									<th>Notes</th>
								</tr>
							</thead>
							<tbody>
								{#each data.roster as record}
									<tr>
										<td>
											<p class="font-semibold text-ink">{record.memberName}</p>
											<p class="mt-1 text-sm text-muted">{record.memberCode}</p>
										</td>
										<td class="text-muted">{record.memberStatus}</td>
										<td>
											<span class="badge-brand">{record.status}</span>
										</td>
										<td class="text-muted">{record.source.replace('_', ' ')}</td>
										<td class="text-muted">{formatDate(record.scannedAt)}</td>
										<td class="text-muted">{record.notes || 'No notes'}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</section>
		</div>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Attendance Summary</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Status overview
				</h2>
				<div class="mt-6 space-y-3">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Present</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{data.summary.present}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Late</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{data.summary.late}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Absent</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{data.summary.absent}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Total</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{data.summary.total}</p>
					</div>
				</div>
			</section>

			<section class="section-card">
				<p class="kicker">Operator Notes</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Live event use
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Keep this page open during the service to monitor the roster while scanner and manual
					actions remain available from the top action row.
				</p>
			</section>
		</aside>
	</div>
</section>
