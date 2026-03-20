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

	const memberStatuses = [
		{ label: 'All', value: 'all' },
		{ label: 'Active', value: 'active' },
		{ label: 'Visitor', value: 'visitor' },
		{ label: 'Inactive', value: 'inactive' }
	] as const;

	const selectClasses =
		'w-full rounded-[1.35rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand';

	let showCreateSheet = $state(false);

	function getFormState(): FormShape {
		return (form ?? {}) as FormShape;
	}

	function getValue(field: string) {
		const formState = getFormState();

		if (
			formState.intent === 'create-member' &&
			formState.form &&
			field in formState.form
		) {
			const value = formState.form[field];
			return typeof value === 'string' ? value : '';
		}

		return '';
	}

	function getError(field: string) {
		const formState = getFormState();

		if (formState.intent !== 'create-member' || !formState.errors) {
			return undefined;
		}

		return formState.errors[field]?.[0];
	}

	function getInitials(name: string) {
		return name
			.split(' ')
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0])
			.join('');
	}

	const selectedStatus = $derived(
		memberStatuses.some((item) => item.value === data.selectedStatus)
			? data.selectedStatus
			: 'all'
	);

	const visibleMembers = $derived.by(() =>
		data.members.filter((member) =>
			selectedStatus === 'all'
				? true
				: member.membershipStatus === selectedStatus
		)
	);

	const memberCounts = $derived({
		all: data.members.length,
		active: data.members.filter(
			(member) => member.membershipStatus === 'active'
		).length,
		visitor: data.members.filter(
			(member) => member.membershipStatus === 'visitor'
		).length,
		inactive: data.members.filter(
			(member) => member.membershipStatus === 'inactive'
		).length
	});

	$effect(() => {
		if (form?.intent === 'create-member' && data.canCreateMembers) {
			showCreateSheet = true;
		}
	});
</script>

