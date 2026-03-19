<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		userId?: string;
		success?: boolean;
	};

	function getFormState(): FormShape {
		return (form ?? {}) as FormShape;
	}

	function getCreateUserValue(
		field: 'name' | 'email' | 'password' | 'roleId'
	) {
		const formState = getFormState();
		if (
			formState.intent === 'create-user' &&
			formState.form &&
			field in formState.form
		) {
			const value = formState.form[field];
			return typeof value === 'string' ? value : '';
		}

		return field === 'roleId' ? data.roles[0]?.id ?? '' : '';
	}

	function getCreateUserError(
		field: 'name' | 'email' | 'password' | 'roleId'
	) {
		const formState = getFormState();

		if (formState.intent !== 'create-user' || !formState.errors) {
			return undefined;
		}

		const errors = formState.errors;
		const value = errors[field];
		return Array.isArray(value) ? value[0] : undefined;
	}
</script>

<section class="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
	<aside class="panel h-fit space-y-6 p-6 sm:p-8">
		<div>
			<p class="kicker">User Management</p>
			<h1 class="page-title mt-3">Create role-scoped accounts</h1>
			<p class="page-copy mt-4">
				Only authorized staff can create accounts and assign church roles. Better
				Auth's built-in role field now stays as compatibility metadata, while
				church access comes from `church_user_roles`.
			</p>
		</div>

		<form class="space-y-5" method="POST" action="?/createUser">
			{#if form?.intent === 'create-user' && form?.message}
				<div
					class="rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
				>
					{form.message}
				</div>
			{/if}

			<Input
				id="name"
				name="name"
				label="Full name"
				placeholder="Avery Quinn"
				required
				value={getCreateUserValue('name')}
				error={getCreateUserError('name')}
			/>

			<Input
				id="email"
				name="email"
				type="email"
				label="Email"
				placeholder="avery@example.com"
				required
				value={getCreateUserValue('email')}
				error={getCreateUserError('email')}
			/>

			<Input
				id="password"
				name="password"
				type="password"
				label="Temporary password"
				required
				value={getCreateUserValue('password')}
				error={getCreateUserError('password')}
			/>

			<FormField
				label="Church role"
				forId="roleId"
				error={getCreateUserError('roleId')}
				hint="System roles stay available, and custom church roles can now be assigned here."
			>
				{#snippet children()}
					<select
						id="roleId"
						name="roleId"
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						{#each data.roles as role}
							<option
								value={role.id}
								selected={getCreateUserValue('roleId') === role.id}
								>{role.name}</option
							>
						{/each}
					</select>
				{/snippet}
			</FormField>

			<Button type="submit" block>Create account</Button>
		</form>
	</aside>

	<section class="panel p-6 sm:p-8">
		<div class="flex items-center justify-between gap-4">
			<div>
				<p class="kicker">Directory</p>
				<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
					Current application users
				</h2>
			</div>
			<p class="text-sm text-muted">{data.users.length} user(s)</p>
		</div>

		{#if form?.intent === 'update-role' && form?.message}
			<div
				class="mt-5 rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
			>
				{form.message}
			</div>
		{/if}

		<div class="mt-6 space-y-4">
			{#each data.users as user}
				<form
					class="rounded-[1.75rem] border border-line bg-white/90 p-5"
					method="POST"
					action="?/updateRole"
				>
					<input type="hidden" name="userId" value={user.userId} />

					<div class="flex flex-wrap items-start justify-between gap-4">
						<div class="min-w-0">
							<h3 class="font-display text-2xl font-semibold text-ink">
								{user.name}
							</h3>
							<p class="mt-1 text-sm text-muted">{user.email}</p>
							<p class="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
								Auth compatibility role: {user.authRole ?? 'viewer'}
							</p>
						</div>

						<div class="min-w-[12rem]">
							<label class="flex flex-col gap-2 text-sm font-medium text-ink">
								<span>Church role</span>
								<select
									name="roleId"
									class="rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
								>
									{#each data.roles as role}
										<option
											value={role.id}
											selected={user.assignedRoles[0]?.id === role.id}
										>
											{role.name}
										</option>
									{/each}
								</select>
							</label>
						</div>
					</div>

					{#if user.assignedRoles.length > 1}
						<p class="mt-3 text-sm text-warning">
							Multiple church roles were found for this user. Saving will collapse
							them to the selected role.
						</p>
					{/if}

					<div
						class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5"
					>
						<div class="text-sm text-muted">
							{#if user.assignedRoles[0]}
								Assigned: {user.assignedRoles[0].name}
							{:else}
								No church role assigned yet
							{/if}
							{user.banned ? ' · Banned user' : ' · Active user'}
						</div>
						<Button type="submit" variant="secondary">Update role</Button>
					</div>
				</form>
			{/each}
		</div>
	</section>
</section>
