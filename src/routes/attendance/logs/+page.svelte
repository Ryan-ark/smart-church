<script lang="ts">
	import type { PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';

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
				<p class="kicker">Attendance Audit</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Attendance logs
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Review attendance history with all major filters visible on desktop. This page is for
					back-office auditing, not for live check-in.
				</p>
			</div>

			<div class="action-strip">
				<a href="/attendance">
					<Button variant="ghost">Back to attendance</Button>
				</a>
			</div>
		</div>
	</header>

	<section class="utility-toolbar">
		<form class="grid flex-1 gap-4 xl:grid-cols-6" method="GET">
			<Input
				id="search"
				name="search"
				label="Member search"
				value={data.filters.search ?? ''}
				placeholder="Name or member code"
			/>

			<FormField label="Event" forId="eventId">
				{#snippet children()}
					<select
						id="eventId"
						name="eventId"
						class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All events</option>
						{#each data.events as event}
							<option value={event.id} selected={data.filters.eventId === event.id}>
								{event.title}
							</option>
						{/each}
					</select>
				{/snippet}
			</FormField>

			<FormField label="Status" forId="status">
				{#snippet children()}
					<select
						id="status"
						name="status"
						class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All statuses</option>
						<option value="present" selected={data.filters.status === 'present'}>Present</option>
						<option value="late" selected={data.filters.status === 'late'}>Late</option>
						<option value="absent" selected={data.filters.status === 'absent'}>Absent</option>
					</select>
				{/snippet}
			</FormField>

			<FormField label="Source" forId="source">
				{#snippet children()}
					<select
						id="source"
						name="source"
						class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All sources</option>
						<option value="qr_scan" selected={data.filters.source === 'qr_scan'}>QR scan</option>
						<option value="manual" selected={data.filters.source === 'manual'}>Manual</option>
						<option value="import" selected={data.filters.source === 'import'}>Import</option>
					</select>
				{/snippet}
			</FormField>

			<Input
				id="dateFrom"
				name="dateFrom"
				type="date"
				label="Date from"
				value={data.filters.dateFrom ?? ''}
			/>

			<Input
				id="dateTo"
				name="dateTo"
				type="date"
				label="Date to"
				value={data.filters.dateTo ?? ''}
			/>

			<div class="xl:col-span-6 flex flex-wrap items-center gap-3">
				<Button type="submit">Apply filters</Button>
				<a href="/attendance/logs">
					<Button type="button" variant="ghost">Reset</Button>
				</a>
			</div>
		</form>
	</section>

	<section class="section-card">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Results</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Recorded attendance entries
				</h2>
			</div>
			<span class="badge-muted">{data.logs.length} records</span>
		</div>

		{#if data.logs.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No attendance matches these filters"
					copy="Adjust the event, date, or member search filters and try again."
				/>
			</div>
		{:else}
			<div class="data-table-wrap mt-6">
				<table class="data-table">
					<thead>
						<tr>
							<th>Member</th>
							<th>Event</th>
							<th>Status</th>
							<th>Source</th>
							<th>Event date</th>
							<th>Recorded</th>
							<th>Notes</th>
						</tr>
					</thead>
					<tbody>
						{#each data.logs as record}
							<tr>
								<td>
									<p class="font-semibold text-ink">{record.memberName}</p>
									<p class="mt-1 text-sm text-muted">{record.memberCode}</p>
								</td>
								<td class="text-muted">{record.eventTitle}</td>
								<td>
									<span class="badge-brand">{record.status}</span>
								</td>
								<td class="text-muted">{record.source.replace('_', ' ')}</td>
								<td class="text-muted">{formatDate(record.eventDate)}</td>
								<td class="text-muted">{formatDate(record.scannedAt)}</td>
								<td class="text-muted">{record.notes || 'No notes'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</section>
