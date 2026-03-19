<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';
	import Textarea from '$ui/components/textarea.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
	};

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
</script>

<section class="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
	<aside class="space-y-6">
		<div class="panel p-6 sm:p-8">
			<p class="kicker">Attendance</p>
			<h1 class="page-title mt-3">Events and attendance operations</h1>
			<p class="page-copy mt-4">
				Manage upcoming services and review recent attendance. QR scanning now
				records attendance against a selected church event.
			</p>

			{#if data.canScanQr}
				<div class="mt-6 space-y-3">
					<a href="/scanner">
						<Button block>Open scanner</Button>
					</a>
					<a href="/attendance/logs">
						<Button block variant="ghost">View full logs</Button>
					</a>
					{#if data.canManageAttendance}
						<a href="/attendance/manual">
							<Button block variant="secondary">Add manual attendance</Button>
						</a>
					{/if}
				</div>
			{:else if data.canManageAttendance}
				<div class="mt-6 space-y-3">
					<a href="/attendance/logs">
						<Button block>View full logs</Button>
					</a>
					<a href="/attendance/manual">
						<Button block variant="secondary">Add manual attendance</Button>
					</a>
				</div>
			{/if}
		</div>

		<div class="panel p-6 sm:p-8">
			<div>
				<p class="kicker">Upcoming Events</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Next services and activities
				</h2>
			</div>

			<div class="mt-6 space-y-4">
				{#if data.upcomingEvents.length === 0}
					<EmptyState
						title="No upcoming events"
						copy="Create a service or church activity to start collecting attendance."
					/>
				{:else}
					{#each data.upcomingEvents as event}
						<div class="rounded-[1.5rem] border border-line bg-white/90 p-4">
							<p class="text-sm font-semibold text-ink">{event.title}</p>
							<p class="mt-1 text-sm text-muted">{event.eventType}</p>
							<p class="mt-2 text-sm text-muted">
								{formatDate(event.eventDate)}
							</p>
							{#if event.location}
								<p class="mt-1 text-sm text-muted">{event.location}</p>
							{/if}
							<div class="mt-4 flex flex-wrap gap-3">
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
		</div>

		{#if data.canManageAttendance}
			<div class="panel p-6 sm:p-8">
				<div>
					<p class="kicker">Create Event</p>
					<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
						Schedule a church event
					</h2>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createEvent">
					{#if form?.intent === 'create-event' && form?.message}
						<div
							class="rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
						>
							{form.message}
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
								<select
									id="eventType"
									name="eventType"
									class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
								>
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
								<select
									id="attendanceMode"
									name="attendanceMode"
									class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
								>
									<option value="qr_and_manual">QR and Manual</option>
									<option value="qr_only">QR Only</option>
									<option value="manual_only">Manual Only</option>
								</select>
							{/snippet}
						</FormField>
					</div>

					<Button type="submit" block>Create event</Button>
				</form>
			</div>
		{/if}
	</aside>

	<section class="panel p-6 sm:p-8">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Logs</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Most recent attendance records
				</h2>
			</div>
			<p class="text-sm text-muted">{data.todayRecords.length} record(s)</p>
		</div>

		{#if data.todayRecords.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No attendance records yet"
					copy="Once QR scans or manual attendance entries are recorded, they will appear here."
				/>
			</div>
		{:else}
			<div class="mt-6 space-y-4">
				{#each data.todayRecords as record}
					<div class="rounded-[1.75rem] border border-line bg-white/90 p-5">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h3 class="font-display text-2xl font-semibold text-ink">
									{record.memberName}
								</h3>
								<p class="mt-1 text-sm text-muted">
									{record.eventTitle} - {record.source.replace('_', ' ')}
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
</section>
