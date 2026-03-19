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
	};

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
</script>

<section class="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
	<aside class="panel h-fit space-y-6 p-6 sm:p-8">
		<div>
			<p class="kicker">Members</p>
			<h1 class="page-title mt-3">Church member directory</h1>
			<p class="page-copy mt-4">
				Create a dedicated church record for each member so attendance, QR codes,
				and ministry assignments can build on a clean foundation.
			</p>
		</div>

		{#if data.canCreateMembers}
			<form class="space-y-5" method="POST" action="?/createMember">
				{#if form?.intent === 'create-member' && form?.message}
					<div
						class="rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
					>
						{form.message}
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
							<select
								id="gender"
								name="gender"
								class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
							>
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
								class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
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
						<select
							id="ministryId"
							name="ministryId"
							class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
						>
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
			</form>
		{:else}
			<EmptyState
				title="Member management is restricted"
				copy="Your current role can view church activity but cannot create member records."
			/>
		{/if}
	</aside>

	<section class="panel p-6 sm:p-8">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<p class="kicker">Directory</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Current church members
				</h2>
			</div>

			<form method="GET">
				<label class="flex flex-col gap-2 text-sm font-medium text-ink">
					<span>Search</span>
					<input
						name="search"
						value={data.search}
						placeholder="Search name, code, or email"
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					/>
				</label>
			</form>
		</div>

		{#if data.members.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No members found"
					copy="Add your first member record to start building attendance and QR workflows."
				/>
			</div>
		{:else}
			<div class="mt-6 space-y-4">
				{#each data.members as member}
					<article class="rounded-[1.75rem] border border-line bg-white/90 p-5">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h3 class="font-display text-2xl font-semibold text-ink">
									{member.fullNameDisplay}
								</h3>
								<p class="mt-1 text-sm text-muted">
									{member.memberCode}
									{#if member.ministryName}
										· {member.ministryName}
									{/if}
								</p>
							</div>

							<span
								class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong"
							>
								{member.membershipStatus}
							</span>
						</div>

						<div class="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-2">
							<p>{member.email ?? 'No email on file'}</p>
							<p>{member.phone ?? 'No phone on file'}</p>
						</div>

						<div class="mt-5 flex flex-wrap gap-3">
							<a href={`/members/${member.id}/qr`}>
								<Button variant="ghost">View QR</Button>
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</section>
</section>
