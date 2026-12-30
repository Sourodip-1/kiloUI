"use client"

// NoiseReveal — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import * as THREE from "three";
import { useCallback, useState, type RefCallback, useInsertionEffect, useRef, useEffect, useLayoutEffect, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"

/**
 * The node, and the callback ref that publishes it. THE way a component hands an
 * element to an internals hook (convention C-1).
 *
 * Returns state, not a ref, so a hook keyed on `[node]` re-runs the moment the node
 * appears — which is the only correct behaviour for a node whose existence is
 * conditional (a presence-mounted panel, an `{#if}`-equivalent branch). The setter
 * identity is stable for the life of the component.
 */
export function useElementRef<T extends Element = HTMLElement>(): [T | null, RefCallback<T>] {
	const [node, setNode] = useState<T | null>(null);

	// Block body, never a concise arrow: React 19 reads a returned value as a
	// cleanup function (convention C-3). The `[]` deps keep the identity stable
	// for the life of the component, so React never detaches and reattaches.
	const ref = useCallback<RefCallback<T>>((next) => {
		setNode(next);
	}, []);

	return [node, ref];
}

/**
 * A read-only ref mirroring `value`, written in `useInsertionEffect` for the same
 * reason as `useEventCallback`. The React counterpart of a Svelte getter for a
 * NON-callback value: a long-lived closure (a document listener, an observer
 * callback, a stack entry) reads `ref.current` and sees the latest render's value
 * without being rebuilt.
 */
export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value);

	useInsertionEffect(() => {
		ref.current = value;
	}, [value]);

	return ref;
}

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server. Everything whose
 * absence is visible in the first painted frame — position, focus, scroll lock, a
 * transition leg — runs through this.
 *
 * The branch is taken once at module scope, never in a render path, so it costs
 * nothing per render and cannot desynchronise a hydration.
 */
export const useIsomorphicLayoutEffect: typeof useLayoutEffect =
	typeof document !== "undefined" ? useLayoutEffect : useEffect;

const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * `false` on the server AND during the hydration render, `true` from the first
 * post-hydration render on. useSyncExternalStore, not useState+useEffect: no extra
 * commit, and tear-free under concurrent rendering.
 */
export function useIsHydrated(): boolean {
	return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}

/**
 * A permanently identity-stable wrapper that always calls the most recent `fn`.
 * `undefined` yields a stable no-op returning `undefined`.
 *
 * The ref is written inside `useInsertionEffect`, NOT during render. Insertion effects
 * run before every layout effect, so a listener always sees the current callback, and
 * a concurrent render that React throws away can never publish a stale one. This is
 * the React counterpart of the getter-object call sites the Svelte sources use.
 *
 * Every `on*` option on every internals hook goes through this. It is also why
 * anchor-position's `newOpts.onPlacement !== options.onPlacement` reset branch is
 * unreachable from the hook path: the identity never changes.
 */
export function useEventCallback<A extends unknown[], R>(
	fn: ((...args: A) => R) | undefined
): (...args: A) => R | undefined {
	// Seeded with the first render's `fn` so a call made before the first
	// insertion effect — a mount-time layout effect — already reaches it.
	const ref = useRef<((...args: A) => R) | undefined>(fn);

	useInsertionEffect(() => {
		ref.current = fn;
	}, [fn]);

	return useCallback((...args: A) => ref.current?.(...args), []);
}

export interface InViewOptions {
	/** Disconnect after the first time the node becomes visible. Default true. */
	once?: boolean;
	/** IntersectionObserver threshold(s). Default 0.1. */
	threshold?: number | number[];
	/** IntersectionObserver rootMargin. Default "0px". */
	rootMargin?: string;
	/** IntersectionObserver root. Default null (the viewport). */
	root?: Element | Document | null;
	/** Called with the current intersecting state on every observer callback. */
	onChange: (inView: boolean, entry?: IntersectionObserverEntry) => void;
}

/** What `observeInView` hands back. `update()` swaps the live options in
 * place; `destroy()` disconnects for good. */
export interface InViewHandle {
	update(options: InViewOptions): void;
	destroy(): void;
}

const DEFAULT_THRESHOLD = 0.1;
const DEFAULT_ROOT_MARGIN = "0px";

function observerInit(options: InViewOptions): IntersectionObserverInit {
	return {
		threshold: options.threshold ?? DEFAULT_THRESHOLD,
		rootMargin: options.rootMargin ?? DEFAULT_ROOT_MARGIN,
		root: options.root ?? null,
	};
}

