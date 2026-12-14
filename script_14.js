(function () {
	const root = document.getElementById('drop_page_banner_slider');
	const cards = root.querySelectorAll('[data-slide-key]');
	if (cards.length < 2) return;
	const dots = root.querySelectorAll('.page-banner-slider__dot');
	const pause = root.querySelector('.drop-promo__pause');
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	let index = 0, timer, visible = true, paused = motion.matches, focusWithin = false, hovering = false;
	function schedule() {
		clearTimeout(timer);
		if (pause && !paused && visible && !document.hidden && !hovering && !focusWithin) {
			timer = setTimeout(() => select(index + 1), Number(root.dataset.autoplayMs));
		}
	}
	function select(next) {
		index = (next + cards.length) % cards.length;
		cards.forEach((card, i) => {
			const active = i === index;
			card.classList.toggle('is-active', active);
			card.toggleAttribute('inert', !active);
			card.setAttribute('aria-hidden', String(!active));
			dots[i].setAttribute('aria-current', String(active));
		});
		schedule();
	}
	function updatePause() {
		if (pause) {
			pause.setAttribute('aria-label', paused ? 'Play rotation' : 'Pause rotation');
			pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
		}
		schedule();
	}
	dots.forEach((dot, i) => dot.addEventListener('click', () => select(i)));
	if (pause) pause.addEventListener('click', () => { paused = !paused; updatePause(); });
	root.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; schedule(); });
	root.addEventListener('pointerleave', () => { hovering = false; schedule(); });
	root.addEventListener('focusin', () => { focusWithin = true; schedule(); });
	root.addEventListener('focusout', e => { focusWithin = root.contains(e.relatedTarget); schedule(); });
	document.addEventListener('visibilitychange', schedule);
	motion.addEventListener('change', () => { paused = motion.matches; updatePause(); });
	if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
		visible = entries[0].isIntersecting;
		schedule();
	}).observe(root);
	let start;
	root.addEventListener('touchstart', e => {
		start = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null;
	}, {passive:true});
	root.addEventListener('touchend', e => {
		if (!start) return;
		const dx = e.changedTouches[0].clientX - start.clientX;
		const dy = e.changedTouches[0].clientY - start.clientY;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) select(index + (dx < 0 ? 1 : -1));
		start = null;
	}, {passive:true});
	root.addEventListener('touchcancel', () => { start = null; });
	updatePause();
})();
