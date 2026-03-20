<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';
	import Textarea from '$ui/components/textarea.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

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
		const formValue = formState.form?.[field];
		if (typeof formValue === 'string') {
			return formValue;
		}

		return data.formDefaults[field as keyof typeof data.formDefaults] ?? '';
	}

	function getError(field: string) {
		return getFormState().errors?.[field]?.[0];
	}
</script>

<section class="workspace-page workspace-page--narrow">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Event Editor</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Edit event
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Update the title, schedule, attendance mode, and location for {data.event.title}.
				</p>
			</div>

			<div class="action-strip">
				<a href={`/attendance/events/${data.event.id}`}>
					<Button variant="ghost">Back to event</Button>
				</a>
			</div>
		</div>
	</header>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
		<section class="section-card">
			<form class="space-y-5" method="POST">
				{#if form?.intent === 'update-event' && form?.message}
					<div class="rounded-[1.35rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
						{form.message}
					</div>
				{/if}

				<Input id="title" name="title" label="Title" required value={getValue('title')} error={getError('title')} />
				<Textarea id="description" name="description" label="Description" rows={3} value={getValue('description')} error={getError('description')} />

				<div class="grid gap-4 sm:grid-cols-2">
					<FormField label="Event type" forId="eventType" error={getError('eventType')}>
						{#snippet children()}
							<select id="eventType" name="eventType" class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
								<option value="mass" selected={getValue('eventType') === 'mass'}>Mass</option>
								<option value="worship_service" selected={getValue('eventType') === 'worship_service'}>Worship Service</option>
								<option value="prayer_meeting" selected={getValue('eventType') === 'prayer_meeting'}>Prayer Meeting</option>
								<option value="youth_event" selected={getValue('eventType') === 'youth_event'}>Youth Event</option>
								<option value="special_event" selected={getValue('eventType') === 'special_event'}>Special Event</option>
							</select>
						{/snippet}
					</FormField>

					<Input id="eventDate" name="eventDate" type="datetime-local" label="Event date" required value={getValue('eventDate')} error={getError('eventDate')} />
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<Input id="location" name="location" label="Location" value={getValue('location')} error={getError('location')} />

					<FormField label="Attendance mode" forId="attendanceMode" error={getError('attendanceMode')}>
						{#snippet children()}
							<select id="attendanceMode" name="attendanceMode" class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
								<option value="qr_and_manual" selected={getValue('attendanceMode') === 'qr_and_manual'}>QR and Manual</option>
								<option value="qr_only" selected={getValue('attendanceMode') === 'qr_only'}>QR Only</option>
								<option value="manual_only" selected={getValue('attendanceMode') === 'manual_only'}>Manual Only</option>
							</select>
						{/snippet}
					</FormField>
				</div>

				<div class="action-strip pt-2">
					<Button type="submit">Save changes</Button>
					<a href={`/attendance/events/${data.event.id}`}>
						<Button type="button" variant="ghost">Cancel</Button>
					</a>
				</div>
			</form>
		</section>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Event Context</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Editing guidance
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Use the wider canvas for clarity, not sprawl. Keep event settings short, clean, and ready for scanner and roster workflows.
				</p>
			</section>
		</aside>
	</div>
</section>
