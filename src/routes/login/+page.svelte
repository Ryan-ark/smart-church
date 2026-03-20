<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import Input from '$ui/components/input.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	function getLoginValue(field: 'email' | 'password') {
		if (form?.form && field in form.form) {
			const value = form.form[field];
			return typeof value === 'string' ? value : '';
		}

		return '';
	}

	function getLoginError(field: 'email' | 'password') {
		if (!form?.errors) {
			return undefined;
		}

		const errors = form.errors as Record<string, string[] | undefined>;
		const value = errors[field];
		return Array.isArray(value) ? value[0] : undefined;
	}
</script>

<section class="mx-auto grid min-h-[calc(100vh-5rem)] max-w-[90rem] items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
	<div class="auth-hero-card flex min-h-[24rem] flex-col justify-between rounded-[2rem] p-8 text-white sm:p-10 lg:min-h-[42rem] lg:p-12">
		<div>
			<div class="inline-flex h-16 w-16 items-center justify-center rounded-[1.45rem] bg-white/12 text-lg font-semibold uppercase tracking-[0.24em] backdrop-blur">
				SC
			</div>
			<p class="mt-10 text-xs font-semibold uppercase tracking-[0.24em] text-white/68">
				Church Access
			</p>
			<h1 class="mt-4 max-w-xl font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
				Sign in to the Smart Church workspace
			</h1>
			<p class="mt-5 max-w-lg text-sm leading-7 text-white/78 sm:text-base">
				Desktop access for members, attendance, scanner operations, livestream oversight,
				and church administration.
			</p>
		</div>

		<div class="grid gap-4 sm:grid-cols-3">
			<div class="rounded-[1.35rem] border border-white/12 bg-white/10 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/62">
					Attendance
				</p>
				<p class="mt-3 text-sm leading-6 text-white/78">
					Keep scanner and roster workflows close during live service.
				</p>
			</div>
			<div class="rounded-[1.35rem] border border-white/12 bg-white/10 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/62">
					Members
				</p>
				<p class="mt-3 text-sm leading-6 text-white/78">
					Manage directory records and member QR utilities in one place.
				</p>
			</div>
			<div class="rounded-[1.35rem] border border-white/12 bg-white/10 p-4">
				<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/62">
					Administration
				</p>
				<p class="mt-3 text-sm leading-6 text-white/78">
					Protect access with role-aware church permissions.
				</p>
			</div>
		</div>
	</div>

	<form class="desktop-surface flex flex-col justify-center space-y-6 rounded-[2rem] p-6 sm:p-8 lg:p-10" method="POST">
		<div class="space-y-3">
			<p class="kicker">Welcome Back</p>
			<h2 class="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
				Use your email and password
			</h2>
			<p class="max-w-xl text-sm leading-6 text-muted">
				Keep sign-in compact and dependable so church staff can return to operational work
				without extra friction.
			</p>
		</div>

		{#if form?.message}
			<div class="rounded-[1.35rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
				{form.message}
			</div>
		{/if}

		<div class="space-y-4">
			<Input id="email" name="email" type="email" label="Email" autocomplete="email" placeholder="admin@example.com" required value={getLoginValue('email')} error={getLoginError('email')} />
			<Input id="password" name="password" type="password" label="Password" autocomplete="current-password" required value={getLoginValue('password')} error={getLoginError('password')} />
		</div>

		<input type="hidden" name="next" value={data.next} />

		<Button type="submit" block size="lg" class="bg-ink hover:bg-ink/92">Sign in</Button>

		<div class="rounded-[1.35rem] border border-line/80 bg-canvas/70 px-4 py-4 text-sm leading-6 text-muted">
			Session authentication and permission checks stay server-validated after sign-in.
			Access routes are still filtered by church role once the session is active.
		</div>
	</form>
</section>
