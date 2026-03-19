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

<section class="space-y-6">
	<div class="panel p-6 sm:p-8">
		<p class="kicker">Attendance</p>
		<h1 class="page-title mt-3">Attendance logs</h1>
		<p class="page-copy mt-4">
			Filter attendance history by event, date, status, source, or member search
			terms.
		</p>
	</div>

	<div class="panel p-6 sm:p-8">
		<form class="grid gap-4 lg:grid-cols-3">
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
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All events</option>
						{#each data.events as event}
							<option
								value={event.id}
								selected={data.filters.eventId === event.id}
							>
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
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All statuses</option>
						<option value="present" selected={data.filters.status === 'present'}
							>Present</option
						>
						<option value="late" selected={data.filters.status === 'late'}
							>Late</option
						>
						<option value="absent" selected={data.filters.status === 'absent'}
							>Absent</option
						>
					</select>
				{/snippet}
			</FormField>

			<FormField label="Source" forId="source">
				{#snippet children()}
					<select
						id="source"
						name="source"
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option value="">All sources</option>
						<option value="qr_scan" selected={data.filters.source === 'qr_scan'}
							>QR scan</option
						>
						<option value="manual" selected={data.filters.source === 'manual'}
							>Manual</option
						>
						<option value="import" selected={data.filters.source === 'import'}
							>Import</option
						>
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

			<div class="flex items-end gap-3">
				<Button type="submit">Apply filters</Button>
				<a href="/attendance/logs">
					<Button type="button" variant="ghost">Reset</Button>
				</a>
			</div>
		</form>
	</div>

	<div class="panel p-6 sm:p-8">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Results</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Recorded attendance entries
				</h2>
			</div>
			<p class="text-sm text-muted">{data.logs.length} record(s)</p>
		</div>

		{#if data.logs.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No attendance matches these filters"
					copy="Adjust the event, date, or member search filters and try again."
				/>
			</div>
		{:else}
			<div class="mt-6 space-y-4">
				{#each data.logs as record}
					<div class="rounded-[1.75rem] border border-line bg-white/90 p-5">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h3 class="font-display text-2xl font-semibold text-ink">
									{record.memberName}
								</h3>
								<p class="mt-1 text-sm text-muted">
									{record.memberCode} - {record.eventTitle}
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
							Event date: {formatDate(record.eventDate)} - Recorded: {formatDate(
								record.scannedAt
							)}
						</p>

						{#if record.notes}
							<p class="mt-3 text-sm text-muted">{record.notes}</p>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>
