<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import LoginForm from '$lib/components/login-form.svelte';
	import { appConfig } from '$config/app';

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

<div class="grid min-h-svh bg-background lg:grid-cols-2">
	<div class="relative hidden border-r bg-muted/20 lg:block">
		<div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,hsl(var(--background)),transparent_38%),radial-gradient(circle_at_bottom_right,hsl(var(--secondary)),transparent_30%)]"></div>
		<div class="relative flex h-full flex-col justify-between p-10 xl:p-14">
			<div class="flex items-center gap-3">
				<div class="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl text-sm font-semibold">
					SC
				</div>
				<div>
					<p class="text-sm font-semibold">{appConfig.name}</p>
					<p class="text-muted-foreground text-xs uppercase tracking-[0.18em]">
						Church Workspace
					</p>
				</div>
			</div>

			<div class="max-w-xl space-y-6">
				<div class="space-y-3">
					<p class="text-muted-foreground text-xs font-medium uppercase tracking-[0.22em]">
						Exact block direction
					</p>
					<h1 class="text-4xl font-semibold tracking-tight xl:text-5xl">
						Dark-mode access for attendance, members, scanning, and livestream oversight.
					</h1>
					<p class="text-muted-foreground max-w-lg text-sm leading-7">
						This shell keeps church operations in a neutral shadcn-style surface with role-aware
						access after sign-in.
					</p>
				</div>

				<div class="grid gap-4 md:grid-cols-3">
					<div class="rounded-xl border bg-background/80 p-4">
						<p class="text-sm font-medium">Attendance</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">
							Manage events, logs, and live check-in.
						</p>
					</div>
					<div class="rounded-xl border bg-background/80 p-4">
						<p class="text-sm font-medium">Members</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">
							Search the directory and open QR cards.
						</p>
					</div>
					<div class="rounded-xl border bg-background/80 p-4">
						<p class="text-sm font-medium">Administration</p>
						<p class="text-muted-foreground mt-2 text-sm leading-6">
							Keep permissions scoped by role and session.
						</p>
					</div>
				</div>
			</div>

			<p class="text-muted-foreground text-sm">Smart Church operations console</p>
		</div>
	</div>

	<div class="flex items-center justify-center p-6 md:p-10">
		<div class="w-full max-w-sm">
			<LoginForm
				emailValue={getLoginValue('email')}
				passwordValue={getLoginValue('password')}
				emailError={getLoginError('email')}
				passwordError={getLoginError('password')}
				message={form?.message}
				next={data.next}
			/>
		</div>
	</div>
</div>
