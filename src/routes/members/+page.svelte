<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import FilterIcon from '@lucide/svelte/icons/filter';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import QrCodeIcon from '@lucide/svelte/icons/qr-code';
	import SearchIcon from '@lucide/svelte/icons/search';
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

	const memberStatuses = [
		{ label: 'All', value: 'all' },
		{ label: 'Active', value: 'active' },
		{ label: 'Visitor', value: 'visitor' },
		{ label: 'Inactive', value: 'inactive' }
	] as const;

	const selectClasses =
		'border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-3';

	let showCreateSheet = $state(false);

	function getFormState(): FormShape {
		return (form ?? {}) as FormShape;
	}

	function getValue(field: string) {
		const formState = getFormState();

		if (formState.intent === 'create-member' && formState.form && field in formState.form) {
			const value = formState.form[field];
			return typeof value === 'string' ? value : '';
		}

		return '';
	}

	function getError(field: string) {
		const formState = getFormState();
		if (formState.intent !== 'create-member' || !formState.errors) return undefined;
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
		memberStatuses.some((item) => item.value === data.selectedStatus) ? data.selectedStatus : 'all'
	);

	const visibleMembers = $derived.by(() =>
		data.members.filter((member) =>
			selectedStatus === 'all' ? true : member.membershipStatus === selectedStatus
		)
	);

	const memberCounts = $derived({
		all: data.members.length,
		active: data.members.filter((member) => member.membershipStatus === 'active').length,
		visitor: data.members.filter((member) => member.membershipStatus === 'visitor').length,
		inactive: data.members.filter((member) => member.membershipStatus === 'inactive').length
	});

	$effect(() => {
		if (form?.intent === 'create-member' && data.canCreateMembers) {
			showCreateSheet = !form.success;
		}
	});
</script>

