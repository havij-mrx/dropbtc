if (window.jQuery) {
			/* Prefer page CSRF_HASH (matches PHP render). Cookie can be stale/duplicate after domain change. */
			window.dropCsrfToken = function() {
				return (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) ? CSRF_HASH : '';
			};
			/* Keep Domain=.dropbnb.io cookie aligned with page hash (avoids host-only leftovers → 403). */
			window.dropSyncCsrfCookie = function() {
				var token = window.dropCsrfToken();
				if (!token || !/\.dropbnb\.io$/i.test(location.hostname)) return;
				var secure = (location.protocol === 'https:') ? '; Secure' : '';
				document.cookie = 'csrf_cookie_name=; Max-Age=0; path=/' + secure + '; SameSite=Lax';
				document.cookie = 'csrf_cookie_name=' + encodeURIComponent(token)
					+ '; Max-Age=7200; path=/; domain=.dropbnb.io' + secure + '; SameSite=Lax';
			};
			/* Same-origin endpoints - avoid www/apex BASE_URL mismatch. */
			window.dropProcessUrl = function() {
				return window.location.origin.replace(/\/$/, '') + '/process.php';
			};
			window.dropLoadUrl = function() {
				return window.location.origin.replace(/\/$/, '') + '/load.php';
			};
			/* Rewrite any process.php / load.php URL to current origin (keeps ?query). */
			window.dropNormalizeEndpointUrl = function(url) {
				if (!url) return url;
				var s = String(url);
				var q = '';
				var qi = s.indexOf('?');
				if (qi >= 0) {
					q = s.slice(qi);
					s = s.slice(0, qi);
				}
				if (/process\.php$/i.test(s)) return window.dropProcessUrl() + q;
				if (/load\.php$/i.test(s)) return window.dropLoadUrl() + q;
				return url;
			};
			window.dropWithCsrfQuery = function(qs) {
				if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
				var name = (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
				var token = window.dropCsrfToken() || '';
				qs = String(qs || '');
				var re = new RegExp('(^|&)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=[^&]*');
				if (re.test(qs)) {
					return qs.replace(re, '$1' + name + '=' + encodeURIComponent(token));
				}
				return qs + (qs.length ? '&' : '') + name + '=' + encodeURIComponent(token);
			};
			window.dropAttachCsrf = function(settings) {
				if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
				var token = window.dropCsrfToken();
				var name = (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
				if (!token || !settings) return;
				if (typeof settings.data === 'string') {
					var re = new RegExp('(^|&)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=[^&]*');
					if (re.test(settings.data)) {
						settings.data = settings.data.replace(re, '$1' + name + '=' + encodeURIComponent(token));
					} else {
						settings.data += (settings.data.length ? '&' : '') + name + '=' + encodeURIComponent(token);
					}
				} else if (typeof FormData !== 'undefined' && settings.data instanceof FormData) {
					if (typeof settings.data.set === 'function') settings.data.set(name, token);
					else settings.data.append(name, token);
				} else if (settings.data && typeof settings.data === 'object') {
					settings.data[name] = token;
				} else if (settings.data == null) {
					settings.data = {};
					settings.data[name] = token;
				}
			};
			if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
			jQuery.ajaxSetup({
				beforeSend: function(xhr, settings) {
					/* All Drop SPA POSTs: force same-origin process/load + CSRF token. */
					if (settings && settings.url && typeof window.dropNormalizeEndpointUrl === 'function') {
						settings.url = window.dropNormalizeEndpointUrl(settings.url);
					}
					if (settings.type && settings.type.toUpperCase() === 'POST') {
						window.dropAttachCsrf(settings);
					}
				},
				dataFilter: function(data, type) {
					if (typeof data === 'string' && data.length && (type === 'json' || /^\s*\uFEFF?\s*[\{\[]/.test(data))) {
						var cleaned = String(data).replace(/^\uFEFF/, '').replace(/^\s+/, '');
						var brace = cleaned.indexOf('{');
						var bracket = cleaned.indexOf('[');
						var start = -1;
						if (brace >= 0 && (bracket < 0 || brace < bracket)) start = brace;
						else if (bracket >= 0) start = bracket;
						if (start > 0) cleaned = cleaned.slice(start);
						return cleaned;
					}
					return data;
				}
			});
		}
		function formatTokenAmount(units) {
			var n = parseFloat(units) / UNIT_FACTOR;
			if (isNaN(n)) n = 0;
			return n.toFixed(DECIMALS);
		}
		function dropParseJson(out) {
			if (out == null) return null;
			if (typeof out === 'object') return out;
			var s = String(out).replace(/^\uFEFF/, '').replace(/^\s+/, '');
			var brace = s.indexOf('{');
			var bracket = s.indexOf('[');
			var start = -1;
			if (brace >= 0 && (bracket < 0 || brace < bracket)) start = brace;
			else if (bracket >= 0) start = bracket;
			if (start > 0) s = s.slice(start);
			try { return JSON.parse(s); } catch (e) { return null; }
		}
		window.dropParseJson = dropParseJson;
		function dropUpdateBalance(unitsOrDisplay) {
			var display;
			if (typeof unitsOrDisplay === 'number' || (typeof unitsOrDisplay === 'string' && /^\d+$/.test(String(unitsOrDisplay)))) {
				balance_units = parseInt(unitsOrDisplay, 10);
				if (isNaN(balance_units)) balance_units = 0;
				display = formatTokenAmount(balance_units);
			} else {
				display = String(unitsOrDisplay == null ? '0' : unitsOrDisplay);
			}
			balance = display;
			if (window.jQuery) {
				jQuery('#balance, #balance_small, #topbar_balance, .drop-balance-value').text(display);
			}
		}
		window.dropUpdateBalance = dropUpdateBalance;
		function dropUpdateRewardPoints(points) {
			var n = parseInt(points, 10);
			if (isNaN(n)) n = 0;
			if (window.jQuery) {
				jQuery('.user_reward_points').text(n.toLocaleString('en-US'));
			}
		}
		window.dropUpdateRewardPoints = dropUpdateRewardPoints;
		/** Open provably-fair page with game visualization for a completed bet. */
		function show_bet_info(game_id) {
			game_id = parseInt(game_id, 10) || 0;
			if (!game_id || typeof BASE_URL === 'undefined') return;
			window.open(BASE_URL + 'provably_fair.php?game_id=' + game_id, '_blank', 'noopener');
		}
		window.show_bet_info = show_bet_info;
		function dropShowAlert(msg, type) {
			msg = String(msg == null ? '' : msg);
			if (!msg) return;
			if (type !== 'success' && type !== 'warning' && type !== 'info') type = 'error';
			/* Low balance → freebitco modal instead of toast */
			if (type === 'error' && window.DropLowBalance && typeof window.DropLowBalance.maybeFromError === 'function') {
				if (window.DropLowBalance.maybeFromError(msg)) return;
			}
			window.DropShowToast(msg, type);
		}
		window.dropShowAlert = dropShowAlert;
		/** Brief press feedback on Multiply bet / cashout / autobet controls. */
		if (window.jQuery) {
			jQuery(document).on(
				'pointerdown click',
				'#double_your_btc_bet_hi_button, #double_your_btc_bet_lo_button,' +
				'#limbo_bet_button, #mines_bet_button, #tower_bet_button,' +
				'#keno_bet_button, #sicbo_bet_button, #plinko_bet_button, #slots_bet_button,' +
				'#chicken_bet_btn, #chicken_cashout_btn,' +
				'.game_content .auto_bet_start_stop_button',
				function(e) {
					var el = this;
					if (el.disabled || jQuery(el).prop('disabled')) return;
					jQuery(el).addClass('drop-bet-flash');
					clearTimeout(el._dropBetFlashTimer);
					el._dropBetFlashTimer = setTimeout(function() {
						jQuery(el).removeClass('drop-bet-flash');
					}, 160);
				}
			);
		}
