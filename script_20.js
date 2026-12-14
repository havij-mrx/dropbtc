(function(window) {
	if (window.DropCaptcha) return;
	var TS_KEY = "0x4AAAAAACJZ7VkD52ObMB0g";
	var HC_KEY = "cfdab5dc-c684-4d4e-9866-1400dc1c8792";
	var ICON_ENDPOINT = "https:\/\/dropbtc.io\/iconcaptcha.php";
	var widgets = {}; // slot -> { provider: widgetId|jQuery }

	function waitFor(fn, cb, tries) {
		tries = tries || 0;
		if (fn()) { cb(true); return; }
		if (tries > 60) { cb(false); return; }
		setTimeout(function() { waitFor(fn, cb, tries + 1); }, 100);
	}

	function slotEl(slot) {
		return document.querySelector('.drop-captcha-slot[data-slot="' + slot + '"]');
	}

	function getProvider(slot) {
		var root = slotEl(slot);
		if (!root) return 'turnstile';
		var sel = root.querySelector('.drop-captcha-provider');
		if (!sel) return 'turnstile';
		return (sel.value || 'turnstile').toLowerCase();
	}

	function showProvider(slot, provider) {
		var root = slotEl(slot);
		if (!root) return;
		var wraps = root.querySelectorAll('.drop-captcha-wrap');
		for (var i = 0; i < wraps.length; i++) {
			var on = wraps[i].getAttribute('data-provider') === provider;
			wraps[i].style.display = on ? 'flex' : 'none';
			if (on) wraps[i].classList.add('is-active');
			else wraps[i].classList.remove('is-active');
		}
	}

	function getIconFields(slot) {
		var root = slotEl(slot);
		if (!root) return null;
		var wrap = root.querySelector('.drop-captcha-wrap[data-provider="iconcaptcha"]') || root;
		var tokenEl = wrap.querySelector('input[name="_iconcaptcha-token"]');
		var rqEl = wrap.querySelector('input[name="ic-rq"]');
		var widEl = wrap.querySelector('input[name="ic-wid"]');
		var cidEl = wrap.querySelector('input[name="ic-cid"]');
		var hpEl = wrap.querySelector('input[name="ic-hp"]');
		return {
			token: tokenEl ? (tokenEl.value || '') : '',
			rq: rqEl ? (rqEl.value || '') : '',
			wid: widEl ? (widEl.value || '') : '',
			cid: cidEl ? (cidEl.value || '') : '',
			hp: hpEl ? (hpEl.value || '') : ''
		};
	}

	function ensureWidget(slot, provider, cb) {
		if (!widgets[slot]) widgets[slot] = {};
		if (widgets[slot][provider] != null) {
			cb(true);
			return;
		}
		var widgetElId = 'drop_captcha_' + slot + '_' + provider;
		var el = document.getElementById(widgetElId);
		if (!el) { cb(false); return; }

		if (provider === 'turnstile') {
			waitFor(function() { return typeof turnstile !== 'undefined' && !!TS_KEY; }, function(ok) {
				if (!ok) { cb(false); return; }
				try {
					/* flexible = fill slot width (matches dropdown); falls back to normal if unsupported */
					widgets[slot][provider] = turnstile.render('#' + widgetElId, {
						sitekey: TS_KEY,
						size: 'flexible'
					});
					cb(true);
				} catch (e) {
					try {
						widgets[slot][provider] = turnstile.render('#' + widgetElId, { sitekey: TS_KEY });
						cb(true);
					} catch (e2) { cb(false); }
				}
			});
			return;
		}
		if (provider === 'hcaptcha') {
			waitFor(function() { return typeof hcaptcha !== 'undefined' && !!HC_KEY; }, function(ok) {
				if (!ok) { cb(false); return; }
				try {
					widgets[slot][provider] = hcaptcha.render(widgetElId, { sitekey: HC_KEY });
					cb(true);
				} catch (e) { cb(false); }
			});
			return;
		}
		if (provider === 'iconcaptcha') {
			waitFor(function() {
				return typeof jQuery !== 'undefined' && jQuery.fn && typeof jQuery.fn.iconCaptcha === 'function';
			}, function(ok) {
				if (!ok) { cb(false); return; }
				try {
					var $w = jQuery('#' + widgetElId);
					if (!$w.length) { cb(false); return; }
					widgets[slot][provider] = $w.iconCaptcha({
						general: {
							endpoint: ICON_ENDPOINT,
							fontFamily: 'inherit'
						},
						security: {
							interactionDelay: 1000,
							hoverProtection: true,
							displayInitialMessage: true,
							initializationDelay: 500,
							incorrectSelectionResetDelay: 1000,
							loadingAnimationDuration: 1000
						},
						locale: {
							initialization: {
								verify: 'Verify that you are human.',
								loading: 'Loading challenge...'
							},
							header: 'Select the image displayed the <u>least</u> amount of times',
							correct: 'Verification complete.',
							incorrect: {
								title: 'Uh oh.',
								subtitle: "You've selected the wrong image."
							},
							timeout: {
								title: 'Please wait.',
								subtitle: 'You made too many incorrect selections.'
							}
						}
					});
					cb(true);
				} catch (e) { cb(false); }
			});
			return;
		}
		cb(false);
	}

	function initSlot(slot) {
		var root = slotEl(slot);
		if (!root || root.getAttribute('data-drop-captcha-ready') === '1') return;
		root.setAttribute('data-drop-captcha-ready', '1');
		var provider = getProvider(slot);
		showProvider(slot, provider);
		ensureWidget(slot, provider, function() {});

		var sel = root.querySelector('select.drop-captcha-provider');
		if (sel && sel.getAttribute('data-drop-captcha-bound') !== '1') {
			sel.setAttribute('data-drop-captcha-bound', '1');
			sel.addEventListener('change', function() {
				var p = getProvider(slot);
				showProvider(slot, p);
				ensureWidget(slot, p, function() {});
			});
		}
	}

	/** Destroy + re-render (needed when slot was display:none during first init). */
	function remount(slot) {
		var root = slotEl(slot);
		if (!root) return;
		var provider = getProvider(slot);
		if (widgets[slot] && widgets[slot][provider] != null) {
			try {
				if (provider === 'turnstile' && typeof turnstile !== 'undefined' && typeof turnstile.remove === 'function') {
					turnstile.remove(widgets[slot][provider]);
				}
			} catch (e) {}
			widgets[slot][provider] = null;
		}
		var el = document.getElementById('drop_captcha_' + slot + '_' + provider);
		if (el) el.innerHTML = '';
		root.removeAttribute('data-drop-captcha-ready');
		initSlot(slot);
	}

	function reset(slot) {
		var provider = getProvider(slot);
		if (!widgets[slot] || widgets[slot][provider] == null) return;
		try {
			if (provider === 'turnstile' && typeof turnstile !== 'undefined') {
				turnstile.reset(widgets[slot][provider]);
			} else if (provider === 'hcaptcha' && typeof hcaptcha !== 'undefined') {
				hcaptcha.reset(widgets[slot][provider]);
			} else if (provider === 'iconcaptcha' && widgets[slot][provider] && widgets[slot][provider].iconCaptcha) {
				widgets[slot][provider].iconCaptcha('reset');
			}
		} catch (e) {}
	}

	function getToken(slot) {
		var provider = getProvider(slot);
		if (provider === 'iconcaptcha') {
			var fields = getIconFields(slot);
			return fields && fields.rq ? fields.rq : '';
		}
		if (!widgets[slot] || widgets[slot][provider] == null) return '';
		try {
			if (provider === 'turnstile' && typeof turnstile !== 'undefined') {
				return turnstile.getResponse(widgets[slot][provider]) || '';
			}
			if (provider === 'hcaptcha' && typeof hcaptcha !== 'undefined') {
				return hcaptcha.getResponse(widgets[slot][provider]) || '';
			}
		} catch (e) {}
		return '';
	}

	function buildQuery(slot) {
		var provider = getProvider(slot);
		if (provider === 'iconcaptcha') {
			var fields = getIconFields(slot);
			if (!fields || !fields.rq) {
				return { ok: false, qs: '', provider: provider };
			}
			var qs = '&captcha_provider=iconcaptcha'
				+ '&_iconcaptcha-token=' + encodeURIComponent(fields.token)
				+ '&ic-rq=' + encodeURIComponent(fields.rq)
				+ '&ic-wid=' + encodeURIComponent(fields.wid)
				+ '&ic-cid=' + encodeURIComponent(fields.cid)
				+ '&ic-hp=' + encodeURIComponent(fields.hp);
			return { ok: true, qs: qs, provider: provider, token: fields.rq };
		}
		var token = getToken(slot);
		if (!token) return { ok: false, qs: '', provider: provider };
		var qs2 = '&captcha_provider=' + encodeURIComponent(provider);
		if (provider === 'hcaptcha') {
			qs2 += '&h-captcha-response=' + encodeURIComponent(token);
		} else if (provider === 'turnstile') {
			qs2 += '&cf-turnstile-response=' + encodeURIComponent(token);
		}
		return { ok: true, qs: qs2, provider: provider, token: token };
	}

	function isEffectivelyVisible(el) {
		if (!el) return false;
		return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
	}

	function initAll() {
		var nodes = document.querySelectorAll('.drop-captcha-slot[data-slot]');
		for (var i = 0; i < nodes.length; i++) {
			/* Skip hidden slots (e.g. login tab) — caller remounts when shown. */
			if (!isEffectivelyVisible(nodes[i])) continue;
			initSlot(nodes[i].getAttribute('data-slot'));
		}
	}

	window.DropCaptcha = {
		initSlot: initSlot,
		initAll: initAll,
		remount: remount,
		reset: reset,
		getToken: getToken,
		getProvider: getProvider,
		buildQuery: buildQuery
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initAll);
	} else {
		setTimeout(initAll, 0);
	}
})(window);
