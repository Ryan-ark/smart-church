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
		'w-full rounded-[1.35rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand';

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
		<FormField
			label="Event type"
			forId="eventType"
			error={getError('eventType')}
		>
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

<section class="space-y-6">
	<div class="panel rounded-[2rem] p-6 sm:p-8">
		<div
			class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
		>
			<div>
				<p class="kicker">Operations Hub</p>
				<h1
					class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink"
				>
					Attendance stays list-first on mobile
				</h1>
				<p class="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
					Open the scanner, review logs, or jump into the next event without
					wading through a dense desktop panel stack.
				</p>
			</div>

			<div class="flex flex-wrap gap-3">
				{#if data.canScanQr}
					<a href="/scanner">
						<Button>Open scanner</Button>
					</a>
				{/if}
				<a href="/attendance/logs">
					<Button variant="ghost">Full logs</Button>
				</a>
				{#if data.canManageAttendance}
					<a href="/attendance/manual">
						<Button variant="secondary">Manual entry</Button>
					</a>
				{/if}
			</div>
		</div>

		<div class="mobile-chip-row mt-6">
			<a class="mobile-chip" data-active="true" href="#today-records">Today</a>
			<a class="mobile-chip" href="#upcoming-events">Upcoming</a>
			<a class="mobile-chip" href="#recent-events">Recent logs</a>
		</div>

		<div class="mt-6 grid gap-3 sm:grid-cols-3">
			<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
					Today
				</p>
				<p class="mt-3 font-display text-4xl font-semibold text-ink">
					{data.todayRecords.length}
				</p>
				<p class="mt-2 text-sm text-muted">Recorded attendance entries.</p>
			</div>
			<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
					Upcoming
				</p>
				<p class="mt-3 font-display text-4xl font-semibold text-ink">
					{data.upcomingEvents.length}
				</p>
				<p class="mt-2 text-sm text-muted">Events ready for scanning.</p>
			</div>
			<div class="rounded-[1.5rem] bg-canvas px-4 py-5">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
					Recent events
				</p>
				<p class="mt-3 font-display text-4xl font-semibold text-ink">
					{data.recentEvents.length}
				</p>
				<p class="mt-2 text-sm text-muted">
					Historical service records available.
				</p>
			</div>
		</div>
	</div>

	<div class="grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
		<div class="space-y-6">
			<section id="upcoming-events" class="panel rounded-[2rem] p-6 sm:p-8">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Upcoming Events</p>
						<h2
							class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
						>
							Next services and activities
						</h2>
					</div>

					{#if data.canManageAttendance}
						<Button
							class="hidden sm:inline-flex"
							type="button"
							onclick={() => (showCreateEventSheet = true)}
						>
							Create event
						</Button>
					{/if}
				</div>

				<div class="mt-6 space-y-4">
					{#if data.upcomingEvents.length === 0}
						<EmptyState
							title="No upcoming events"
							copy="Create a service or church activity to start collecting attendance."
						/>
					{:else}
						{#each data.upcomingEvents as event}
							<div class="mobile-list-card">
								<div class="flex flex-wrap items-start justify-between gap-4">
									<div>
										<h3 class="font-display text-2xl font-semibold text-ink">
											{event.title}
										</h3>
										<p class="mt-1 text-sm text-muted">
											{event.eventType.replace('_', ' ')}
										</p>
										<p class="mt-3 text-sm text-muted">
											{formatDate(event.eventDate)}
										</p>
										{#if event.location}
											<p class="mt-1 text-sm text-muted">{event.location}</p>
										{/if}
									</div>

									<span
										class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong"
									>
										Ready
									</span>
								</div>

								<div class="mt-5 flex flex-wrap gap-3">
									<a href={`/attendance/events/${event.id}`}>
										<Button variant="ghost">View event</Button>
									</a>
									{#if data.canManageAttendance}
										<a href={`/attendance/events/${event.id}/edit`}>
											<Button variant="secondary">Edit</Button>
										</a>
									{/if}
								</div>
							</div>
						{/each}
					{/if}
				</div>
			</section>

			<section id="recent-events" class="panel rounded-[2rem] p-6 sm:p-8">
				<div>
					<p class="kicker">Recent Events</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Latest church activity
					</h2>
				</div>

				{#if data.recentEvents.length === 0}
					<p
						class="mt-6 rounded-[1.5rem] border border-dashed border-line bg-canvas/70 px-4 py-6 text-sm text-muted"
					>
						Completed events will appear here after attendance starts being
						recorded.
					</p>
				{:else}
					<div class="mt-6 space-y-4">
						{#each data.recentEvents.slice(0, 3) as event}
							<a
								class="mobile-list-card block no-underline transition hover:-translate-y-0.5 hover:border-brand/20"
								href={`/attendance/events/${event.id}`}
							>
								<h3 class="font-display text-2xl font-semibold text-ink">
									{event.title}
								</h3>
								<p class="mt-2 text-sm text-muted">
									{formatDate(event.eventDate)}
								</p>
							</a>
						{/each}
					</div>
				{/if}
			</section>
		</div>

		<div class="space-y-6">
			<section id="today-records" class="panel rounded-[2rem] p-6 sm:p-8">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Recent Attendance</p>
						<h2
							class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
						>
							Most recent records
						</h2>
					</div>
					<p class="text-sm text-muted">{data.todayRecords.length} record(s)</p>
				</div>

				{#if data.todayRecords.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No attendance records yet"
							copy="Once QR scans or manual entries are recorded, they will appear here."
						/>
					</div>
				{:else}
					<div class="mt-6 space-y-4">
						{#each data.todayRecords as record}
							<div class="mobile-list-card">
								<div class="flex flex-wrap items-start justify-between gap-4">
									<div>
										<h3 class="font-display text-2xl font-semibold text-ink">
											{record.memberName}
										</h3>
										<p class="mt-1 text-sm text-muted">
											{record.eventTitle} • {record.source.replace('_', ' ')}
										</p>
									</div>

									<span
										class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong"
									>
										{record.status}
									</span>
								</div>

								<p class="mt-4 text-sm text-muted">
									{formatDate(record.scannedAt)}
								</p>
							</div>
						{/each}
					</div>
				{/if}
			</section>

			{#if data.canManageAttendance}
				<aside class="panel hidden rounded-[2rem] p-6 xl:block">
					<div>
						<p class="kicker">Create Event</p>
						<h2
							class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
						>
							Schedule a church event
						</h2>
						<p class="mt-3 text-sm leading-6 text-muted">
							Keep event creation tucked to the side on larger screens and
							behind a sheet on mobile.
						</p>
					</div>

					<form class="mt-6 space-y-5" method="POST" action="?/createEvent">
						{@render eventFormFields()}
					</form>
				</aside>
			{/if}
		</div>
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
			class="sheet-backdrop"
			type="button"
			aria-label="Close create event form"
			onclick={() => (showCreateEventSheet = false)}
		></button>
		<div class="sheet-panel xl:hidden">
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="kicker">Create Event</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Schedule a church event
					</h2>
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
	{/if}
</section>
