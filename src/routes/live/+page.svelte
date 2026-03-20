<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import Input from '$ui/components/input.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
		roomId?: string;
	};

	function getFormState() {
		return (form ?? {}) as FormShape;
	}

	function getRoomCount() {
		return data.rooms.length;
	}

	function getLiveRoomCount() {
		return data.rooms.filter((room) => room.status === 'live').length;
	}

	function formatDate(value: Date) {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: 'numeric',
			minute: '2-digit'
		}).format(new Date(value));
	}

	function getRoomSummary(room: PageData['rooms'][number]) {
		if (room.status === 'live') {
			return room.isHost
				? 'Your broadcast room is live now.'
				: 'This room is broadcasting right now.';
		}

		if (room.status === 'ended') {
			return 'This room has an ended broadcast and can be reopened from the room page.';
		}

		return room.isHost
			? 'Your room is ready when you want to start broadcasting.'
			: 'You have approved access when the host starts broadcasting.';
	}
</script>

<section class="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
	<aside class="space-y-6">
		<div class="panel p-6 sm:p-8">
			<p class="kicker">Live Broadcast</p>
			<h1 class="page-title mt-3">Manage live rooms inside the app</h1>
			<p class="page-copy mt-4">
				Broadcasts now run through the built-in WebRTC room flow. Open a room to
				host, approve viewers, and watch the stream without external embeds.
			</p>

			<div class="mt-6 grid gap-4 sm:grid-cols-2">
				<div class="rounded-[1.5rem] border border-line bg-white/70 p-4">
					<p
						class="text-xs font-semibold uppercase tracking-[0.16em] text-muted"
					>
						Accessible rooms
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{getRoomCount()}
					</p>
				</div>
				<div class="rounded-[1.5rem] border border-line bg-white/70 p-4">
					<p
						class="text-xs font-semibold uppercase tracking-[0.16em] text-muted"
					>
						Live now
					</p>
					<p class="mt-3 font-display text-4xl font-semibold text-ink">
						{getLiveRoomCount()}
					</p>
				</div>
			</div>
		</div>

		<div class="panel p-6 sm:p-8">
			<div>
				<p class="kicker">Broadcast Flow</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					What changed
				</h2>
				<p class="mt-4 text-sm leading-6 text-muted">
					The old provider-based session form has been removed. Rooms are
					created here, and the actual host or viewer experience continues on
					the room detail page.
				</p>
			</div>

			<div class="mt-6 space-y-3 text-sm text-muted">
				<p>Open a room to start or end a broadcast.</p>
				<p>
					Approved viewers join the same room page to receive the live stream.
				</p>
				<p>No YouTube, Facebook, or custom embed URLs are required.</p>
			</div>
		</div>

		{#if data.canManageLivestream}
			<div class="panel p-6 sm:p-8">
				<div>
					<p class="kicker">Create Room</p>
					<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
						Start a new live room
					</h2>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createRoom">
					{#if getFormState().intent === 'create-room' && getFormState().message}
						<div
							class={`rounded-3xl px-4 py-3 text-sm ${getFormState().success ? 'border border-brand/20 bg-brand-soft/30 text-ink' : 'border border-danger/30 bg-danger/5 text-danger'}`}
						>
							{getFormState().message}
							{#if getFormState().success && getFormState().roomId}
								<a
									class="ml-2 font-semibold no-underline"
									href={`/live/${getFormState().roomId}`}
								>
									Open room
								</a>
							{/if}
						</div>
					{/if}

					<Input
						id="title"
						name="title"
						label="Room title"
						required
						value={String(getFormState().form?.title ?? '')}
						error={getFormState().intent === 'create-room'
							? getFormState().errors?.title?.[0]
							: undefined}
					/>

					<Button type="submit" block>Create live room</Button>
				</form>
			</div>
		{/if}
	</aside>

	<section class="panel p-6 sm:p-8">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Rooms</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Live room lobby
				</h2>
			</div>
			<p class="text-sm text-muted">{getRoomCount()} room(s)</p>
		</div>

		{#if data.rooms.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No live rooms yet"
					copy={data.canManageLivestream
						? 'Create the first room to start broadcasting inside Smart Church.'
						: 'A live room will appear here once a manager creates one and grants you access.'}
				/>
			</div>
		{:else}
			<div class="mt-6 space-y-4">
				{#each data.rooms as room}
					<article class="rounded-[1.75rem] border border-line bg-white/90 p-5">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<div>
								<div class="flex flex-wrap items-center gap-2">
									<h3 class="font-display text-2xl font-semibold text-ink">
										{room.title}
									</h3>
									{#if room.status === 'live'}
										<span
											class="rounded-full bg-danger px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white"
										>
											Live now
										</span>
									{/if}
								</div>
								<p class="mt-2 text-sm leading-6 text-muted">
									{getRoomSummary(room)}
								</p>
							</div>
							<span
								class={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
									room.status === 'live'
										? 'bg-danger/10 text-danger'
										: room.status === 'ended'
											? 'bg-ink/10 text-ink'
											: 'bg-brand-soft text-brand-strong'
								}`}
							>
								{room.status}
							</span>
						</div>

						<div class="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-3">
							<p>
								<span class="font-semibold text-ink">Role:</span>
								{room.isHost ? ' Host' : ' Viewer'}
							</p>
							<p>
								<span class="font-semibold text-ink">Access:</span>
								{room.canView ? ' Approved' : ' Removed'}
							</p>
							<p>
								<span class="font-semibold text-ink">Updated:</span>
								{formatDate(room.updatedAt)}
							</p>
						</div>

						<div
							class="mt-5 flex items-center justify-between border-t border-line/80 pt-5 text-sm text-muted"
						>
							<p>Created {formatDate(room.createdAt)}</p>
							<a class="font-semibold no-underline" href={`/live/${room.id}`}>
								{room.status === 'live' ? 'Join live room' : 'Open room'}
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</section>
</section>
