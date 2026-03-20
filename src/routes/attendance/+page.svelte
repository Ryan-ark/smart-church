<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import CalendarDaysIcon from '@lucide/svelte/icons/calendar-days';
	import ClipboardListIcon from '@lucide/svelte/icons/clipboard-list';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import ScanLineIcon from '@lucide/svelte/icons/scan-line';
	import EmptyState from '$ui/components/empty-state.svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Field from '$lib/components/ui/field';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
	};

	const selectClasses =
		'border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-3';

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
		return typeof formState.form?.[field] === 'string' ? String(formState.form[field]) : '';
	}

	function getError(field: string) {
		return getFormState().errors?.[field]?.[0];
	}

	$effect(() => {
		if (form?.intent === 'create-event' && data.canManageAttendance) {
			showCreateEventSheet = !form.success;
		}
	});
</script>

{#snippet eventFormFields()}
	{#if form?.intent === 'create-event' && form?.message}
		<div
			class={`rounded-md border px-4 py-3 text-sm ${
				form.success
					? 'border-green-500/40 bg-green-500/10 text-green-300'
					: 'border-destructive/40 bg-destructive/10 text-destructive'
			}`}
		>
			{form.message || 'Event details are invalid.'}
		</div>
	{/if}

	<div class="grid gap-4 md:grid-cols-2">
		<Field.Field>
			<Field.Label for="title">Title</Field.Label>
			<Input
				id="title"
				name="title"
				required
				value={getValue('title')}
				aria-invalid={Boolean(getError('title'))}
			/>
			{#if getError('title')}
				<Field.Error>{getError('title')}</Field.Error>
			{/if}
		</Field.Field>

		<Field.Field>
			<Field.Label for="eventDate">Event date</Field.Label>
			<Input
				id="eventDate"
				name="eventDate"
				type="datetime-local"
				required
				value={getValue('eventDate')}
				aria-invalid={Boolean(getError('eventDate'))}
			/>
			{#if getError('eventDate')}
				<Field.Error>{getError('eventDate')}</Field.Error>
			{/if}
		</Field.Field>
	</div>

	<Field.Field>
		<Field.Label for="description">Description</Field.Label>
		<Textarea
			id="description"
			name="description"
			rows={4}
			value={getValue('description')}
			aria-invalid={Boolean(getError('description'))}
		/>
		{#if getError('description')}
			<Field.Error>{getError('description')}</Field.Error>
		{/if}
	</Field.Field>

	<div class="grid gap-4 md:grid-cols-2">
		<div class="grid gap-2">
			<Label for="eventType">Event type</Label>
			<select id="eventType" name="eventType" class={selectClasses}>
				<option value="mass">Mass</option>
				<option value="worship_service">Worship Service</option>
				<option value="prayer_meeting">Prayer Meeting</option>
				<option value="youth_event">Youth Event</option>
				<option value="special_event">Special Event</option>
			</select>
			{#if getError('eventType')}
				<p class="text-sm text-destructive">{getError('eventType')}</p>
			{/if}
		</div>

		<Field.Field>
			<Field.Label for="location">Location</Field.Label>
			<Input
				id="location"
				name="location"
				value={getValue('location')}
				aria-invalid={Boolean(getError('location'))}
			/>
			{#if getError('location')}
				<Field.Error>{getError('location')}</Field.Error>
			{/if}
		</Field.Field>
	</div>

	<div class="grid gap-2">
		<Label for="attendanceMode">Attendance mode</Label>
		<select id="attendanceMode" name="attendanceMode" class={selectClasses}>
			<option value="qr_and_manual">QR and Manual</option>
			<option value="qr_only">QR Only</option>
			<option value="manual_only">Manual Only</option>
		</select>
		{#if getError('attendanceMode')}
			<p class="text-sm text-destructive">{getError('attendanceMode')}</p>
		{/if}
	</div>

	<div class="flex justify-end">
		<Button type="submit">
			Create event
		</Button>
	</div>
{/snippet}

<div class="workspace-page">
	<div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
		<Card.Card class="border-border/80">
			<Card.CardHeader class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
				<div class="space-y-2">
					<Badge variant="outline">Operations Hub</Badge>
					<Card.CardTitle class="text-3xl font-semibold tracking-tight">
						Attendance operations
					</Card.CardTitle>
					<Card.CardDescription class="max-w-2xl text-sm leading-6">
						Keep upcoming services, live check-in actions, and recent attendance activity visible
						together in the main workspace.
					</Card.CardDescription>
				</div>

				<div class="flex flex-wrap gap-2">
					{#if data.canScanQr}
						<Button href="/scanner">Open scanner</Button>
					{/if}
					<Button href="/attendance/logs" variant="outline">View logs</Button>
					{#if data.canManageAttendance}
						<Button href="/attendance/manual" variant="secondary">Manual attendance</Button>
					{/if}
				</div>
			</Card.CardHeader>
		</Card.Card>

		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Today</Card.CardDescription>
				<Card.CardTitle class="text-xl">Snapshot</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="grid gap-3">
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Today&apos;s records</p>
					<p class="mt-2 text-2xl font-semibold">{data.todayRecords.length}</p>
				</div>
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Upcoming events</p>
					<p class="mt-2 text-2xl font-semibold">{data.upcomingEvents.length}</p>
				</div>
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Recent events</p>
					<p class="mt-2 text-2xl font-semibold">{data.recentEvents.length}</p>
				</div>
			</Card.CardContent>
		</Card.Card>
	</div>

	<div class="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
		<Card.Card class="border-border/80">
			<Card.CardHeader class="flex flex-row items-start justify-between gap-4">
				<div>
					<Card.CardDescription>Upcoming events</Card.CardDescription>
					<Card.CardTitle class="text-xl">Next services and activities</Card.CardTitle>
				</div>
				{#if data.canManageAttendance}
					<Button type="button" variant="outline" onclick={() => (showCreateEventSheet = true)}>
						<PlusIcon />
						Create event
					</Button>
				{/if}
			</Card.CardHeader>

			<Card.CardContent class="space-y-4">
				{#if data.upcomingEvents.length === 0}
					<EmptyState
						title="No upcoming events"
						copy="Create a service or church activity to start collecting attendance."
					/>
				{:else}
					{#each data.upcomingEvents as event}
						<div class="rounded-xl border bg-muted/20 p-4">
							<div class="flex flex-wrap items-start justify-between gap-4">
								<div class="min-w-0 space-y-2">
									<div class="flex flex-wrap items-center gap-2">
										<p class="font-medium">{event.title}</p>
										<Badge variant="outline">{event.eventType.replace('_', ' ')}</Badge>
									</div>
									<p class="text-muted-foreground text-sm">{formatDate(event.eventDate)}</p>
									{#if event.location}
										<p class="text-muted-foreground text-sm">{event.location}</p>
									{/if}
								</div>
								<Badge variant="secondary">Ready for check-in</Badge>
							</div>

							<div class="mt-4 flex flex-wrap gap-2">
								<Button href={`/attendance/events/${event.id}`} variant="outline">
									<CalendarDaysIcon />
									Open event
								</Button>
								{#if data.canManageAttendance}
									<Button href={`/attendance/events/${event.id}/edit`} variant="secondary">
										Edit event
									</Button>
								{/if}
								{#if data.canScanQr}
									<Button href={`/scanner?eventId=${event.id}`} variant="ghost">
										<ScanLineIcon />
										Scan for event
									</Button>
								{/if}
							</div>
						</div>
					{/each}
				{/if}
			</Card.CardContent>
		</Card.Card>

		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Operator actions</Card.CardDescription>
				<Card.CardTitle class="text-xl">Move quickly</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="space-y-3">
				<Button href="/attendance/logs" variant="outline" class="w-full justify-start">
					<ClipboardListIcon />
					Attendance logs
				</Button>
				{#if data.canManageAttendance}
					<Button href="/attendance/manual" variant="outline" class="w-full justify-start">
						Manual entry
					</Button>
				{/if}
				{#if data.canManageAttendance}
					<Button
						type="button"
						variant="secondary"
						class="w-full justify-start"
						onclick={() => (showCreateEventSheet = true)}
					>
						<PlusIcon />
						Create event
					</Button>
				{/if}
				<div class="rounded-xl border bg-muted/20 p-4 text-sm text-muted-foreground">
					Start from upcoming events, move to the event roster during service, and use logs for
					back-office review after attendance is captured.
				</div>
			</Card.CardContent>
		</Card.Card>
	</div>

	<Card.Card class="border-border/80">
		<Card.CardHeader class="flex flex-row items-start justify-between gap-4">
			<div>
				<Card.CardDescription>Recent attendance</Card.CardDescription>
				<Card.CardTitle class="text-xl">Latest records</Card.CardTitle>
			</div>
			<Badge variant="secondary">{data.todayRecords.length} records</Badge>
		</Card.CardHeader>

		<Card.CardContent>
			{#if data.todayRecords.length === 0}
				<EmptyState
					title="No attendance records yet"
					copy="Once QR scans or manual entries are recorded, they will appear here."
				/>
			{:else}
				<div class="data-table-wrap">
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
									<td class="font-medium">{record.memberName}</td>
									<td class="text-muted-foreground">{record.eventTitle}</td>
									<td><Badge>{record.status}</Badge></td>
									<td class="text-muted-foreground">{record.source.replace('_', ' ')}</td>
									<td class="text-muted-foreground">{formatDate(record.scannedAt)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</Card.CardContent>
	</Card.Card>

	{#if data.recentEvents.length > 0}
		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Recent events</Card.CardDescription>
				<Card.CardTitle class="text-xl">Historical activity</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
				{#each data.recentEvents.slice(0, 4) as event}
					<a
						class="block rounded-xl border bg-muted/20 p-4 no-underline transition-colors hover:bg-muted/40"
						href={`/attendance/events/${event.id}`}
					>
						<p class="font-medium">{event.title}</p>
						<p class="text-muted-foreground mt-2 text-sm">{formatDate(event.eventDate)}</p>
					</a>
				{/each}
			</Card.CardContent>
		</Card.Card>
	{/if}

	{#if data.canManageAttendance}
		<Dialog.Root bind:open={showCreateEventSheet}>
			<Dialog.Content class="sm:max-w-2xl">
				<Dialog.Header>
					<Dialog.Title>Schedule a church event</Dialog.Title>
					<Dialog.Description>
						Create the next service or gathering in a focused shadcn dialog, then return to the
						attendance workspace.
					</Dialog.Description>
				</Dialog.Header>

				<form class="mt-6 grid gap-4" method="POST" action="?/createEvent">
					{@render eventFormFields()}
				</form>
			</Dialog.Content>
		</Dialog.Root>
	{/if}
</div>