/** Whether two option sets would produce the SAME IntersectionObserver
 * constructor arguments — the only thing that actually requires tearing
 * down and rebuilding the observer (see `update()` below). */
function sameObserverInit(a: InViewOptions, b: InViewOptions): boolean {
	const ia = observerInit(a);
	const ib = observerInit(b);
	return (
		JSON.stringify(ia.threshold) === JSON.stringify(ib.threshold) &&
		ia.rootMargin === ib.rootMargin &&
		ia.root === ib.root
	);
}

function noop(): void {}

export function observeInView(node: Element, opts: InViewOptions): InViewHandle {
	if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
		opts.onChange(true);
		return { update: noop, destroy: noop };
	}

	let current = opts;
	let observer: IntersectionObserver | undefined;
	let firedOnce = false;

	function build(o: InViewOptions) {
		observer?.disconnect();
		observer = undefined;
		if (firedOnce) return;
		observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				current.onChange(entry.isIntersecting, entry);
				if (entry.isIntersecting && (current.once ?? true)) {
					firedOnce = true;
					observer?.disconnect();
					observer = undefined;
				}
			}
		}, observerInit(o));
		observer.observe(node);
	}

	build(current);

	return {
		update(newOpts: InViewOptions) {
			const needsRebuild = !sameObserverInit(current, newOpts);
			current = newOpts;
			if (needsRebuild) build(newOpts);
		},
		destroy() {
			observer?.disconnect();
		},
	};
}

export interface UseInViewOptions extends Omit<InViewOptions, "onChange"> {
	/** Optional here (it is required on the core): the hook already returns the
	 * state, so a consumer only supplies this when it needs the entry itself. */
	onChange?: InViewOptions["onChange"];
	/** `false` observes nothing at all. Default true. */
	enabled?: boolean;
}

