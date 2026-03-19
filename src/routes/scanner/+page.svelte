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
	};

	type BarcodeDetectorResult = { rawValue?: string };
	type BarcodeDetectorCtor = new (options: { formats: string[] }) => {
		detect: (source: HTMLVideoElement) => Promise<BarcodeDetectorResult[]>;
	};

	let videoElement = $state<HTMLVideoElement | null>(null);
	let barcodeStatus = $state('Camera scanning is not active.');
	let supportsBarcodeDetector = $state(false);

	function getFormState() {
		return (form ?? {}) as ScanFormShape;
	}

	async function startScanner() {
		const BarcodeDetectorClass = (
			window as Window & { BarcodeDetector?: BarcodeDetectorCtor }
		).BarcodeDetector;

		if (!videoElement || !BarcodeDetectorClass || !navigator.mediaDevices) {
			barcodeStatus =
				'Camera scanning is not supported in this browser. Use the QR value field below.';
			return;
		}

		supportsBarcodeDetector = true;
		const detector = new BarcodeDetectorClass({ formats: ['qr_code'] });
		const stream = await navigator.mediaDevices.getUserMedia({
			video: { facingMode: 'environment' }
		});
		videoElement.srcObject = stream;
		await videoElement.play();
		barcodeStatus = 'Camera active. Point it at a member QR code.';

		const scanFrame = async () => {
			if (!videoElement) {
				return;
			}

			try {
				const barcodes = await detector.detect(videoElement);
				const qrInput = document.getElementById(
					'qrValue'
				) as HTMLInputElement | null;

				if (barcodes[0]?.rawValue && qrInput) {
					qrInput.value = barcodes[0].rawValue;
					barcodeStatus = 'QR detected. Review the selected event and submit.';
					return;
				}
			} catch {
				barcodeStatus =
					'Camera is running, but QR detection failed. Use manual entry if needed.';
			}

			requestAnimationFrame(scanFrame);
		};

		requestAnimationFrame(scanFrame);
	}

	onMount(() => {
		void startScanner();
	});
</script>

<section class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
	<aside class="panel h-fit p-6 sm:p-8">
		<p class="kicker">QR Scanner</p>
		<h1 class="page-title mt-3">Record attendance by QR</h1>
		<p class="page-copy mt-4">
			Select the church event, then scan a member QR code. If the browser does
			not support camera detection, you can paste the QR payload manually.
		</p>

		{#if !data.canScan}
			<div class="mt-6">
				<EmptyState
					title="Scanner access is restricted"
					copy="Your current role does not have permission to record QR attendance."
				/>
			</div>
		{:else if data.events.length === 0}
			<div class="mt-6">
				<EmptyState
					title="No active events to scan into"
					copy="Create an event first so attendance can be recorded against it."
				/>
			</div>
		{:else}
			<div
				class="mt-6 overflow-hidden rounded-[1.75rem] border border-line bg-black"
			>
				<video
					bind:this={videoElement}
					class="aspect-video w-full object-cover"
					muted
					playsinline
				></video>
			</div>
			<p class="mt-4 text-sm text-muted">{barcodeStatus}</p>
			{#if supportsBarcodeDetector}
				<p class="mt-2 text-xs text-muted">
					Camera scanning uses the browser Barcode Detector API.
				</p>
			{/if}
		{/if}
	</aside>

	<section class="panel p-6 sm:p-8">
		<div>
			<p class="kicker">Attendance Entry</p>
			<h2 class="mt-3 font-display text-3xl font-semibold text-ink">
				Submit a scan result
			</h2>
		</div>

		<form class="mt-6 space-y-5" method="POST" action="?/recordAttendance">
			{#if form?.message}
				<div
					class={`rounded-3xl px-4 py-3 text-sm ${
						getFormState().success
							? 'border border-success/30 bg-success/5 text-success'
							: 'border border-danger/30 bg-danger/5 text-danger'
					}`}
				>
					{getFormState().message}
				</div>
			{/if}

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
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
					>
						{#each data.events as event}
							<option
								value={event.id}
								selected={(typeof getFormState().form?.eventId === 'string'
									? String(getFormState().form?.eventId)
									: data.selectedEventId) === event.id}
							>
								{event.title} - {new Date(event.eventDate).toLocaleString()}
							</option>
						{/each}
					</select>
				{/snippet}
			</FormField>

			<FormField
				label="QR value"
				forId="qrValue"
				error={getFormState().intent === 'record-attendance'
					? getFormState().errors?.qrValue?.[0]
					: undefined}
				hint="Paste the QR payload here if camera scanning is unavailable."
			>
				{#snippet children()}
					<input
						id="qrValue"
						name="qrValue"
						class="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-sm focus:border-brand focus:ring-brand"
						value={typeof getFormState().form?.qrValue === 'string'
							? String(getFormState().form?.qrValue)
							: ''}
						placeholder="smart-church://member/..."
						required
					/>
				{/snippet}
			</FormField>

			<Button type="submit" block>Record attendance</Button>
		</form>
	</section>
</section>
