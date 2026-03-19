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

<section class="mx-auto max-w-4xl space-y-6">
	<div class="panel p-6 sm:p-8">
		<p class="kicker">Event</p>
		<h1 class="page-title mt-3">Edit event</h1>
		<p class="page-copy mt-4">
			Update the title, schedule, attendance mode, and location for {data.event
				.title}.
		</p>
	</div>

	<div class="panel p-6 sm:p-8">
		<form class="space-y-5" method="POST">
			{#if form?.intent === 'update-event' && form?.message}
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
							<option value="mass" selected={getValue('eventType') === 'mass'}
								>Mass</option
							>
							<option
								value="worship_service"
								selected={getValue('eventType') === 'worship_service'}
							>
								Worship Service
							</option>
							<option
								value="prayer_meeting"
								selected={getValue('eventType') === 'prayer_meeting'}
							>
								Prayer Meeting
							</option>
							<option
								value="youth_event"
								selected={getValue('eventType') === 'youth_event'}
							>
								Youth Event
							</option>
							<option
								value="special_event"
								selected={getValue('eventType') === 'special_event'}
							>
								Special Event
							</option>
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
							<option
								value="qr_and_manual"
								selected={getValue('attendanceMode') === 'qr_and_manual'}
							>
								QR and Manual
							</option>
							<option
								value="qr_only"
								selected={getValue('attendanceMode') === 'qr_only'}
							>
								QR Only
							</option>
							<option
								value="manual_only"
								selected={getValue('attendanceMode') === 'manual_only'}
							>
								Manual Only
							</option>
						</select>
					{/snippet}
				</FormField>
			</div>

			<div class="flex flex-wrap gap-3">
				<Button type="submit">Save changes</Button>
				<a href={`/attendance/events/${data.event.id}`}>
					<Button type="button" variant="ghost">Cancel</Button>
				</a>
			</div>
		</form>
	</div>
</section>
