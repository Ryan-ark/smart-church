<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Textarea from '$ui/components/textarea.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
	};

	function getFormState() {
		return (form ?? {}) as FormShape;
	}

	function getValue(field: string, fallback = '') {
		const formState = getFormState();
		if (field === 'eventId' && typeof formState.form?.[field] !== 'string') {
			return data.selectedEventId || fallback;
		}

		return typeof formState.form?.[field] === 'string'
			? String(formState.form[field])
			: fallback;
	}

	function getError(field: string) {
		return getFormState().errors?.[field]?.[0];
	}

	function formatDate(value: string | Date) {
		return new Intl.DateTimeFormat('en-US', {
			dateStyle: 'medium',
			timeStyle: 'short'
		}).format(new Date(value));
	}
</script>

<section class="mx-auto max-w-4xl space-y-6">
	<div class="panel p-6 sm:p-8">
		<p class="kicker">Attendance</p>
		<h1 class="page-title mt-3">Manual attendance entry</h1>
		<p class="page-copy mt-4">
			Record present, late, or absent statuses when a QR scan is unavailable or
			an event is configured for manual attendance.
		</p>
	</div>

	<div class="panel p-6 sm:p-8">
		<form class="space-y-5" method="POST">
			{#if form?.intent === 'manual-attendance' && form?.message}
				<div
					class={`rounded-3xl px-4 py-3 text-sm ${
						form.success
							? 'border border-success/30 bg-success/10 text-success'
							: 'border border-danger/30 bg-danger/5 text-danger'
					}`}
				>
					{form.message}
				</div>
			{/if}

			<div class="grid gap-4 sm:grid-cols-2">
				<FormField label="Event" forId="eventId" error={getError('eventId')}>
					{#snippet children()}
						<select
							id="eventId"
							name="eventId"
							class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
						>
							<option value="">Select an event</option>
							{#each data.events as event}
								<option
									value={event.id}
									selected={getValue('eventId') === event.id}
								>
									{event.title} - {formatDate(event.eventDate)}
								</option>
							{/each}
						</select>
					{/snippet}
				</FormField>

				<FormField label="Member" forId="memberId" error={getError('memberId')}>
					{#snippet children()}
						<select
							id="memberId"
							name="memberId"
							class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
						>
							<option value="">Select a member</option>
							{#each data.members as member}
								<option
									value={member.id}
									selected={getValue('memberId') === member.id}
								>
									{member.fullNameDisplay} - {member.memberCode}
								</option>
							{/each}
						</select>
					{/snippet}
				</FormField>
			</div>

			<FormField label="Status" forId="status" error={getError('status')}>
				{#snippet children()}
					<select
						id="status"
						name="status"
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						<option
							value="present"
							selected={getValue('status', 'present') === 'present'}
						>
							Present
						</option>
						<option value="late" selected={getValue('status') === 'late'}
							>Late</option
						>
						<option value="absent" selected={getValue('status') === 'absent'}
							>Absent</option
						>
					</select>
				{/snippet}
			</FormField>

			<Textarea
				id="notes"
				name="notes"
				label="Notes"
				rows={4}
				value={getValue('notes')}
				error={getError('notes')}
			/>

			<div class="flex flex-wrap gap-3">
				<Button type="submit">Save attendance</Button>
				<a href="/attendance">
					<Button type="button" variant="ghost">Back to attendance</Button>
				</a>
			</div>
		</form>
	</div>
</section>
