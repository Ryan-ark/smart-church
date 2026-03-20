<script lang="ts">
	import { onMount } from 'svelte';
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import FormField from '$ui/components/form-field.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type ScanFormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
		memberName?: string;
	};

	type BarcodeDetectorResult = { rawValue?: string };
	type BarcodeDetectorCtor = new (options: { formats: string[] }) => {
		detect: (source: HTMLVideoElement) => Promise<BarcodeDetectorResult[]>;
	};

	let videoElement = $state<HTMLVideoElement | null>(null);
	let barcodeStatus = $state('Preparing the camera…');
	let supportsBarcodeDetector = $state(false);
	let manualEntryOpen = $state(false);
	let qrValue = $state('');
	let hasDetectedCode = $state(false);

	let cameraStream: MediaStream | null = null;
	let detector: InstanceType<BarcodeDetectorCtor> | null = null;
	let scanFrameHandle: number | null = null;

	function getFormState() {
		return (form ?? {}) as ScanFormShape;
	}

	function cancelDetectionLoop() {
		if (scanFrameHandle !== null) {
			cancelAnimationFrame(scanFrameHandle);
			scanFrameHandle = null;
		}
	}

	function stopScanner() {
		cancelDetectionLoop();
		cameraStream?.getTracks().forEach((track) => track.stop());
		cameraStream = null;
	}

	async function runDetectionLoop() {
		if (!videoElement || !detector || hasDetectedCode) {
			return;
		}

		try {
			const barcodes = await detector.detect(videoElement);
			const detectedCode = barcodes[0]?.rawValue?.trim();

			if (detectedCode) {
				qrValue = detectedCode;
				hasDetectedCode = true;
				manualEntryOpen = false;
				barcodeStatus =
					'QR captured. Confirm the event and record the attendance.';
				return;
			}
		} catch {
			barcodeStatus =
				'Camera is active, but QR detection failed. Use the manual field if needed.';
		}

		scanFrameHandle = requestAnimationFrame(runDetectionLoop);
	}

	async function startScanner() {
		const BarcodeDetectorClass = (
			window as Window & { BarcodeDetector?: BarcodeDetectorCtor }
		).BarcodeDetector;

		if (!videoElement || !navigator.mediaDevices) {
			barcodeStatus = 'This browser does not expose a camera for QR scanning.';
			return;
		}

		if (!BarcodeDetectorClass) {
			barcodeStatus =
				'Camera preview is available, but barcode detection is not supported. Use manual entry instead.';
			return;
		}

		try {
			supportsBarcodeDetector = true;
			detector = new BarcodeDetectorClass({ formats: ['qr_code'] });
			cameraStream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: 'environment' }
			});
			videoElement.srcObject = cameraStream;
			await videoElement.play();
			barcodeStatus = 'Point the frame at a member QR code.';
			scanFrameHandle = requestAnimationFrame(runDetectionLoop);
		} catch {
			barcodeStatus =
				'Camera access was blocked or unavailable. Use manual QR entry instead.';
		}
	}

	function scanNext() {
		hasDetectedCode = false;
		qrValue = '';
		barcodeStatus = 'Point the frame at the next member QR code.';
		cancelDetectionLoop();
		scanFrameHandle = requestAnimationFrame(runDetectionLoop);
	}

	$effect(() => {
		const currentQrValue =
			typeof getFormState().form?.qrValue === 'string'
				? String(getFormState().form?.qrValue)
				: '';

		if (currentQrValue) {
			qrValue = currentQrValue;
			hasDetectedCode = true;
		}

		if (getFormState().success) {
			manualEntryOpen = false;
			hasDetectedCode = true;
		}
	});

	onMount(() => {
		void startScanner();

		return () => {
			stopScanner();
		};
	});
</script>

