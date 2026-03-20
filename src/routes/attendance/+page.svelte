<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';
	import Textarea from '$ui/components/textarea.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
	};

	const selectClasses =
		'w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand';

	let showCreateEventSheet = $state(false);

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}

	function getFormState() {
		return (form ?? {}) as FormShape;
	}

	function getValue(field: string) {
		const formState = getFormState();
		return typeof formState.form?.[field] === 'string'
			? String(formState.form[field])
			: '';
	}

	function getError(field: string) {
		return getFormState().errors?.[field]?.[0];
	}

	$effect(() => {
		if (form?.intent === 'create-event' && data.canManageAttendance) {
			showCreateEventSheet = true;
		}
	});
</script>

{#snippet eventFormFields()}
	{#if form?.intent === 'create-event' && form?.message}
		<div
			class={`rounded-[1.4rem] px-4 py-3 text-sm ${
				form.success
					? 'border border-success/30 bg-success/5 text-success'
					: 'border border-danger/30 bg-danger/5 text-danger'
			}`}
		>
			{form.message || 'Event details are invalid.'}
		</div>
	{/if}

	<Input
		id="title"
		name="title"
		label="Title"
		required
		value={getValue('title')}
		error={getError('title')}
	/>

	<Textarea
		id="description"
		name="description"
		label="Description"
		rows={3}
		value={getValue('description')}
		error={getError('description')}
	/>

	<div class="grid gap-4 sm:grid-cols-2">
		<FormField label="Event type" forId="eventType" error={getError('eventType')}>
			{#snippet children()}
				<select id="eventType" name="eventType" class={selectClasses}>
					<option value="mass">Mass</option>
					<option value="worship_service">Worship Service</option>
					<option value="prayer_meeting">Prayer Meeting</option>
					<option value="youth_event">Youth Event</option>
					<option value="special_event">Special Event</option>
				</select>
			{/snippet}
		</FormField>

		<Input
			id="eventDate"
			name="eventDate"
			type="datetime-local"
			label="Event date"
			required
			value={getValue('eventDate')}
			error={getError('eventDate')}
		/>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<Input
			id="location"
			name="location"
			label="Location"
			value={getValue('location')}
			error={getError('location')}
		/>

		<FormField
			label="Attendance mode"
			forId="attendanceMode"
			error={getError('attendanceMode')}
		>
			{#snippet children()}
				<select id="attendanceMode" name="attendanceMode" class={selectClasses}>
					<option value="qr_and_manual">QR and Manual</option>
					<option value="qr_only">QR Only</option>
					<option value="manual_only">Manual Only</option>
				</select>
			{/snippet}
		</FormField>
	</div>

	<Button type="submit" block>Create event</Button>
{/snippet}

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Operations Hub</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Attendance operations
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Use attendance as the operational home for upcoming services, live check-in actions,
					and recent activity. Desktop keeps events, actions, and summaries visible together.
				</p>
			</div>

			<div class="action-strip">
				{#if data.canScanQr}
					<a href="/scanner">
						<Button>Open scanner</Button>
					</a>
				{/if}
				<a href="/attendance/logs">
					<Button variant="ghost">View logs</Button>
				</a>
				{#if data.canManageAttendance}
					<a href="/attendance/manual">
						<Button variant="secondary">Manual attendance</Button>
					</a>
				{/if}
			</div>
		</div>
	</header>

	<div class="workspace-grid--attendance">
		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Action Menu</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Move quickly
				</h2>
				<div class="mt-6 space-y-3">
					<a class="aside-card block text-ink no-underline" href="/attendance/logs">
						<p class="font-semibold">Attendance logs</p>
						<p class="mt-2 text-sm leading-6 text-muted">
							Audit records with dense desktop filters and a back-office table.
						</p>
					</a>
					{#if data.canManageAttendance}
						<a class="aside-card block text-ink no-underline" href="/attendance/manual">
							<p class="font-semibold">Manual entry</p>
							<p class="mt-2 text-sm leading-6 text-muted">
								Capture late arrivals or corrected entries without leaving the workspace.
							</p>
						</a>
					{/if}
					{#if data.canManageAttendance}
						<button
							class="aside-card w-full text-left"
							type="button"
							onclick={() => (showCreateEventSheet = true)}
						>
							<p class="font-semibold text-ink">Create event</p>
							<p class="mt-2 text-sm leading-6 text-muted">
								Schedule the next service or ministry gathering.
							</p>
						</button>
					{/if}
				</div>
			</section>

			<section class="section-card">
				<p class="kicker">Today</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Operating snapshot
				</h2>
				<div class="mt-6 space-y-3">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Today&apos;s records
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">
							{data.todayRecords.length}
						</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Upcoming events
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">
							{data.upcomingEvents.length}
						</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Recent events
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">
							{data.recentEvents.length}
						</p>
					</div>
				</div>
			</section>
		</aside>

		<div class="space-y-6">
			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Upcoming Events</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Next services and activities
						</h2>
					</div>
					{#if data.canManageAttendance}
						<Button type="button" variant="ghost" onclick={() => (showCreateEventSheet = true)}>
							Create event
						</Button>
					{/if}
				</div>

				{#if data.upcomingEvents.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No upcoming events"
							copy="Create a service or church activity to start collecting attendance."
						/>
					</div>
				{:else}
					<div class="mt-6 space-y-4">
						{#each data.upcomingEvents as event}
							<article class="desktop-surface p-5">
								<div class="flex flex-wrap items-start justify-between gap-4">
									<div class="min-w-0 flex-1">
										<div class="flex flex-wrap items-center gap-2">
											<h3 class="font-display text-2xl font-semibold text-ink">
												{event.title}
											</h3>
											<span class="badge-brand">{event.eventType.replace('_', ' ')}</span>
										</div>
										<p class="mt-3 text-sm text-muted">{formatDate(event.eventDate)}</p>
										{#if event.location}
											<p class="mt-1 text-sm text-muted">{event.location}</p>
										{/if}
									</div>
									<span class="badge-muted">Ready for check-in</span>
								</div>

								<div class="mt-5 flex flex-wrap gap-3">
									<a href={`/attendance/events/${event.id}`}>
										<Button variant="ghost">Open event</Button>
									</a>
									{#if data.canManageAttendance}
										<a href={`/attendance/events/${event.id}/edit`}>
											<Button variant="secondary">Edit event</Button>
										</a>
									{/if}
									{#if data.canScanQr}
										<a href={`/scanner?eventId=${event.id}`}>
											<Button variant="ghost">Scan for event</Button>
										</a>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				{/if}
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Recent Attendance</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Latest records
						</h2>
					</div>
					<span class="badge-muted">{data.todayRecords.length} records</span>
				</div>

				{#if data.todayRecords.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No attendance records yet"
							copy="Once QR scans or manual entries are recorded, they will appear here."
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
									<th>Recorded</th>
								</tr>
							</thead>
							<tbody>
								{#each data.todayRecords as record}
									<tr>
										<td>
											<p class="font-semibold text-ink">{record.memberName}</p>
										</td>
										<td class="text-muted">{record.eventTitle}</td>
										<td>
											<span class="badge-brand">{record.status}</span>
										</td>
										<td class="text-muted">{record.source.replace('_', ' ')}</td>
										<td class="text-muted">{formatDate(record.scannedAt)}</td>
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
				<p class="kicker">Recent Events</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Historical activity
				</h2>

				{#if data.recentEvents.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No recent events"
							copy="Completed events will appear here after attendance starts being recorded."
						/>
					</div>
				{:else}
					<div class="mt-6 space-y-3">
						{#each data.recentEvents.slice(0, 4) as event}
							<a class="aside-card block text-ink no-underline" href={`/attendance/events/${event.id}`}>
								<p class="font-semibold">{event.title}</p>
								<p class="mt-2 text-sm leading-6 text-muted">{formatDate(event.eventDate)}</p>
							</a>
						{/each}
					</div>
				{/if}
			</section>

			<section class="section-card">
				<p class="kicker">Operator Guidance</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					How to use this page
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Start from upcoming events, move to the event roster during service, and use logs
					for back-office review after attendance is captured.
				</p>
			</section>
		</aside>
	</div>

	{#if data.canManageAttendance}
		<button
			class="mobile-floating-action xl:hidden"
			type="button"
			onclick={() => (showCreateEventSheet = true)}
		>
			Create event
		</button>
	{/if}

	{#if showCreateEventSheet && data.canManageAttendance}
		<button
			class="modal-backdrop"
			type="button"
			aria-label="Close create event form"
			onclick={() => (showCreateEventSheet = false)}
		></button>
		<div class="modal-shell">
			<div class="modal-card">
				<div class="flex items-start justify-between gap-4">
					<div>
						<p class="kicker">Create Event</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Schedule a church event
						</h2>
						<p class="mt-3 text-sm leading-6 text-muted">
							Create the next service or gathering in a focused overlay, then return to the
							attendance workspace.
						</p>
					</div>

					<button
						class="mobile-header-back"
						type="button"
						aria-label="Close create event form"
						onclick={() => (showCreateEventSheet = false)}
					>
						<svg
							viewBox="0 0 24 24"
							class="h-5 w-5 fill-none stroke-current stroke-[1.8]"
						>
							<path d="m6 6 12 12M18 6 6 18" stroke-linecap="round"></path>
						</svg>
					</button>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createEvent">
					{@render eventFormFields()}
				</form>
			</div>
		</div>
	{/if}
</section>