{#snippet memberFormFields()}
	{#if form?.intent === 'create-member' && form?.message}
		<div
			class={`rounded-[1.4rem] px-4 py-3 text-sm ${
				form.success
					? 'border border-success/30 bg-success/5 text-success'
					: 'border border-danger/30 bg-danger/5 text-danger'
			}`}
		>
			{form.message || 'Member details are invalid.'}
		</div>
	{/if}

	<Input
		id="firstName"
		name="firstName"
		label="First name"
		required
		value={getValue('firstName')}
		error={getError('firstName')}
	/>

	<Input
		id="middleName"
		name="middleName"
		label="Middle name"
		value={getValue('middleName')}
		error={getError('middleName')}
	/>

	<Input
		id="lastName"
		name="lastName"
		label="Last name"
		required
		value={getValue('lastName')}
		error={getError('lastName')}
	/>

	<div class="grid gap-4 sm:grid-cols-2">
		<Input
			id="email"
			name="email"
			type="email"
			label="Email"
			value={getValue('email')}
			error={getError('email')}
		/>
		<Input
			id="phone"
			name="phone"
			label="Phone"
			value={getValue('phone')}
			error={getError('phone')}
		/>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<FormField label="Gender" forId="gender" error={getError('gender')}>
			{#snippet children()}
				<select id="gender" name="gender" class={selectClasses}>
					<option value="prefer_not_to_say">Prefer not to say</option>
					<option value="female">Female</option>
					<option value="male">Male</option>
				</select>
			{/snippet}
		</FormField>

		<FormField
			label="Status"
			forId="membershipStatus"
			error={getError('membershipStatus')}
		>
			{#snippet children()}
				<select
					id="membershipStatus"
					name="membershipStatus"
					class={selectClasses}
				>
					<option value="active">Active</option>
					<option value="inactive">Inactive</option>
					<option value="visitor">Visitor</option>
				</select>
			{/snippet}
		</FormField>
	</div>

	<FormField label="Ministry" forId="ministryId" error={getError('ministryId')}>
		{#snippet children()}
			<select id="ministryId" name="ministryId" class={selectClasses}>
				<option value="">No ministry assigned</option>
				{#each data.ministries as ministry}
					<option value={ministry.id}>{ministry.name}</option>
				{/each}
			</select>
		{/snippet}
	</FormField>

	<Input
		id="address"
		name="address"
		label="Address"
		value={getValue('address')}
		error={getError('address')}
	/>

	<Textarea
		id="notes"
		name="notes"
		label="Notes"
		rows={4}
		value={getValue('notes')}
		error={getError('notes')}
	/>

	<Button type="submit" block>Add member</Button>
{/snippet}

<section class="space-y-6">
	<div class="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
		<div class="space-y-6">
			<div class="panel rounded-[2rem] p-6 sm:p-8">
				<div class="flex items-start justify-between gap-4">
					<div>
						<p class="kicker">Church Directory</p>
						<h1
							class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink"
						>
							A cleaner member list for mobile use
						</h1>
						<p class="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
							Browse the directory first, then add records only when needed.
							Search, quick filters, and QR access stay close without pushing
							the list off screen.
						</p>
					</div>

					{#if data.canCreateMembers}
						<Button
							class="hidden sm:inline-flex"
							type="button"
							onclick={() => (showCreateSheet = true)}
						>
							Add member
						</Button>
					{/if}
				</div>

				<div class="mt-6 flex flex-wrap gap-3">
					<span class="mobile-header-chip">All {memberCounts.all}</span>
					<span class="mobile-header-chip">Active {memberCounts.active}</span>
					<span class="mobile-header-chip">Visitors {memberCounts.visitor}</span
					>
				</div>

				<form class="mt-6" method="GET">
					<input type="hidden" name="status" value={selectedStatus} />
					<label class="mobile-search-bar">
						<svg
							viewBox="0 0 24 24"
							class="h-5 w-5 shrink-0 fill-none stroke-current stroke-[1.8] text-muted"
						>
							<path
								d="m21 21-4.35-4.35M10.75 18a7.25 7.25 0 1 1 0-14.5 7.25 7.25 0 0 1 0 14.5Z"
								stroke-linecap="round"
								stroke-linejoin="round"
							></path>
						</svg>
						<input
							name="search"
							value={data.search}
							placeholder="Search name, code, or email"
						/>
					</label>
				</form>

				<div class="mobile-chip-row mt-4">
					{#each memberStatuses as status}
						<a
							class="mobile-chip"
							data-active={selectedStatus === status.value}
							href={`?${new URLSearchParams(
								Object.entries({
									search: data.search,
									status: status.value
								}).filter(([, value]) => value)
							).toString()}`}
						>
							{status.label}
							<span class="ml-2 text-xs opacity-75"
								>{memberCounts[status.value]}</span
							>
						</a>
					{/each}
				</div>
			</div>

			<section class="space-y-4">
				{#if form?.success}
					<div
						class="rounded-[1.7rem] border border-success/20 bg-success/5 px-5 py-4 text-sm text-success"
					>
						Member created successfully. The directory has been refreshed with
						the new record.
					</div>
				{/if}

				{#if visibleMembers.length === 0}
					<EmptyState
						title="No members found"
						copy="Try a different search or status filter, or add the first member record to start building attendance and QR workflows."
					/>
				{:else}
					{#each visibleMembers as member}
						<article class="mobile-list-card">
							<div class="flex items-start gap-4">
								<div class="mobile-avatar shrink-0">
									{getInitials(member.fullNameDisplay)}
								</div>

								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-start justify-between gap-3">
										<div class="min-w-0">
											<h2
												class="truncate font-display text-2xl font-semibold text-ink"
											>
												{member.fullNameDisplay}
											</h2>
											<p class="mt-1 text-sm text-muted">
												{member.memberCode}
												{#if member.ministryName}
													<span class="mx-1">•</span>{member.ministryName}
												{/if}
											</p>
										</div>

										<span
											class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong"
										>
											{member.membershipStatus}
										</span>
									</div>

									<div
										class="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2"
									>
										<p>{member.email ?? 'No email on file'}</p>
										<p>{member.phone ?? 'No phone on file'}</p>
									</div>

									<div class="mt-5 flex flex-wrap gap-3">
										<a href={`/members/${member.id}/qr`}>
											<Button variant="ghost">View QR</Button>
										</a>
									</div>
								</div>
							</div>
						</article>
					{/each}
				{/if}
			</section>
		</div>

		{#if data.canCreateMembers}
			<aside class="panel hidden h-fit rounded-[2rem] p-6 xl:block">
				<div>
					<p class="kicker">Create Member</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Add a new church record
					</h2>
					<p class="mt-3 text-sm leading-6 text-muted">
						Keep the entry form available on large screens while mobile stays
						list-first.
					</p>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createMember">
					{@render memberFormFields()}
				</form>
			</aside>
		{/if}
	</div>

	{#if data.canCreateMembers}
		<button
			class="mobile-floating-action xl:hidden"
			type="button"
			onclick={() => (showCreateSheet = true)}
		>
			Add member
		</button>
	{/if}

	{#if showCreateSheet && data.canCreateMembers}
		<button
			class="sheet-backdrop"
			type="button"
			aria-label="Close add member form"
			onclick={() => (showCreateSheet = false)}
		></button>
		<div class="sheet-panel xl:hidden">
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="kicker">Create Member</p>
					<h2
						class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink"
					>
						Add a new church record
					</h2>
				</div>

				<button
					class="mobile-header-back"
					type="button"
					aria-label="Close add member form"
					onclick={() => (showCreateSheet = false)}
				>
					<svg
						viewBox="0 0 24 24"
						class="h-5 w-5 fill-none stroke-current stroke-[1.8]"
					>
						<path d="m6 6 12 12M18 6 6 18" stroke-linecap="round"></path>
					</svg>
				</button>
			</div>

			<form class="mt-6 space-y-5" method="POST" action="?/createMember">
				{@render memberFormFields()}
			</form>
		</div>
	{/if}
</section>
