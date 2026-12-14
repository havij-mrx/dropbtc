(function() {
	var SYM = "BTC";
	var C = {"units":10000000000,"unitUnits":100000,"levels":[[0,9.0e-9],[0.0001,1.83e-8],[0.001,3.8e-8],[0.01,1.11e-7],[0.1,4.666e-7],[1,2.2166e-6],[10,1.66666e-5],[100,0.0001666666]],"curve":0,"nodepBase":1,"nodepSpan":0.4,"depBase":1.1,"masterDepEnd":10.000036000144,"nextRatio":0.9,"stoneMin":1,"stoneMax":1};
	function amt(u) {
		return ((typeof formatTokenAmount === 'function') ? formatTokenAmount(u) : String(u)) + ' ' + SYM;
	}
	function coin(u) {
		var s = (typeof formatTokenAmount === 'function') ? String(formatTokenAmount(u)) : String(u);
		if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
		return s || '0';
	}
	function num(n) { return Number(n || 0).toLocaleString('en-US'); }
	function bandStarts() {
		var unit = C.levels[2][0] / 100;
		return C.levels.map(function(lv, i) { return i === 0 ? 0 : Math.round(lv[0] / unit); });
	}
	var STARTS = bandStarts();
	var MAX_WP = STARTS[STARTS.length - 1] * 100;
	function bandIndex(wp) {
		var idx = 0;
		for (var i = 0; i < STARTS.length; i++) { if (wp >= STARTS[i]) idx = i; }
		return idx;
	}
	function progress(wp, idx) {
		var start = Math.max(1, STARTS[idx]);
		var next = (idx + 1 < STARTS.length) ? STARTS[idx + 1] : start * 10;
		if (wp <= start || next <= start) return 0;
		return Math.max(0, Math.min(1, Math.log(wp / start) / Math.log(next / start)));
	}
	function curveSpan(idx, base, master) {
		if (idx + 1 >= C.levels.length) return master;
		var own = C.levels[idx][1];
		if (own <= 0) return master;
		return Math.max(0, base * (C.nextRatio * C.levels[idx + 1][1] / own - 1));
	}
	function rateUnits(wp) {
		wp = Math.max(0, parseInt(wp, 10) || 0);
		var idx = bandIndex(wp);
		var old = C.levels[idx][1] * C.units;
		var deposited = !!C.curve;
		if (idx === 0) return Math.floor(old + 1e-6);
		var t = progress(wp, idx);
		if (!deposited) return Math.floor(old * (C.nodepBase + curveSpan(idx, C.nodepBase, C.nodepSpan) * t) + 1e-6);
		if (idx + 1 >= C.levels.length && t >= 1) return Math.floor(old * C.masterDepEnd + 1e-6);
		return Math.floor(old * (C.depBase + curveSpan(idx, C.depBase, C.masterDepEnd - C.depBase) * t) + 1e-6);
	}
	function posToWp(pos) {
		pos = Math.max(0, Math.min(1000, pos));
		if (pos <= 0) return 0;
		return Math.round(Math.exp(Math.log(MAX_WP) * pos / 1000));
	}
	function wpToPos(wp) {
		wp = Math.max(0, wp);
		if (wp <= 1) return 0;
		return Math.round(1000 * Math.log(Math.min(wp, MAX_WP)) / Math.log(MAX_WP));
	}
	function render(s) {
		var $c = $('#drop_wp_faucet');
		if (!$c.length || !s || typeof s !== 'object') return;
		var wp = parseInt(s.wp, 10) || 0;
		var into = Math.max(0, parseInt(s.wp_into_units, 10) || 0);
		var unit = C.unitUnits || 1;
		var pct = Math.max(0, Math.min(100, Math.floor(into / unit * 100)));
		$c.find('.drop-wpf-wp').text(num(wp));
		$c.find('.drop-wpf-next-num').text(num(wp + 1));
		$c.find('.drop-wpf-into').text(coin(into));
		$c.find('.drop-wpf-fill').css('width', pct + '%');
		$c.find('.drop-wpf-track').attr('aria-valuenow', pct);
		$c.find('.drop-wpf-rate').text(amt(s.rate_units));
	}
	window.DropUpdateWpFaucet = render;
	$(document).ajaxSuccess(function(e, xhr) {
		var txt = xhr && xhr.responseText;
		if (!txt || txt.indexOf('"wp_faucet"') === -1) return;
		var obj = (typeof dropParseJson === 'function') ? dropParseJson(txt) : null;
		if (obj && obj.wp_faucet) render(obj.wp_faucet);
	});

	var $box = $('#drop_wp_faucet');
	var $input = $box.find('.drop-wpf-try-input');
	var $range = $box.find('.drop-wpf-try-range');
	function showTry(wp) {
		$box.find('.drop-wpf-try-rate').text(amt(rateUnits(wp)));
	}
	$range.val(wpToPos(parseInt($input.val(), 10) || 0));
	$input.on('input', function() {
		var wp = Math.max(0, parseInt(this.value, 10) || 0);
		$range.val(wpToPos(wp));
		showTry(wp);
	});
	$range.on('input', function() {
		var wp = posToWp(parseInt(this.value, 10) || 0);
		$input.val(wp);
		showTry(wp);
	});
})();