{#snippet memberFormFields()}
	{#if form?.intent === 'create-member' && form?.message}
		<div
			class={`rounded-md border px-4 py-3 text-sm ${
				form.success
					? 'border-green-500/40 bg-green-500/10 text-green-300'
					: 'border-destructive/40 bg-destructive/10 text-destructive'
			}`}
		>
			{form.message || 'Member details are invalid.'}
		</div>
	{/if}

	<div class="grid gap-4 md:grid-cols-2">
		<Field.Field>
			<Field.Label for="firstName">First name</Field.Label>
			<Input id="firstName" name="firstName" required value={getValue('firstName')} />
			{#if getError('firstName')}
				<Field.Error>{getError('firstName')}</Field.Error>
			{/if}
		</Field.Field>

		<Field.Field>
			<Field.Label for="lastName">Last name</Field.Label>
			<Input id="lastName" name="lastName" required value={getValue('lastName')} />
			{#if getError('lastName')}
				<Field.Error>{getError('lastName')}</Field.Error>
			{/if}
		</Field.Field>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		<Field.Field>
			<Field.Label for="middleName">Middle name</Field.Label>
			<Input id="middleName" name="middleName" value={getValue('middleName')} />
		</Field.Field>

		<Field.Field>
			<Field.Label for="phone">Phone</Field.Label>
			<Input id="phone" name="phone" value={getValue('phone')} />
			{#if getError('phone')}
				<Field.Error>{getError('phone')}</Field.Error>
			{/if}
		</Field.Field>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		<Field.Field>
			<Field.Label for="email">Email</Field.Label>
			<Input id="email" name="email" type="email" value={getValue('email')} />
			{#if getError('email')}
				<Field.Error>{getError('email')}</Field.Error>
			{/if}
		</Field.Field>

		<Field.Field>
			<Field.Label for="address">Address</Field.Label>
			<Input id="address" name="address" value={getValue('address')} />
			{#if getError('address')}
				<Field.Error>{getError('address')}</Field.Error>
			{/if}
		</Field.Field>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		<div class="grid gap-2">
			<Label for="gender">Gender</Label>
			<select id="gender" name="gender" class={selectClasses}>
				<option value="prefer_not_to_say">Prefer not to say</option>
				<option value="female">Female</option>
				<option value="male">Male</option>
			</select>
			{#if getError('gender')}
				<p class="text-sm text-destructive">{getError('gender')}</p>
			{/if}
		</div>

		<div class="grid gap-2">
			<Label for="membershipStatus">Status</Label>
			<select id="membershipStatus" name="membershipStatus" class={selectClasses}>
				<option value="active">Active</option>
				<option value="inactive">Inactive</option>
				<option value="visitor">Visitor</option>
			</select>
			{#if getError('membershipStatus')}
				<p class="text-sm text-destructive">{getError('membershipStatus')}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-2">
		<Label for="ministryId">Ministry</Label>
		<select id="ministryId" name="ministryId" class={selectClasses}>
			<option value="">No ministry assigned</option>
			{#each data.ministries as ministry}
				<option value={ministry.id}>{ministry.name}</option>
			{/each}
		</select>
		{#if getError('ministryId')}
			<p class="text-sm text-destructive">{getError('ministryId')}</p>
		{/if}
	</div>

	<Field.Field>
		<Field.Label for="notes">Notes</Field.Label>
		<Textarea id="notes" name="notes" rows={4} value={getValue('notes')} />
		{#if getError('notes')}
			<Field.Error>{getError('notes')}</Field.Error>
		{/if}
	</Field.Field>

	<div class="flex justify-end">
		<Button type="submit">Add member</Button>
	</div>
{/snippet}

<div class="workspace-page">
	<div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
		<Card.Card class="border-border/80">
			<Card.CardHeader class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
				<div class="space-y-2">
					<Badge variant="outline">Church Directory</Badge>
					<Card.CardTitle class="text-3xl font-semibold tracking-tight">
						Members directory
					</Card.CardTitle>
					<Card.CardDescription class="max-w-2xl text-sm leading-6">
						Search and inspect members first, then open a focused create flow only when a new
						record is needed.
					</Card.CardDescription>
				</div>

				{#if data.canCreateMembers}
					<Button type="button" onclick={() => (showCreateSheet = true)}>
						<PlusIcon />
						Create member
					</Button>
				{/if}
			</Card.CardHeader>
		</Card.Card>

		<Card.Card class="border-border/80">
			<Card.CardHeader>
				<Card.CardDescription>Directory insight</Card.CardDescription>
				<Card.CardTitle class="text-xl">Status coverage</Card.CardTitle>
			</Card.CardHeader>
			<Card.CardContent class="grid gap-3">
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">All members</p>
					<p class="mt-2 text-2xl font-semibold">{memberCounts.all}</p>
				</div>
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Active</p>
					<p class="mt-2 text-2xl font-semibold">{memberCounts.active}</p>
				</div>
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Visitors</p>
					<p class="mt-2 text-2xl font-semibold">{memberCounts.visitor}</p>
				</div>
				<div class="rounded-lg border bg-muted/20 p-4">
					<p class="text-muted-foreground text-sm">Inactive</p>
					<p class="mt-2 text-2xl font-semibold">{memberCounts.inactive}</p>
				</div>
			</Card.CardContent>
		</Card.Card>
	</div>

	<Card.Card class="border-border/80">
		<Card.CardHeader class="gap-4">
			<div>
				<Card.CardDescription>Search and filter</Card.CardDescription>
				<Card.CardTitle class="text-xl">Keep the list primary</Card.CardTitle>
			</div>
			<form class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]" method="GET">
				<div class="relative">
					<SearchIcon class="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
					<Input
						id="search"
						name="search"
						value={data.search}
						placeholder="Name, code, or email"
						class="pl-9"
					/>
				</div>
				<div class="flex flex-wrap items-center gap-2">
					{#each memberStatuses as status}
						<a
							class={`inline-flex h-9 items-center rounded-md border px-3 text-sm no-underline transition-colors ${
								selectedStatus === status.value
									? 'bg-primary text-primary-foreground'
									: 'bg-background hover:bg-muted'
							}`}
							href={`?${new URLSearchParams(
								Object.entries({
									search: data.search,
									status: status.value
								}).filter(([, value]) => value)
							).toString()}`}
						>
							<FilterIcon class="mr-2 size-4" />
							{status.label}
							<span class="ml-2 text-xs opacity-70">{memberCounts[status.value]}</span>
						</a>
					{/each}
					<Button type="submit" variant="outline">Apply</Button>
				</div>
			</form>
		</Card.CardHeader>
	</Card.Card>

	{#if form?.success}
		<div class="rounded-md border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300">
			Member created successfully. The directory has been refreshed with the new record.
		</div>
	{/if}

	<Card.Card class="border-border/80">
		<Card.CardHeader class="flex flex-row items-start justify-between gap-4">
			<div>
				<Card.CardDescription>Member list</Card.CardDescription>
				<Card.CardTitle class="text-xl">Directory records</Card.CardTitle>
			</div>
			<Badge variant="secondary">{visibleMembers.length} records</Badge>
		</Card.CardHeader>

		<Card.CardContent>
			{#if visibleMembers.length === 0}
				<EmptyState
					title="No members found"
					copy="Try a different search or status filter, or create the first member record to begin attendance and QR workflows."
				/>
			{:else}
				<div class="data-table-wrap hidden lg:block">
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
										<div class="flex items-center gap-3">
											<div class="bg-muted flex size-10 items-center justify-center rounded-full text-xs font-semibold">
												{getInitials(member.fullNameDisplay)}
											</div>
											<div class="min-w-0">
												<p class="font-medium">{member.fullNameDisplay}</p>
												<p class="text-muted-foreground mt-1 text-sm">
													{member.email ?? 'No email on file'}
												</p>
											</div>
										</div>
									</td>
									<td class="text-muted-foreground">{member.ministryName ?? 'Unassigned'}</td>
									<td><Badge>{member.membershipStatus}</Badge></td>
									<td class="text-muted-foreground">{member.phone ?? 'No phone on file'}</td>
									<td class="text-muted-foreground">{member.memberCode}</td>
									<td>
										<Button href={`/members/${member.id}/qr`} variant="outline" size="sm">
											<QrCodeIcon />
											View QR
										</Button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<div class="grid gap-4 lg:hidden">
					{#each visibleMembers as member}
						<div class="rounded-xl border bg-muted/20 p-4">
							<div class="flex items-start gap-4">
								<div class="bg-muted flex size-12 items-center justify-center rounded-full text-sm font-semibold">
									{getInitials(member.fullNameDisplay)}
								</div>
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-start justify-between gap-3">
										<div class="min-w-0">
											<p class="truncate font-medium">{member.fullNameDisplay}</p>
											<p class="text-muted-foreground mt-1 text-sm">
												{member.memberCode}
											</p>
										</div>
										<Badge>{member.membershipStatus}</Badge>
									</div>

									<div class="text-muted-foreground mt-4 grid gap-2 text-sm">
										<p>{member.email ?? 'No email on file'}</p>
										<p>{member.phone ?? 'No phone on file'}</p>
										<p>{member.ministryName ?? 'Unassigned'}</p>
									</div>

									<div class="mt-4">
										<Button href={`/members/${member.id}/qr`} variant="outline">
											<QrCodeIcon />
											View QR
										</Button>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</Card.CardContent>
	</Card.Card>

	{#if data.canCreateMembers}
		<Dialog.Root bind:open={showCreateSheet}>
			<Dialog.Content class="sm:max-w-2xl">
				<Dialog.Header>
					<Dialog.Title>Add a new church record</Dialog.Title>
					<Dialog.Description>
						Create the record in a focused shadcn dialog, then return to the directory.
					</Dialog.Description>
				</Dialog.Header>

				<form class="mt-6 grid gap-4" method="POST" action="?/createMember">
					{@render memberFormFields()}
				</form>
			</Dialog.Content>
		</Dialog.Root>
	{/if}
</div>
