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
			return room.isHost ? 'Your broadcast room is live now.' : 'This room is broadcasting right now.';
		}

		if (room.status === 'ended') {
			return 'This room has ended and can still be reopened from the room page.';
		}

		return room.isHost
			? 'Your room is ready when you want to start broadcasting.'
			: 'You have approved access when the host starts broadcasting.';
	}
</script>

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Broadcast Hub</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Livestream workspace
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Use the desktop live hub as a media-centered workspace with a session rail, a primary broadcast column, and a context panel for operators.
				</p>
			</div>

			<div class="action-strip">
				{#if data.canManageLivestream}
					<a href="#create-room">
						<Button>Create room</Button>
					</a>
				{/if}
			</div>
		</div>
	</header>

	<div class="grid gap-6 xl:grid-cols-[16rem_minmax(0,1fr)_20rem]">
		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Sessions</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Room rail</h2>
				{#if data.rooms.length === 0}
					<div class="mt-6">
						<EmptyState title="No rooms yet" copy={data.canManageLivestream ? 'Create the first room to start broadcasting inside Smart Church.' : 'A room will appear here when a manager creates one and grants access.'} />
					</div>
				{:else}
					<div class="mt-6 space-y-3">
						{#each data.rooms as room}
							<a class="aside-card block text-ink no-underline" href={`/live/${room.id}`}>
								<div class="flex items-center justify-between gap-3">
									<p class="font-semibold">{room.title}</p>
									{#if room.status === 'live'}
										<span class="status-dot bg-danger"></span>
									{/if}
								</div>
								<p class="mt-2 text-sm leading-6 text-muted">{getRoomSummary(room)}</p>
							</a>
						{/each}
					</div>
				{/if}
			</section>
		</aside>

		<div class="space-y-6">
			<section class="section-card">
				<div class="rounded-[1.75rem] bg-ink p-6 text-white">
					<p class="text-xs font-semibold uppercase tracking-[0.22em] text-white/58">Featured broadcast</p>
					{#if getLiveRoomCount() > 0}
						<h2 class="mt-4 font-display text-4xl font-semibold tracking-tight">
							{data.rooms.find((room) => room.status === 'live')?.title}
						</h2>
						<p class="mt-4 max-w-2xl text-sm leading-7 text-white/72">
							The active livestream should dominate the center column. Open the room page to host, moderate access, or join the current service.
						</p>
						<div class="mt-6">
							<a href={`/live/${data.rooms.find((room) => room.status === 'live')?.id}`}>
								<Button class="bg-white text-brand-strong hover:bg-white/92">Open live room</Button>
							</a>
						</div>
					{:else}
						<h2 class="mt-4 font-display text-4xl font-semibold tracking-tight">No livestream is active</h2>
						<p class="mt-4 max-w-2xl text-sm leading-7 text-white/72">
							When no room is live, keep the center area calm and use it to highlight upcoming or recently used broadcast rooms.
						</p>
					{/if}
				</div>
			</section>

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Rooms</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Broadcast room list</h2>
					</div>
					<span class="badge-muted">{getRoomCount()} rooms</span>
				</div>

				{#if data.rooms.length === 0}
					<div class="mt-6">
						<EmptyState title="No live rooms yet" copy={data.canManageLivestream ? 'Create the first room to start broadcasting inside Smart Church.' : 'A live room will appear here once a manager creates one and grants you access.'} />
					</div>
				{:else}
					<div class="mt-6 space-y-4">
						{#each data.rooms as room}
							<article class="desktop-surface p-5">
								<div class="flex flex-wrap items-start justify-between gap-4">
									<div>
										<div class="flex flex-wrap items-center gap-2">
											<h3 class="font-display text-2xl font-semibold text-ink">{room.title}</h3>
											{#if room.status === 'live'}
												<span class="badge bg-danger px-3 py-1 text-white">Live now</span>
											{/if}
										</div>
										<p class="mt-2 text-sm leading-6 text-muted">{getRoomSummary(room)}</p>
									</div>
									<span class={`badge ${room.status === 'live' ? 'bg-danger/10 text-danger' : room.status === 'ended' ? 'bg-ink/10 text-ink' : 'bg-brand-soft text-brand-strong'}`}>{room.status}</span>
								</div>

								<div class="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-3">
									<p><span class="font-semibold text-ink">Role:</span>{room.isHost ? ' Host' : ' Viewer'}</p>
									<p><span class="font-semibold text-ink">Access:</span>{room.canView ? ' Approved' : ' Removed'}</p>
									<p><span class="font-semibold text-ink">Updated:</span>{formatDate(room.updatedAt)}</p>
								</div>

								<div class="mt-5 flex items-center justify-between border-t border-line/80 pt-5 text-sm text-muted">
									<p>Created {formatDate(room.createdAt)}</p>
									<a class="font-semibold no-underline" href={`/live/${room.id}`}>{room.status === 'live' ? 'Join live room' : 'Open room'}</a>
								</div>
							</article>
						{/each}
					</div>
				{/if}
			</section>
		</div>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Context</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Service notes</h2>
				<div class="mt-6 space-y-3">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Accessible rooms</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{getRoomCount()}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Live now</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{getLiveRoomCount()}</p>
					</div>
				</div>
				<p class="mt-5 text-sm leading-7 text-muted">
					This right column is reserved for church context rather than noisy social activity. Use it for notes, prayer context, and live operating guidance.
				</p>
			</section>

			{#if data.canManageLivestream}
				<section id="create-room" class="section-card">
					<p class="kicker">Create Room</p>
					<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Start a new live room</h2>

					<form class="mt-6 space-y-5" method="POST" action="?/createRoom">
						{#if getFormState().intent === 'create-room' && getFormState().message}
							<div class={`rounded-[1.35rem] px-4 py-3 text-sm ${getFormState().success ? 'border border-brand/20 bg-brand-soft/30 text-ink' : 'border border-danger/30 bg-danger/5 text-danger'}`}>
								{getFormState().message}
								{#if getFormState().success && getFormState().roomId}
									<a class="ml-2 font-semibold no-underline" href={`/live/${getFormState().roomId}`}>Open room</a>
								{/if}
							</div>
						{/if}

						<Input id="title" name="title" label="Room title" required value={String(getFormState().form?.title ?? '')} error={getFormState().intent === 'create-room' ? getFormState().errors?.title?.[0] : undefined} />

						<Button type="submit" block>Create live room</Button>
					</form>
				</section>
			{/if}
		</aside>
	</div>
</section>
