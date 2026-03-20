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

	function getCreateUserValue(field: 'name' | 'email' | 'password' | 'roleId') {
		const formState = getFormState();
		if (formState.intent === 'create-user' && formState.form && field in formState.form) {
			const value = formState.form[field];
			return typeof value === 'string' ? value : '';
		}

		return field === 'roleId' ? data.roles[0]?.id ?? '' : '';
	}

	function getCreateUserError(field: 'name' | 'email' | 'password' | 'roleId') {
		const formState = getFormState();

		if (formState.intent !== 'create-user' || !formState.errors) {
			return undefined;
		}

		const errors = formState.errors;
		const value = errors[field];
		return Array.isArray(value) ? value[0] : undefined;
	}
</script>

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Workspace Access</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">User management</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Manage application accounts and church role assignments from one desktop surface. Compatibility auth roles remain visible, but the church role assignment is primary.
				</p>
			</div>

			<span class="badge-muted">{data.users.length} users</span>
		</div>
	</header>

	<div class="workspace-grid">
		<div class="space-y-6">
			<section class="section-card">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="kicker">Directory</p>
						<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Current application users</h2>
					</div>
				</div>

				{#if form?.intent === 'update-role' && form?.message}
					<div class="mt-5 rounded-[1.35rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{form.message}</div>
				{/if}

				<div class="mt-6 space-y-4">
					{#each data.users as user}
						<form class="desktop-surface p-5" method="POST" action="?/updateRole">
							<input type="hidden" name="userId" value={user.userId} />

							<div class="flex flex-wrap items-start justify-between gap-4">
								<div class="min-w-0">
									<h3 class="font-display text-2xl font-semibold text-ink">{user.name}</h3>
									<p class="mt-1 text-sm text-muted">{user.email}</p>
									<p class="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
										Auth compatibility role: {user.authRole ?? 'viewer'}
									</p>
								</div>

								<div class="min-w-[14rem]">
									<label class="flex flex-col gap-2 text-sm font-medium text-ink">
										<span class="text-[0.95rem]">Church role</span>
										<select name="roleId" class="rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
											{#each data.roles as role}
												<option value={role.id} selected={user.assignedRoles[0]?.id === role.id}>
													{role.name}
												</option>
											{/each}
										</select>
									</label>
								</div>
							</div>

							{#if user.assignedRoles.length > 1}
								<p class="mt-3 text-sm text-warning">
									Multiple church roles were found for this user. Saving will collapse them to the selected role.
								</p>
							{/if}

							<div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-5">
								<div class="text-sm text-muted">
									{#if user.assignedRoles[0]}
										Assigned: {user.assignedRoles[0].name}
									{:else}
										No church role assigned yet
									{/if}
									{user.banned ? ' - Banned user' : ' - Active user'}
								</div>
								<Button type="submit" variant="secondary">Update role</Button>
							</div>
						</form>
					{/each}
				</div>
			</section>
		</div>

		<aside class="space-y-6">
			<section class="section-card">
				<div>
					<p class="kicker">Create User</p>
					<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Create role-scoped accounts</h2>
					<p class="mt-4 text-sm leading-7 text-muted">
						Create a new account and assign its church role immediately.
					</p>
				</div>

				<form class="mt-6 space-y-5" method="POST" action="?/createUser">
					{#if form?.intent === 'create-user' && form?.message}
						<div class="rounded-[1.35rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{form.message}</div>
					{/if}

					<Input id="name" name="name" label="Full name" placeholder="Avery Quinn" required value={getCreateUserValue('name')} error={getCreateUserError('name')} />
					<Input id="email" name="email" type="email" label="Email" placeholder="avery@example.com" required value={getCreateUserValue('email')} error={getCreateUserError('email')} />
					<Input id="password" name="password" type="password" label="Temporary password" required value={getCreateUserValue('password')} error={getCreateUserError('password')} />

					<FormField label="Church role" forId="roleId" error={getCreateUserError('roleId')} hint="System roles stay available, and custom church roles can be assigned here.">
						{#snippet children()}
							<select id="roleId" name="roleId" class="w-full rounded-[1.15rem] border border-line bg-white px-4 py-3.5 text-sm shadow-sm focus:border-brand focus:ring-brand">
								{#each data.roles as role}
									<option value={role.id} selected={getCreateUserValue('roleId') === role.id}>{role.name}</option>
								{/each}
							</select>
						{/snippet}
					</FormField>

					<Button type="submit" block>Create account</Button>
				</form>
			</section>

			<section class="section-card">
				<p class="kicker">Assignment Notes</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Church roles first</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Better Auth compatibility roles stay visible as metadata, but the effective access model should be reviewed and updated through church role assignment.
				</p>
			</section>
		</aside>
	</div>
</section>
