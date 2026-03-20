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

<section class="workspace-page workspace-page--narrow">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Attendance Entry</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Manual attendance
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Use this focused form when a QR scan is unavailable or when an event is configured for manual attendance only.
				</p>
			</div>

			<div class="action-strip">
				<a href="/attendance">
					<Button variant="ghost">Back to attendance</Button>
				</a>
			</div>
		</div>
	</header>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
		<section class="section-card">
			<form class="space-y-5" method="POST">
				{#if form?.intent === 'manual-attendance' && form?.message}
					<div class={`rounded-[1.35rem] px-4 py-3 text-sm ${form.success ? 'border border-success/30 bg-success/10 text-success' : 'border border-danger/30 bg-danger/5 text-danger'}`}>
						{form.message}
					</div>
				{/if}

				<div class="grid gap-4 sm:grid-cols-2">
					<FormField label="Event" forId="eventId" error={getError('eventId')}>
						{#snippet children()}
							<select id="eventId" name="eventId" class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
								<option value="">Select an event</option>
								{#each data.events as event}
									<option value={event.id} selected={getValue('eventId') === event.id}>
										{event.title} - {formatDate(event.eventDate)}
									</option>
								{/each}
							</select>
						{/snippet}
					</FormField>

					<FormField label="Member" forId="memberId" error={getError('memberId')}>
						{#snippet children()}
							<select id="memberId" name="memberId" class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
								<option value="">Select a member</option>
								{#each data.members as member}
									<option value={member.id} selected={getValue('memberId') === member.id}>
										{member.fullNameDisplay} - {member.memberCode}
									</option>
								{/each}
							</select>
						{/snippet}
					</FormField>
				</div>

				<FormField label="Status" forId="status" error={getError('status')}>
					{#snippet children()}
						<div class="grid gap-3 sm:grid-cols-3">
							{#each ['present', 'late', 'absent'] as status}
								<label class="desktop-surface flex cursor-pointer items-center gap-3 px-4 py-4">
									<input type="radio" name="status" value={status} class="h-4 w-4 border-line text-brand focus:ring-brand" checked={getValue('status', 'present') === status} />
									<span class="text-sm font-semibold capitalize text-ink">{status}</span>
								</label>
							{/each}
						</div>
					{/snippet}
				</FormField>

				<Textarea id="notes" name="notes" label="Notes" rows={4} value={getValue('notes')} error={getError('notes')} />

				<div class="action-strip pt-2">
					<Button type="submit">Save attendance</Button>
					<a href="/attendance">
						<Button type="button" variant="ghost">Cancel</Button>
					</a>
				</div>
			</form>
		</section>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Guidance</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					When to use this
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Use manual attendance for late arrivals, corrected entries, or events that do not rely on member QR scans.
				</p>
			</section>
		</aside>
	</div>
</section>
