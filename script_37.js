(function() {
		if (window.DropUpdateStatsWp) return;
		function coin(units, dec) {
			var n = (Number(units) || 0) / Math.pow(10, dec);
			var s = n.toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
			return s === '' ? '0' : s;
		}
		function fmt(n) {
			return String(Math.max(0, parseInt(n, 10) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
		}
		window.DropUpdateStatsWp = function(s) {
			if (!s) return;
			var nodes = document.querySelectorAll('.drop-stats-wp');
			var i, el, dec, unit, into, pct, count, next, bar, intoEl, unitEl;
			for (i = 0; i < nodes.length; i++) {
				el = nodes[i];
				dec = parseInt(el.getAttribute('data-decimals'), 10) || 0;
				unit = Math.max(1, parseInt(s.wp_unit_units, 10) || parseInt(el.getAttribute('data-unit-units'), 10) || 1);
				into = Math.max(0, parseInt(s.wp_into_units, 10) || 0);
				pct = Math.max(0, Math.min(100, Math.floor(into / unit * 100)));
				el.setAttribute('data-into', String(into));
				el.setAttribute('data-unit-units', String(unit));
				count = el.querySelector('.drop-stats-wp-count');
				if (count) count.textContent = fmt(s.wp);
				next = el.querySelector('.drop-stats-wp-next-num');
				if (next) next.textContent = fmt((parseInt(s.wp, 10) || 0) + 1);
				bar = el.querySelector('progress');
				if (bar) bar.value = pct;
				intoEl = el.querySelector('.drop-stats-wp-into');
				if (intoEl) intoEl.textContent = coin(into, dec);
				unitEl = el.querySelector('.drop-stats-wp-unit');
				if (unitEl) unitEl.textContent = coin(unit, dec);
			}
		};
		window.DropBumpStatsWp = function(units) {
			units = parseInt(units, 10) || 0;
			if (units <= 0) return;
			var el = document.querySelector('.drop-stats-wp');
			if (!el) return;
			var unit = Math.max(1, parseInt(el.getAttribute('data-unit-units'), 10) || 1);
			var into = parseInt(el.getAttribute('data-into'), 10) || 0;
			var count = el.querySelector('.drop-stats-wp-count');
			var wp = count ? (parseInt(String(count.textContent).replace(/,/g, ''), 10) || 0) : 0;
			into += units;
			while (into >= unit) { into -= unit; wp += 1; }
			window.DropUpdateStatsWp({ wp: wp, wp_into_units: into, wp_unit_units: unit });
		};
		function pull(obj) {
			if (!obj || typeof obj !== 'object') return null;
			if (obj.wp_faucet) return obj.wp_faucet;
			if (obj.bet_data && obj.bet_data.wp_faucet) return obj.bet_data.wp_faucet;
			return null;
		}
		if (window.jQuery) {
			window.jQuery(document).ajaxSuccess(function(e, xhr) {
				var txt = xhr && xhr.responseText;
				if (!txt || txt.indexOf('"wp_faucet"') === -1) return;
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(txt) : null;
				if (!obj) { try { obj = JSON.parse(txt); } catch (err) { return; } }
				var state = pull(obj);
				if (state) window.DropUpdateStatsWp(state);
			});
		}
	})();
