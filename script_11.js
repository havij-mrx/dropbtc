(function() {
	if (window.dropCut2026Init) return;
	window.dropCut2026Init = true;
	var cfg = {"segments":[0,1,5,10,15,20,30,40,50]};
	var processUrl = "https:\/\/dropbtc.io\/process.php";
	var boostBtn = document.getElementById('drop-cut-boost');
	var spinBanner = document.getElementById('drop-cut-spin-banner');
	var overlay = document.getElementById('drop-cut-overlay');
	var boostOverlay = document.getElementById('drop-cut-boost-overlay');
	var boostMes = document.getElementById('drop-cut-boost-mes');
	var boostClose = document.getElementById('drop-cut-boost-close');
	var boostPlay = document.getElementById('drop-cut-boost-play');
	var canvas = document.getElementById('drop-cut-wheel');
	var spinBtn = document.getElementById('drop-cut-spin-btn');
	var closeBtn = document.getElementById('drop-cut-close');
	var okBtn = document.getElementById('drop-cut-ok');
	var resultBox = document.getElementById('drop-cut-result');
	var resultPct = document.getElementById('drop-cut-result-pct');
	var resultAmt = document.getElementById('drop-cut-result-amt');
	var spinning = false;
	var claimingBoost = false;
	var currentDeg = 0;
	var colors = ['#c41e3a', '#111111', '#8e0e24', '#1c1c1c', '#e53935', '#0d0d0d', '#b71c1c', '#141414', '#c62828'];

	function toast(text, icon) {
		if (typeof $.toast === 'function') {
			$.toast({ heading: icon === 'error' ? 'Error' : 'Gift', text: text, showHideTransition: 'slide', position: 'top-right', icon: icon || 'info' });
		}
	}
	function sliceTextColor(hex) {
		var h = hex.replace('#', '');
		var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
		return ((r * 299 + g * 587 + b * 114) / 1000) > 160 ? '#1a0a0c' : '#fff5f5';
	}
	function drawWheel(segments) {
		if (!canvas || !canvas.getContext) return;
		var ctx = canvas.getContext('2d');
		var size = canvas.width, cx = size / 2, cy = size / 2, r = size / 2 - 2;
		var n = segments.length, slice = (Math.PI * 2) / n;
		ctx.clearRect(0, 0, size, size);
		ctx.save();
		ctx.translate(cx, cy);
		ctx.rotate(-Math.PI / 2);
		for (var i = 0; i < n; i++) {
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.arc(0, 0, r, i * slice, (i + 1) * slice);
			ctx.closePath();
			ctx.fillStyle = colors[i % colors.length];
			ctx.fill();
			ctx.strokeStyle = 'rgba(255,255,255,.18)';
			ctx.lineWidth = 2;
			ctx.stroke();
			ctx.save();
			ctx.rotate(i * slice + slice / 2);
			ctx.fillStyle = sliceTextColor(colors[i % colors.length]);
			ctx.font = 'bold 22px "Be Vietnam Pro", Arial, sans-serif';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(String(segments[i]) + '%', r * 0.62, 0);
			ctx.restore();
		}
		ctx.restore();
		cfg.segments = segments.slice();
	}
	function showModal() {
		if (!overlay) return;
		overlay.classList.add('drop-cut-visible');
		overlay.setAttribute('aria-hidden', 'false');
		document.body.style.overflow = 'hidden';
	}
	function hideModal() {
		if (spinning || !overlay) return;
		overlay.classList.remove('drop-cut-visible');
		overlay.setAttribute('aria-hidden', 'true');
		document.body.style.overflow = '';
	}
	function paintBars(res) {
		var pct = parseInt(res.progress_floor, 10) || 0;
		pct = Math.max(0, Math.min(100, pct));
		var tip = parseInt(res.tip_left, 10);
		if (isNaN(tip)) tip = Math.max(4, Math.min(96, pct));
		var fills = document.querySelectorAll('.drop-wp-fill');
		for (var i = 0; i < fills.length; i++) fills[i].style.width = pct + '%';
		var labels = document.querySelectorAll('.drop-wp-pct');
		for (var j = 0; j < labels.length; j++) labels[j].textContent = pct + '%';
		var tips = document.querySelectorAll('.drop-wp-tip');
		for (var k = 0; k < tips.length; k++) tips[k].style.left = tip + '%';
		if (res.wagered_display != null) {
			var totals = document.querySelectorAll('.drop-wp-wagered');
			for (var n = 0; n < totals.length; n++) totals[n].textContent = res.wagered_display;
		}
	}
	function spinToIndex(index, n, done) {
		var slice = 360 / n;
		var center = index * slice + slice / 2;
		var target = (360 * 6) + (360 - center);
		currentDeg = currentDeg - (currentDeg % 360) + target;
		canvas.style.transition = 'transform 4.6s cubic-bezier(0.12, 0.7, 0.08, 1)';
		canvas.style.transform = 'rotate(' + currentDeg + 'deg)';
		setTimeout(done, 4700);
	}
	function claimBoost() {
		if (claimingBoost || !boostBtn) return;
		claimingBoost = true;
		boostBtn.disabled = true;
		$.ajax({
			type: 'POST',
			url: processUrl,
			data: 'action=claim_cut2026_boost',
			dataType: 'json',
			success: function(res) {
				claimingBoost = false;
				if (!res || res.ret !== 1) {
					boostBtn.disabled = false;
					toast((res && res.mes) ? res.mes : 'Could not claim the gift.', 'error');
					return;
				}
				if (boostMes) boostMes.textContent = res.mes || '2× wager is active for 5 days.';
				if (boostOverlay) {
					boostOverlay.classList.add('drop-cut-visible');
					boostOverlay.setAttribute('aria-hidden', 'false');
				}
				if (boostBtn.parentNode) boostBtn.parentNode.removeChild(boostBtn);
			},
			error: function() {
				claimingBoost = false;
				boostBtn.disabled = false;
				toast('Could not claim the gift.', 'error');
			}
		});
	}
	function claimSpin() {
		if (spinning || !spinBtn) return;
		spinning = true;
		spinBtn.disabled = true;
		spinBtn.textContent = '...';
		if (resultBox) resultBox.classList.remove('drop-cut-show');
		if (okBtn) okBtn.classList.remove('drop-cut-show');
		$.ajax({
			type: 'POST',
			url: processUrl,
			data: 'action=claim_cut2026_spin',
			dataType: 'json',
			success: function(res) {
				if (!res || res.ret !== 1) {
					spinning = false;
					spinBtn.disabled = false;
					spinBtn.textContent = 'SPIN';
					toast((res && res.mes) ? res.mes : 'Spin failed.', 'error');
					return;
				}
				var segs = (res.segments && res.segments.length) ? res.segments : cfg.segments;
				drawWheel(segs);
				canvas.style.transition = 'none';
				canvas.style.transform = 'rotate(' + (currentDeg % 360) + 'deg)';
				void canvas.offsetWidth;
				var n = segs.length;
				var idx = parseInt(res.segment_index, 10);
				var landed = !isNaN(idx) && idx >= 0 && idx < n && parseInt(segs[idx], 10) === parseInt(res.percent, 10);
				function showPrize() {
					spinning = false;
					spinBtn.disabled = true;
					spinBtn.textContent = 'DONE';
					if (resultBox) resultBox.classList.add('drop-cut-show');
					if (okBtn) okBtn.classList.add('drop-cut-show');
					if (resultPct) resultPct.textContent = '+' + res.percent + '%';
					if (resultAmt) resultAmt.textContent = res.mes || '';
					paintBars(res);
					if (spinBanner && spinBanner.parentNode) spinBanner.parentNode.removeChild(spinBanner);
				}
				if (!landed) {
					showPrize();
					return;
				}
				spinToIndex(idx, n, showPrize);
			},
			error: function() {
				spinning = false;
				spinBtn.disabled = false;
				spinBtn.textContent = 'SPIN';
				toast('Spin failed.', 'error');
			}
		});
	}
	function buildLights() {
		var box = document.getElementById('drop-cut-lights');
		if (!box || box.childNodes.length) return;
		for (var i = 0; i < 18; i++) {
			var d = document.createElement('span');
			d.className = 'drop-cut-light';
			d.style.setProperty('--a', (i * 20) + 'deg');
			d.style.setProperty('--d', (i * 0.06) + 's');
			box.appendChild(d);
		}
	}
	buildLights();
	if (canvas) drawWheel(cfg.segments || [0, 1, 5, 10, 15, 20, 30, 40, 50]);
	function hideBoostModal() {
		if (!boostOverlay) return;
		boostOverlay.classList.remove('drop-cut-visible');
		boostOverlay.setAttribute('aria-hidden', 'true');
	}
	if (boostBtn) boostBtn.addEventListener('click', claimBoost);
	if (boostClose) boostClose.addEventListener('click', hideBoostModal);
	if (boostPlay) boostPlay.addEventListener('click', hideBoostModal);
	if (boostOverlay) boostOverlay.addEventListener('click', function(e) { if (e.target === boostOverlay) hideBoostModal(); });
	if (spinBanner) spinBanner.addEventListener('click', showModal);
	if (spinBtn) spinBtn.addEventListener('click', claimSpin);
	if (closeBtn) closeBtn.addEventListener('click', hideModal);
	if (okBtn) okBtn.addEventListener('click', hideModal);
	if (overlay) overlay.addEventListener('click', function(e) { if (e.target === overlay) hideModal(); });
})();