<section class="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
	<div
		class="scanner-stage overflow-hidden rounded-[2rem] p-5 text-white sm:p-6"
	>
		<div class="flex items-start justify-between gap-4">
			<div>
				<p
					class="text-xs font-semibold uppercase tracking-[0.24em] text-white/60"
				>
					QR Scanner
				</p>
				<h1
					class="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
				>
					Camera-first attendance capture
				</h1>
				<p class="mt-4 max-w-xl text-sm leading-7 text-white/72 sm:text-base">
					Keep the camera dominant. Event selection stays secondary and manual
					entry stays tucked away until it is actually needed.
				</p>
			</div>

			{#if data.events.length > 0}
				<div class="scanner-control-card hidden max-w-[15rem] xl:block">
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-white/55"
					>
						Event
					</p>
					<p class="mt-2 text-sm leading-6 text-white/82">
						{data.events.find((event) => event.id === data.selectedEventId)
							?.title || data.events[0]?.title}
					</p>
				</div>
			{/if}
		</div>

		{#if !data.canScan}
			<div class="mt-8">
				<EmptyState
					title="Scanner access is restricted"
					copy="Your current role does not have permission to record QR attendance."
				/>
			</div>
		{:else if data.events.length === 0}
			<div class="mt-8">
				<EmptyState
					title="No active events to scan into"
					copy="Create an event first so attendance can be recorded against it."
				/>
			</div>
		{:else}
			<div class="mt-8 space-y-6">
				<div class="scanner-control-card xl:hidden">
					<FormField
						label="Event"
						forId="eventId-mobile"
						error={getFormState().intent === 'record-attendance'
							? getFormState().errors?.eventId?.[0]
							: undefined}
					>
						{#snippet children()}
							<select
								id="eventId-mobile"
								name="eventId-preview"
								class="w-full rounded-[1.35rem] border border-white/10 bg-white/10 px-4 py-3.5 text-sm text-white focus:border-brand-soft focus:ring-brand-soft"
								disabled
							>
								{#each data.events as event}
									<option
										value={event.id}
										selected={(typeof getFormState().form?.eventId === 'string'
											? String(getFormState().form?.eventId)
											: data.selectedEventId || data.events[0]?.id) ===
											event.id}
									>
										{event.title}
									</option>
								{/each}
							</select>
						{/snippet}
					</FormField>
				</div>

				<div
					class="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black"
				>
					<video
						bind:this={videoElement}
						class="h-[26rem] w-full object-cover"
						muted
						playsinline
					></video>

					<div class="absolute inset-0 grid place-items-center px-6 py-10">
						<div class="scanner-frame"></div>
					</div>

					<div
						class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent px-5 pb-6 pt-16"
					>
						<p class="text-center text-sm text-white/80">{barcodeStatus}</p>
					</div>
				</div>

				<div class="flex flex-wrap gap-3">
					<Button
						type="button"
						variant="ghost"
						class="border-white/15 bg-white/10 text-white hover:bg-white/18"
						onclick={() => (manualEntryOpen = !manualEntryOpen)}
					>
						{manualEntryOpen ? 'Hide manual entry' : 'Paste QR manually'}
					</Button>
					{#if hasDetectedCode}
						<Button
							type="button"
							variant="ghost"
							class="border-white/15 bg-white/10 text-white hover:bg-white/18"
							onclick={scanNext}
						>
							Scan next
						</Button>
					{/if}
				</div>
			</div>
		{/if}
	</div>

	<section class="scanner-stage rounded-[2rem] p-5 text-white sm:p-6">
		<div class="flex items-start justify-between gap-4">
			<div>
				<p
					class="text-xs font-semibold uppercase tracking-[0.22em] text-white/58"
				>
					Attendance Entry
				</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight">
					Confirm the scan
				</h2>
			</div>

			{#if supportsBarcodeDetector}
				<span
					class="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/65"
				>
					Live camera
				</span>
			{/if}
		</div>

		<form class="mt-6 space-y-5" method="POST" action="?/recordAttendance">
			{#if getFormState().success}
				<div
					class="rounded-[1.7rem] border border-success/20 bg-success/10 p-5 text-white"
				>
					<p
						class="text-xs font-semibold uppercase tracking-[0.18em] text-white/65"
					>
						Attendance Recorded
					</p>
					<h3 class="mt-3 font-display text-3xl font-semibold">
						{getFormState().memberName || 'Member recorded'}
					</h3>
					<p class="mt-3 text-sm leading-6 text-white/78">
						{getFormState().message}
					</p>
					<div class="mt-5">
						<Button
							type="button"
							class="bg-white text-brand-strong hover:bg-white/92"
							onclick={scanNext}
						>
							Scan next
						</Button>
					</div>
				</div>
			{:else}
				{#if getFormState().message}
					<div
						class="rounded-[1.4rem] border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-white"
					>
						{getFormState().message}
					</div>
				{/if}

				<div class="scanner-control-card space-y-5">
					<FormField
						label="Event"
						forId="eventId"
						error={getFormState().intent === 'record-attendance'
							? getFormState().errors?.eventId?.[0]
							: undefined}
					>
						{#snippet children()}
							<select
								id="eventId"
								name="eventId"
								class="w-full rounded-[1.35rem] border border-white/10 bg-white/10 px-4 py-3.5 text-sm text-white focus:border-brand-soft focus:ring-brand-soft"
							>
								{#each data.events as event}
									<option
										value={event.id}
										selected={(typeof getFormState().form?.eventId === 'string'
											? String(getFormState().form?.eventId)
											: data.selectedEventId || data.events[0]?.id) ===
											event.id}
									>
										{event.title} - {new Date(event.eventDate).toLocaleString()}
									</option>
								{/each}
							</select>
						{/snippet}
					</FormField>

					{#if manualEntryOpen}
						<FormField
							label="QR value"
							forId="qrValue"
							error={getFormState().intent === 'record-attendance'
								? getFormState().errors?.qrValue?.[0]
								: undefined}
							hint="Paste the QR payload only if the camera cannot capture it."
						>
							{#snippet children()}
								<input
									id="qrValue"
									name="qrValue"
									class="w-full rounded-[1.35rem] border border-white/10 bg-white/10 px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-brand-soft focus:ring-brand-soft"
									bind:value={qrValue}
									placeholder="smart-church://member/..."
									required
								/>
							{/snippet}
						</FormField>
					{:else}
						<div
							class="rounded-[1.4rem] border border-white/10 bg-white/6 px-4 py-4"
						>
							<p
								class="text-xs font-semibold uppercase tracking-[0.16em] text-white/55"
							>
								Detected QR
							</p>
							<p class="mt-3 break-all text-sm leading-6 text-white/80">
								{qrValue || 'Waiting for camera capture…'}
							</p>
						</div>
						<input type="hidden" name="qrValue" value={qrValue} />
					{/if}
				</div>

				<Button
					type="submit"
					block
					class="bg-white text-brand-strong hover:bg-white/92"
				>
					Record attendance
				</Button>
			{/if}
		</form>
	</section>
</section>
