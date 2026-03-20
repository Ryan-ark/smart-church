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
		'w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand';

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

	<div class="grid gap-4 sm:grid-cols-2">
		<Input
			id="firstName"
			name="firstName"
			label="First name"
			required
			value={getValue('firstName')}
			error={getError('firstName')}
		/>
		<Input
			id="lastName"
			name="lastName"
			label="Last name"
			required
			value={getValue('lastName')}
			error={getError('lastName')}
		/>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<Input
			id="middleName"
			name="middleName"
			label="Middle name"
			value={getValue('middleName')}
			error={getError('middleName')}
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
		<Input
			id="email"
			name="email"
			type="email"
			label="Email"
			value={getValue('email')}
			error={getError('email')}
		/>
		<Input
			id="address"
			name="address"
			label="Address"
			value={getValue('address')}
			error={getError('address')}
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

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Church Directory</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Members directory
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Use the web directory as a clean management index. Search and inspect members first,
					then open a focused create flow only when you need a new record.
				</p>
			</div>

			{#if data.canCreateMembers}
				<div class="action-strip">
					<Button type="button" onclick={() => (showCreateSheet = true)}>
						Create member
					</Button>
				</div>
			{/if}
		</div>
	</header>

	<section class="utility-toolbar">
		<form class="utility-toolbar-grid flex-1" method="GET">
			<input type="hidden" name="status" value={selectedStatus} />
			<Input
				id="search"
				name="search"
				label="Search"
				value={data.search}
				placeholder="Name, code, or email"
			/>
			<div class="md:col-span-2 xl:col-span-3 flex flex-wrap items-end gap-2">
				{#each memberStatuses as status}
					<a
						class={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold no-underline transition ${
							selectedStatus === status.value
								? 'bg-brand text-white'
								: 'border border-line bg-white text-ink hover:border-brand/20 hover:bg-brand-soft/18'
						}`}
						href={`?${new URLSearchParams(
							Object.entries({
								search: data.search,
								status: status.value
							}).filter(([, value]) => value)
						).toString()}`}
					>
						{status.label}
						<span class="ml-2 text-xs opacity-80">{memberCounts[status.value]}</span>
					</a>
				{/each}
				<Button type="submit" variant="ghost">Apply</Button>
			</div>
		</form>
	</section>

	<div class="workspace-grid">
		<div class="space-y-6">
			{#if form?.success}
				<div class="rounded-[1.4rem] border border-success/20 bg-success/5 px-5 py-4 text-sm text-success">
					Member created successfully. The directory has been refreshed with the new record.
				</div>
			{/if}

			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Member List</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Directory records
						</h2>
					</div>
					<span class="badge-muted">{visibleMembers.length} records</span>
				</div>

				{#if visibleMembers.length === 0}
					<div class="mt-6">
						<EmptyState
							title="No members found"
							copy="Try a different search or status filter, or create the first member record to begin attendance and QR workflows."
						/>
					</div>
				{:else}
					<div class="data-table-wrap mt-6 hidden lg:block">
						<table class="data-table">
							<thead>
								<tr>
									<th>Member</th>
									<th>Ministry</th>
									<th>Status</th>
									<th>Contact</th>
									<th>Code</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{#each visibleMembers as member}
									<tr>
										<td>
											<div class="flex items-start gap-3">
												<div class="mobile-avatar h-11 w-11 shrink-0 text-xs">
													{getInitials(member.fullNameDisplay)}
												</div>
												<div class="min-w-0">
													<p class="font-semibold text-ink">{member.fullNameDisplay}</p>
													<p class="mt-1 text-sm text-muted">
														{member.email ?? 'No email on file'}
													</p>
												</div>
											</div>
										</td>
										<td class="text-muted">{member.ministryName ?? 'Unassigned'}</td>
										<td>
											<span class="badge-brand">{member.membershipStatus}</span>
										</td>
										<td class="text-muted">{member.phone ?? 'No phone on file'}</td>
										<td class="text-muted">{member.memberCode}</td>
										<td>
											<a href={`/members/${member.id}/qr`}>
												<Button variant="ghost" size="sm">View QR</Button>
											</a>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<div class="mt-6 space-y-4 lg:hidden">
						{#each visibleMembers as member}
							<article class="desktop-surface p-5">
								<div class="flex items-start gap-4">
									<div class="mobile-avatar shrink-0">
										{getInitials(member.fullNameDisplay)}
									</div>

									<div class="min-w-0 flex-1">
										<div class="flex flex-wrap items-start justify-between gap-3">
											<div class="min-w-0">
												<h2 class="truncate font-display text-2xl font-semibold text-ink">
													{member.fullNameDisplay}
												</h2>
												<p class="mt-1 text-sm text-muted">
													{member.memberCode}
													{#if member.ministryName}
														<span class="mx-1">-</span>{member.ministryName}
													{/if}
												</p>
											</div>

											<span class="badge-brand">{member.membershipStatus}</span>
										</div>

										<div class="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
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
					</div>
				{/if}
			</section>
		</div>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Directory Insight</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Status coverage
				</h2>
				<div class="mt-6 space-y-3">
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							All members
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{memberCounts.all}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Active
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{memberCounts.active}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Visitors
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{memberCounts.visitor}</p>
					</div>
					<div class="metric-card">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
							Inactive
						</p>
						<p class="mt-2 font-display text-3xl font-semibold text-ink">{memberCounts.inactive}</p>
					</div>
				</div>
			</section>

			<section class="section-card">
				<p class="kicker">Desktop Workflow</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Keep the list primary
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Search and filter in place, open the QR route from each row, and use the create
					member modal only when a new record is needed.
				</p>
			</section>
		</aside>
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
			class="modal-backdrop"
			type="button"
			aria-label="Close add member form"
			onclick={() => (showCreateSheet = false)}
		></button>
		<div class="modal-shell">
			<div class="modal-card">
				<div class="flex items-start justify-between gap-4">
					<div>
						<p class="kicker">Create Member</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
							Add a new church record
						</h2>
						<p class="mt-3 text-sm leading-6 text-muted">
							Create the record in a focused modal, then return to the directory.
						</p>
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
		</div>
	{/if}
</section>