export function useInView(node: Element | null, options: UseInViewOptions = {}): boolean {
	const { once, threshold, rootMargin, root, enabled = true, onChange } = options;

	const [inView, setInView] = useState(false);
	const onceRef = useLiveRef(once);
	const handleChange = useEventCallback(onChange);
	const firedOnce = useRef(false);

	const thresholdKey = JSON.stringify(threshold ?? DEFAULT_THRESHOLD);

	useIsomorphicLayoutEffect(() => {
		if (!node || !enabled) return;
		if (firedOnce.current) return;

		const handle = observeInView(node, {
			get once() {
				return onceRef.current;
			},
			threshold,
			rootMargin,
			root,
			onChange: (...args) => {
				const [visible] = args;
				setInView(visible);
				if (visible && (onceRef.current ?? true)) firedOnce.current = true;
				handleChange(...args);
			},
		});

		return () => {
			handle.destroy();
		};
	}, [node, enabled, thresholdKey, rootMargin, root]);

	return inView;
}

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function canMatchMedia(): boolean {
	return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

let cachedImpl: typeof window.matchMedia | undefined;
let cache = new Map<string, MediaQueryList>();

function mediaQueryList(query: string): MediaQueryList {
	if (cachedImpl !== window.matchMedia) {
		cachedImpl = window.matchMedia;
		cache = new Map();
	}

	const existing = cache.get(query);
	if (existing) return existing;

	const mql = window.matchMedia(query);
	cache.set(query, mql);
	return mql;
}

function invalidate(query: string): void {
	cache.delete(query);
}

/**
 * `true` while `query` matches. `fallback` is the answer on the server, during
 * hydration, and on a host without `matchMedia` at all.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
	const subscribe = useCallback(
		(onStoreChange: () => void) => {
			if (!canMatchMedia()) return () => {};

			const mql = mediaQueryList(query);
			const handleChange = () => {
				invalidate(query);
				onStoreChange();
			};

			mql.addEventListener("change", handleChange);
			return () => {
				mql.removeEventListener("change", handleChange);
			};
		},
		[query]
	);

	const getSnapshot = useCallback(() => {
		if (!canMatchMedia()) return fallback;
		return mediaQueryList(query).matches;
	}, [query, fallback]);

	const getServerSnapshot = useCallback(() => fallback, [fallback]);

	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** `useMediaQuery(REDUCED_MOTION_QUERY, false)` — reduced motion is never
 * assumed before the browser has actually been asked. */
export function useReducedMotion(): boolean {
	return useMediaQuery(REDUCED_MOTION_QUERY, false);
}

/**
 * NoiseReveal - A WebGL image reveal driven by a Perlin-noise dissolve mask.
 *
 * The mask lives entirely in the fragment shader: domain-warped noise plus a
 * radial gradient that contracts as `uProgress` runs 0 -> 1, clamped and
 * inverted into an alpha value. The vertex shader adds a wave displacement that
 * fades out over the same progress. Reveals once on viewport entry, or under
 * full manual control via `revealed`.
 *
 * The render loop pauses while the canvas is scrolled out of view or its tab is
 * in the background, and resumes from the noise phase it paused at.
 */
export interface NoiseRevealProps {
	/** Image URL */
	src: string;
	/** Accessible label for the image */
	alt?: string;
	/** Reveal trigger: "view" = on viewport entry, "manual" = via `revealed` */
	trigger?: "view" | "manual";
	/** Manual reveal state (used with trigger="manual"; also allows re-hiding) */
	revealed?: boolean;
	/** Reveal animation duration in seconds */
	duration?: number;
	/** Delay before reveal in seconds (trigger="view") */
	delay?: number;
	/** Additional CSS classes */
	className?: string;
}

/** Interpolate between two values */
function lerp(start: number, end: number, t: number): number {
	return start + (end - start) * t;
}

/** Clamp a value between min and max */
function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

/** Cubic ease in-out */
function easeInOutCubic(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Calculate animation progress based on elapsed time */
function getProgress(elapsed: number, duration: number): number {
	return clamp(elapsed / duration, 0, 1);
}

const vertexShader = `
		uniform float uProgress;
		varying vec2 vUv;

		void main() {
			vec3 newPosition = position;

			float distanceToCenter = distance(vec2(0.5), uv);
			float wave = (1.0 - uProgress) * sin(distanceToCenter * 20.0 - uProgress * 5.0);
			newPosition.z += wave;

			gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
			vUv = uv;
		}
	`;

// cnoise: classic 3D Perlin noise by Stefan Gustavson (MIT, github.com/stegu/webgl-noise)
const fragmentShader = `
		uniform sampler2D uTexture;
		uniform float uTime;
		uniform float uProgress;
		uniform vec2 uRes;
		uniform vec2 uImageRes;
		varying vec2 vUv;

		vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
		vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
		vec3 fade(vec3 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

		float cnoise(vec3 P) {
			vec3 Pi0 = floor(P);
			vec3 Pi1 = Pi0 + vec3(1.0);
			Pi0 = mod(Pi0, 289.0);
			Pi1 = mod(Pi1, 289.0);
			vec3 Pf0 = fract(P);
			vec3 Pf1 = Pf0 - vec3(1.0);
			vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
			vec4 iy = vec4(Pi0.yy, Pi1.yy);
			vec4 iz0 = Pi0.zzzz;
			vec4 iz1 = Pi1.zzzz;

			vec4 ixy = permute(permute(ix) + iy);
			vec4 ixy0 = permute(ixy + iz0);
			vec4 ixy1 = permute(ixy + iz1);

			vec4 gx0 = ixy0 / 7.0;
			vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
			gx0 = fract(gx0);
			vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
			vec4 sz0 = step(gz0, vec4(0.0));
			gx0 -= sz0 * (step(0.0, gx0) - 0.5);
			gy0 -= sz0 * (step(0.0, gy0) - 0.5);

			vec4 gx1 = ixy1 / 7.0;
			vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
			gx1 = fract(gx1);
			vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
			vec4 sz1 = step(gz1, vec4(0.0));
			gx1 -= sz1 * (step(0.0, gx1) - 0.5);
			gy1 -= sz1 * (step(0.0, gy1) - 0.5);

			vec3 g000 = vec3(gx0.x, gy0.x, gz0.x);
			vec3 g100 = vec3(gx0.y, gy0.y, gz0.y);
			vec3 g010 = vec3(gx0.z, gy0.z, gz0.z);
			vec3 g110 = vec3(gx0.w, gy0.w, gz0.w);
			vec3 g001 = vec3(gx1.x, gy1.x, gz1.x);
			vec3 g101 = vec3(gx1.y, gy1.y, gz1.y);
			vec3 g011 = vec3(gx1.z, gy1.z, gz1.z);
			vec3 g111 = vec3(gx1.w, gy1.w, gz1.w);

			vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
			g000 *= norm0.x;
			g010 *= norm0.y;
			g100 *= norm0.z;
			g110 *= norm0.w;
			vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
			g001 *= norm1.x;
			g011 *= norm1.y;
			g101 *= norm1.z;
			g111 *= norm1.w;

			float n000 = dot(g000, Pf0);
			float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
			float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
			float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
			float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
			float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
			float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
			float n111 = dot(g111, Pf1);

			vec3 fade_xyz = fade(Pf0);
			vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
			vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
			float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
			return 2.2 * n_xyz;
		}

		vec2 CoverUV(vec2 u, vec2 s, vec2 i) {
			float rs = s.x / s.y;
			float ri = i.x / i.y;
			vec2 st = rs < ri ? vec2(i.x * s.y / i.y, s.y) : vec2(s.x, i.y * s.x / i.x);
			vec2 o = (rs < ri ? vec2((st.x - s.x) / 2.0, 0.0) : vec2(0.0, (st.y - s.y) / 2.0)) / st;
			return u * s / st + o;
		}

		void main() {
			vec2 newUv = CoverUV(vUv, uRes, uImageRes);

			vec2 displacedUv = vUv + cnoise(vec3(vUv * 5.0, uTime * 0.1));
			float strength = cnoise(vec3(displacedUv * 5.0, uTime * 0.2));

			float radialGradient = distance(vUv, vec2(0.5)) * 12.5 - 7.0 * uProgress;
			strength += radialGradient;

			strength = clamp(strength, 0.0, 1.0);
			strength = 1.0 - strength;

			vec3 textureColor = texture2D(uTexture, newUv).rgb;

			float opacityProgress = smoothstep(0.0, 0.7, uProgress);

			gl_FragColor = vec4(textureColor, strength * opacityProgress);
		}
	`;

export function NoiseReveal({
	src,
	alt,
	trigger = "view",
	revealed = false,
	duration = 1.5,
	delay = 0,
	className = "",
}: NoiseRevealProps) {
	const [container, containerRef] = useElementRef<HTMLDivElement>();

	const targetRef = useRef<((value: number) => void) | null>(null);
	const revealedRef = useLiveRef(revealed);
	const delayRef = useLiveRef(delay);

	const reducedMotion = useReducedMotion();
	const reducedRef = useLiveRef(reducedMotion);
	const syncReducedRef = useRef(() => {});

	useEffect(() => {
		if (!container) return;

		const _src = src;
		const _duration = duration;

		const rect = container.getBoundingClientRect();
		const width = container.offsetWidth || rect.width || 1;
		const height = container.offsetHeight || rect.height || 1;
		if (height === 0) return;

		const scene = new THREE.Scene();
		scene.background = null;

		const cameraDistance = 5;
		const fov = 50;
		const camera = new THREE.PerspectiveCamera(fov, width / height, 0.01, 1000);
		camera.position.set(0, 0, cameraDistance);

		const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
		renderer.setClearColor(0x000000, 0);
		renderer.setPixelRatio(window.devicePixelRatio);
		renderer.setSize(width, height, false);
		renderer.domElement.style.width = "100%";
		renderer.domElement.style.height = "100%";
		container.appendChild(renderer.domElement);

		const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);

		const material = new THREE.ShaderMaterial({
			uniforms: {
				uTexture: { value: null },
				uTime: { value: 0 },
				uProgress: { value: trigger === "manual" && revealedRef.current ? 1 : 0 },
				uRes: { value: new THREE.Vector2(1, 1) },
				uImageRes: { value: new THREE.Vector2(1, 1) },
			},
			vertexShader,
			fragmentShader,
			transparent: true,
		});

		const plane = new THREE.Mesh(geometry, material);
		scene.add(plane);

		const fitPlane = (w: number, h: number) => {
			const visibleH = 2 * Math.tan((fov * Math.PI) / 360) * cameraDistance;
			const visibleW = visibleH * (w / h);
			plane.scale.set(visibleW, visibleH, 1);
			(material.uniforms.uRes!.value as THREE.Vector2).set(visibleW, visibleH);
		};
		fitPlane(width, height);

		let wake = () => {};

		let texture: THREE.Texture | null = null;
		new THREE.TextureLoader().load(_src, (loaded) => {
			loaded.colorSpace = THREE.SRGBColorSpace;
			texture = loaded;
			material.uniforms.uTexture!.value = loaded;
			const image = loaded.image as HTMLImageElement;
			(material.uniforms.uImageRes!.value as THREE.Vector2).set(
				image.naturalWidth || 1,
				image.naturalHeight || 1
			);
			wake();
		});

		let progress = material.uniforms.uProgress!.value as number;
		const tween = { from: progress, to: progress, start: 0, active: false };

		const target = (value: number) => {
			if (value === tween.to) return;
			tween.to = value;
			if (reducedRef.current) {
				progress = value;
				tween.active = false;
			} else {
				tween.from = progress;
				tween.start = performance.now();
				tween.active = true;
			}
			wake();
		};
		targetRef.current = target;

		const handleResize = () => {
			const r = container.getBoundingClientRect();
			const nextW = container.offsetWidth || r.width;
			const nextH = container.offsetHeight || r.height;
			if (nextH === 0) return;
			camera.aspect = nextW / nextH;
			camera.updateProjectionMatrix();
			renderer.setSize(nextW, nextH, false);
			fitPlane(nextW, nextH);
			wake();
		};

		window.addEventListener("resize", handleResize);

		const clock = new THREE.Clock();
		let pausedTime = 0;
		let stoppedAt: number | null = null;

		let animationId = 0;
		const animate = () => {
			if (tween.active) {
				const t = getProgress(performance.now() - tween.start, _duration * 1000);
				progress = lerp(tween.from, tween.to, easeInOutCubic(t));
				if (t >= 1) tween.active = false;
			}
			material.uniforms.uProgress!.value = progress;
			if (!reducedRef.current) {
				material.uniforms.uTime!.value = clock.getElapsedTime() - pausedTime;
			}
			renderer.render(scene, camera);
			animationId = reducedRef.current && !tween.active ? 0 : requestAnimationFrame(animate);
		};

		const start = () => {
			if (animationId !== 0) return;
			if (stoppedAt !== null) {
				pausedTime += clock.getElapsedTime() - stoppedAt;
				stoppedAt = null;
			}
			animate();
		};

		const stop = () => {
			if (animationId === 0) return;
			cancelAnimationFrame(animationId);
			animationId = 0;
			stoppedAt = clock.getElapsedTime();
		};

		start();

		syncReducedRef.current = () => {
			if (reducedRef.current && tween.active) {
				progress = tween.to;
				tween.active = false;
			}
			wake();
		};

		let onScreen = true;
		const handleVisibility = () => {
			if (document.hidden) stop();
			else if (onScreen) start();
		};
		document.addEventListener("visibilitychange", handleVisibility);
		wake = () => {
			if (onScreen && !document.hidden) start();
		};

		const inViewHandle = observeInView(container, {
			once: false,
			threshold: 0,
			onChange: (intersecting) => {
				onScreen = intersecting;
				if (intersecting && !document.hidden) start();
				else stop();
			},
		});

		let revealTimeoutId = 0;
		let revealObserver: IntersectionObserver | undefined;
		if (trigger === "view" && typeof IntersectionObserver !== "undefined") {
			revealObserver = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							revealObserver?.disconnect();
							revealTimeoutId = window.setTimeout(() => target(1), delayRef.current * 1000);
						}
					}
				},
				{ threshold: 0.1 }
			);
			revealObserver.observe(container);
		}

		return () => {
			syncReducedRef.current = () => {};
			wake = () => {};
			targetRef.current = null;
			clearTimeout(revealTimeoutId);
			revealObserver?.disconnect();
			window.removeEventListener("resize", handleResize);
			document.removeEventListener("visibilitychange", handleVisibility);
			inViewHandle.destroy();
			stop();
			if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
			renderer.dispose();
			geometry.dispose();
			material.dispose();
			texture?.dispose();
		};
	}, [container, src, duration, trigger, revealedRef, reducedRef, delayRef]);

	// Reduced motion flip: snap/repaint (reduced) or resume the loop (cleared).
	useEffect(() => {
		syncReducedRef.current();
	}, [reducedMotion]);

	// Manual trigger: follow the `revealed` prop both ways
	useEffect(() => {
		if (trigger !== "manual") return;
		targetRef.current?.(revealed ? 1 : 0);
	}, [trigger, revealed]);

	return (
		<div
			ref={containerRef}
			className={cn("relative h-[400px] w-full", className)}
			role={alt ? "img" : undefined}
			aria-label={alt}
		/>
	);
}

export default NoiseReveal
