/**
 * Vanilla JS GSAP ScrollTrigger FadeContent (ported from React Bits FadeContent).
 */
(function (global) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const NOISE_EFFECTS = ['dissolve', 'mist', 'pixel'];
  const LEVELS = Array.from({ length: 33 }, (_, i) => 1 / (1 + Math.exp(-10.8 * (i / 32 - 0.5))));
  let maskCount = 0;

  const toSeconds = value => (typeof value === 'number' && value > 10 ? value / 1000 : value);
  const clamp01 = value => Math.min(Math.max(value, 0), 1);
  const smoothstep = (from, to, value) => {
    const t = clamp01((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  };

  const noiseFor = (kind, size) => {
    if (kind === 'mist') {
      return { frequency: Math.min(Math.max(4 / size, 0.004), 0.02), octaves: 3, edge: 0.35, blur: 10, block: 0 };
    }
    if (kind === 'pixel') {
      const block = 2 * Math.round(Math.min(Math.max(size / 32, 6), 24) / 2);
      return { frequency: 0.5 / block, octaves: 1, edge: 0.06, blur: 0, block };
    }
    return { frequency: 0.6, octaves: 1, edge: 0.15, blur: 0, block: 0 };
  };

  const createNoiseMask = (target, kind, floor, extraBlur) => {
    const box = target.getBoundingClientRect();
    const { frequency, octaves, edge, blur, block } = noiseFor(kind, Math.sqrt(Math.max(box.width * box.height, 1)));
    const node = (name, attrs, parent) => {
      const child = document.createElementNS(SVG_NS, name);
      Object.entries(attrs).forEach(([key, value]) => child.setAttribute(key, String(value)));
      parent.appendChild(child);
      return child;
    };
    const svg = node('svg', { width: 0, height: 0, 'aria-hidden': 'true' }, document.body);
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    const id = `fade-content-mask-${(maskCount += 1)}`;
    const filter = node(
      'filter',
      { id, x: '-10%', y: '-10%', width: '120%', height: '120%', 'color-interpolation-filters': 'sRGB' },
      svg
    );
    node(
      'feTurbulence',
      {
        type: 'fractalNoise',
        baseFrequency: frequency,
        numOctaves: octaves,
        seed: Math.floor(Math.random() * 1000),
        result: 'noise'
      },
      filter
    );
    let source = 'noise';
    if (block > 0) {
      const dot = block / 2 - 1;
      node(
        'feColorMatrix',
        { in: 'noise', type: 'matrix', values: '1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1', result: 'gray' },
        filter
      );
      node('feFlood', { x: dot, y: dot, width: 2, height: 2, 'flood-color': '#000', result: 'dot' }, filter);
      node('feComposite', { in: 'dot', in2: 'dot', width: block, height: block, result: 'cell' }, filter);
      node('feTile', { in: 'cell', result: 'grid' }, filter);
      node('feComposite', { in: 'gray', in2: 'grid', operator: 'in', result: 'samples' }, filter);
      node('feMorphology', { in: 'samples', operator: 'dilate', radius: dot, result: 'blocks' }, filter);
      source = 'blocks';
    }
    node(
      'feColorMatrix',
      { in: source, type: 'matrix', values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.43 0 0 0 -0.21' },
      filter
    );
    const curve = node('feFuncA', { type: 'table' }, node('feComponentTransfer', { result: 'mask' }, filter));
    node('feComposite', { in: 'SourceGraphic', in2: 'mask', operator: 'in' }, filter);

    const url = `url(#${id})`;
    const blurFrom = blur + extraBlur;
    const state = { progress: 0 };
    let drawn = -1;

    const render = () => {
      const progress = state.progress;
      if (progress === drawn) return;
      drawn = progress;
      if (progress >= 1) {
        target.style.filter = '';
        target.style.visibility = 'inherit';
        return;
      }
      const front = progress * (1 + 2 * edge) - edge;
      curve.setAttribute(
        'tableValues',
        LEVELS.map(level => (floor + (1 - floor) * (1 - smoothstep(front - edge, front + edge, level))).toFixed(3)).join(' ')
      );
      target.style.filter = blurFrom > 0 ? `${url} blur(${(blurFrom * (1 - progress)).toFixed(2)}px)` : url;
      target.style.visibility = progress <= 0 && floor <= 0 ? 'hidden' : 'inherit';
    };

    render();

    return {
      state,
      render,
      remove: () => {
        svg.remove();
        target.style.filter = '';
      }
    };
  };

  const getLooks = (effect, blur, initialOpacity) => {
    const soften = amount => `blur(${amount}px)`;
    if (effect === 'focus') {
      return [
        { from: { autoAlpha: initialOpacity }, to: { autoAlpha: 1 }, share: 0.6 },
        { from: { filter: soften(12 + blur), scale: 0.97 }, to: { filter: soften(0), scale: 1 }, share: 1 }
      ];
    }
    if (effect === 'develop') {
      return [
        { from: { autoAlpha: initialOpacity }, to: { autoAlpha: 1 }, share: 0.5 },
        {
          from: { filter: `grayscale(1) contrast(0.55) brightness(1.3) ${soften(blur)}` },
          to: { filter: `grayscale(0) contrast(1) brightness(1) ${soften(0)}` },
          share: 1
        }
      ];
    }
    if (blur > 0) {
      return [
        { from: { autoAlpha: initialOpacity, filter: soften(blur) }, to: { autoAlpha: 1, filter: soften(0) }, share: 1 }
      ];
    }
    return [{ from: { autoAlpha: initialOpacity }, to: { autoAlpha: 1 }, share: 1 }];
  };

  function mountFadeContent(el, opts = {}) {
    if (!el || !global.gsap || !global.ScrollTrigger) {
      if (el) el.style.visibility = 'visible';
      return null;
    }

    const gsap = global.gsap;
    const ScrollTrigger = global.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const effect = opts.effect || 'fade';
    const blur = opts.blur ?? false;
    const duration = opts.duration ?? 1;
    const ease = opts.ease || 'power2.out';
    const delay = opts.delay ?? 0;
    const threshold = opts.threshold ?? 0.1;
    const initialOpacity = opts.initialOpacity ?? 0;
    const stagger = opts.stagger ?? 0;
    const staggerFrom = opts.staggerFrom || 'start';
    const trigger = opts.trigger || 'scroll';
    const once = opts.once ?? true;
    const exit = opts.exit ?? false;
    const scrub = opts.scrub ?? false;
    const disappearAfter = opts.disappearAfter ?? 0;
    const disappearDuration = opts.disappearDuration ?? 0.5;
    const disappearEase = opts.disappearEase || 'power2.in';

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let masks = [];

    const targets = stagger > 0 && el.children.length ? Array.from(el.children) : [el];
    gsap.set(el, { visibility: 'visible' });

    if (reduce) {
      gsap.set(targets, { autoAlpha: 1, clearProps: 'filter,transform' });
      return null;
    }

    const seconds = Math.max(toSeconds(duration) || 0, 0.01);
    const blurAmount = blur === true ? 10 : Math.max(Number(blur) || 0, 0);
    const startOpacity = clamp01(Number(initialOpacity) || 0);
    const staggerVars = stagger > 0 ? { stagger: { each: toSeconds(stagger), from: staggerFrom } } : {};
    const noisy = NOISE_EFFECTS.includes(effect);
    const looks = noisy ? [] : getLooks(effect, blurAmount, startOpacity);
    const proxyState = { progress: 0 };

    const draw = () => masks.forEach(mask => {
      mask.state.progress = proxyState.progress;
      mask.render();
    });

    const ensureMasks = () => {
      if (!noisy || masks.length) return;
      masks = targets.map(target => createNoiseMask(target, effect, startOpacity, blurAmount));
      if (!masks.length) return;
      gsap.set(targets, { clearProps: 'opacity,visibility' });
      draw();
    };

    if (noisy) {
      if (trigger === 'mount') {
        ensureMasks();
      } else {
        gsap.set(targets, { visibility: startOpacity <= 0 ? 'hidden' : 'visible', opacity: startOpacity });
      }
    }

    const reveal = (timeline, position) => {
      if (noisy) {
        timeline.fromTo(
          proxyState,
          { progress: 0 },
          {
            progress: 1,
            duration: seconds,
            ease,
            ...staggerVars,
            onStart: ensureMasks,
            onUpdate: draw
          },
          position
        );
        return;
      }
      looks.forEach(look =>
        timeline.fromTo(
          targets,
          look.from,
          { ...look.to, duration: seconds * look.share, ease, ...staggerVars },
          position
        )
      );
    };

    const conceal = (timeline, vars) => {
      if (noisy) {
        timeline.to(proxyState, { progress: 0, ...vars, onStart: ensureMasks, onUpdate: draw }, 0);
        return;
      }
      looks.forEach(look => timeline.to(targets, { ...look.from, ...vars }, 0));
    };

    const settle = () => {
      if (noisy) {
        masks.forEach(mask => mask.remove());
        masks = [];
        return;
      }
      gsap.set(targets, { clearProps: 'filter,transform' });
    };

    const scrubbing = scrub && trigger !== 'mount';
    const replaying = !once || exit;
    const disappearing = disappearAfter > 0 && !replaying && !scrubbing;

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        if (scrubbing) return;
        if (disappearing) {
          const out = gsap.timeline({ delay: toSeconds(disappearAfter) });
          conceal(out, {
            duration: Math.max(toSeconds(disappearDuration) || 0, 0.01),
            ease: disappearEase,
            ...staggerVars
          });
          return;
        }
        if (!replaying || !noisy) settle();
      }
    });

    reveal(tl, scrubbing ? 0 : Math.max(toSeconds(delay) || 0, 0));

    if (trigger === 'mount') {
      tl.play();
      return tl;
    }

    const measure = () => {
      const scrolled = window.scrollY;
      const box = el.getBoundingClientRect();
      return {
        height: window.innerHeight,
        limit: document.documentElement.scrollHeight - window.innerHeight,
        top: box.top + scrolled
      };
    };

    ScrollTrigger.create({
      trigger: el,
      start: () => {
        const { height, limit, top } = measure();
        const start = top - height * (1 - threshold);
        return start > limit ? limit - 1 : start;
      },
      end: exit ? `bottom ${threshold * 100}%` : undefined,
      once: !replaying,
      onEnter: () => {
        ensureMasks();
        tl.play();
      },
      onLeave: exit ? () => tl.reverse() : undefined,
      onEnterBack: exit ? () => {
        ensureMasks();
        tl.play();
      } : undefined,
      onLeaveBack: once ? undefined : () => tl.reverse()
    });

    return tl;
  }

  function initFadeContents() {
    if (global.ScrollTrigger) {
      global.gsap?.registerPlugin(global.ScrollTrigger);
    }
    document.querySelectorAll('[data-fade]').forEach(el => {
      const ds = el.dataset;
      mountFadeContent(el, {
        effect: ds.effect || 'fade',
        blur: ds.blur === 'true' ? true : ds.blur ? Number(ds.blur) : false,
        duration: ds.duration ? Number(ds.duration) : 1,
        delay: ds.delay ? Number(ds.delay) : 0,
        ease: ds.ease || 'power2.out',
        threshold: ds.threshold ? Number(ds.threshold) : 0.1,
        stagger: ds.stagger ? Number(ds.stagger) : 0,
        staggerFrom: ds.staggerFrom || 'start',
        trigger: ds.trigger || 'scroll',
        once: ds.once !== 'false',
        exit: ds.exit === 'true'
      });
    });
  }

  global.mountFadeContent = mountFadeContent;
  global.initFadeContents = initFadeContents;
})(window);
