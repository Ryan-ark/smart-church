<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import Input from '$ui/components/input.svelte';
	import Textarea from '$ui/components/textarea.svelte';
	import FormField from '$ui/components/form-field.svelte';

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
</script>

<section class="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
	<aside class="space-y-6">
		<div class="panel p-6 sm:p-8">
			<p class="kicker">Livestream</p>
			<h1 class="page-title mt-3">Church livestream center</h1>
			<p class="page-copy mt-4">
				The live module now centers on broadcast sessions instead of private room
				membership. Viewers see the current live stream, while admins can create
				and control sessions.
			</p>
		</div>

		{#if data.activeSession}
			<div class="panel p-6 sm:p-8">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Live Now</p>
						<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
							{data.activeSession.title}
						</h2>
					</div>
					<span class="rounded-full bg-danger px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
						Live
					</span>
				</div>

				{#if data.activeSession.embedUrl}
					<div class="mt-6 overflow-hidden rounded-[1.75rem] border border-line bg-black">
						<iframe
							class="aspect-video w-full"
							src={data.activeSession.embedUrl}
							title={data.activeSession.title}
							allow="autoplay; encrypted-media; picture-in-picture"
							allowfullscreen
						></iframe>
					</div>
				{/if}
			</div>
		{:else}
			<div class="panel p-6 sm:p-8">
				<EmptyState
					title="No livestream is active"
					copy="A live stream will appear here when a church broadcast session is started."
				/>
			</div>
		{/if}

		{#if data.canManageLivestream}
			<div class="panel p-6 sm:p-8">
				<div>
					<p class="kicker">Create Session</p>
					<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
						Add a livestream session
					</h2>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createSession">
					{#if form?.intent === 'create-livestream' && form?.message}
						<div class="rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
							{form.message}
						</div>
					{/if}

					<Input id="title" name="title" label="Title" required />
					<Textarea id="description" name="description" label="Description" rows={3} />

					<div class="grid gap-4 sm:grid-cols-2">
						<FormField
							label="Provider"
							forId="providerType"
							error={getFormState().intent === 'create-livestream'
								? getFormState().errors?.providerType?.[0]
								: undefined}
						>
							{#snippet children()}
								<select
									id="providerType"
									name="providerType"
									class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
								>
									<option value="youtube">YouTube</option>
									<option value="facebook">Facebook</option>
									<option value="custom">Custom</option>
								</select>
							{/snippet}
						</FormField>

						<Input
							id="embedUrl"
							name="embedUrl"
							label="Embed URL"
							required
							error={getFormState().intent === 'create-livestream'
								? getFormState().errors?.embedUrl?.[0]
								: undefined}
						/>
					</div>

					<Button type="submit" block>Create livestream session</Button>
				</form>
			</div>
		{/if}
	</aside>

	<section class="panel p-6 sm:p-8">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Sessions</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Livestream schedule
				</h2>
			</div>
			<p class="text-sm text-muted">{data.sessions.length} session(s)</p>
		</div>

		{#if data.sessions.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No livestream sessions yet"
					copy="Create the first church livestream session to start publishing services."
				/>
			</div>
		{:else}
			<div class="mt-6 space-y-4">
				{#each data.sessions as session}
					<article class="rounded-[1.75rem] border border-line bg-white/90 p-5">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h3 class="font-display text-2xl font-semibold text-ink">
									{session.title}
								</h3>
								<p class="mt-2 text-sm leading-6 text-muted">
									{session.description || 'No description yet.'}
								</p>
							</div>
							<span class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong">
								{session.status}
							</span>
						</div>

						<p class="mt-4 text-sm text-muted">{session.providerType}</p>

						{#if data.canManageLivestream}
							<div class="mt-5 flex flex-wrap gap-3">
								<form method="POST" action="?/updateStatus">
									<input type="hidden" name="sessionId" value={session.id} />
									<input type="hidden" name="status" value="live" />
									<Button type="submit" variant="primary">Go Live</Button>
								</form>
								<form method="POST" action="?/updateStatus">
									<input type="hidden" name="sessionId" value={session.id} />
									<input type="hidden" name="status" value="ended" />
									<Button type="submit" variant="ghost">End</Button>
								</form>
								<form method="POST" action="?/updateStatus">
									<input type="hidden" name="sessionId" value={session.id} />
									<input type="hidden" name="status" value="draft" />
									<Button type="submit" variant="secondary">Back to Draft</Button>
								</form>
							</div>
						{/if}
					</article>
				{/each}
			</div>
		{/if}
	</section>
</section>
