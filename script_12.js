(function () {
					if (!window.DropBannerDismiss) {
						window.DropBannerDismiss = {
							storageKey: function (name) { return 'drop_banner_dismiss_' + String(name || ''); },
							isDismissed: function (name, version) {
								try {
									if (!window.localStorage) return false;
									var stored = localStorage.getItem(this.storageKey(name));
									if (stored == null || stored === '') return false;
									if (version != null && String(version) !== '') return stored === String(version);
									return stored === '1' || !!stored;
								} catch (e) { return false; }
							},
							dismiss: function (name, version) {
								try {
									if (!window.localStorage) return;
									localStorage.setItem(this.storageKey(name), (version != null && String(version) !== '') ? String(version) : '1');
								} catch (e2) {}
							}
						};
					}
				})();
				(function () {
					var bar = document.getElementById('drop_global_wager_boost_bar');
					if (!bar) return;
					var timer = null;
					var multiplyHref = bar.getAttribute('data-multiply-href') || '#double_your_btc';
					function pad(n) { return (n < 10 ? '0' : '') + n; }
					function stop() {
						if (timer) { clearTimeout(timer); timer = null; }
					}
					function escHtml(s) {
						return String(s)
							.replace(/&/g, '&amp;')
							.replace(/</g, '&lt;')
							.replace(/>/g, '&gt;')
							.replace(/"/g, '&quot;');
					}
					function gwbCtaLabel() {
						var t = '';
						if (window.DROP_I18N && window.DROP_I18N['promo.global_wager_boost.cta']) {
							t = window.DROP_I18N['promo.global_wager_boost.cta'];
						} else if (typeof window.dl === 'function') {
							t = window.dl('promo.global_wager_boost.cta', 'Play now');
						}
						if (!t || t === 'promo.global_wager_boost.cta') t = 'Play now';
						return String(t);
					}
					function gwbBannerText(pct) {
						pct = String(pct || 50);
						var t = '';
						if (window.DROP_I18N && window.DROP_I18N['promo.global_wager_boost.banner']) {
							t = window.DROP_I18N['promo.global_wager_boost.banner'];
						} else if (typeof window.dl === 'function') {
							t = window.dl('promo.global_wager_boost.banner');
						}
						if (!t || t === 'promo.global_wager_boost.banner') {
							t = '+' + pct + '% WAGER BOOST ON · {CTA} — ends in';
						}
						return String(t).split('{PCT}').join(pct);
					}
					function gwbBannerHtml(pct) {
						var t = gwbBannerText(pct);
						var cta = '<a class="drop-gwb-play double_your_btc_link" href="'
							+ escHtml(multiplyHref)
							+ '" data-drop-tab="double_your_btc">'
							+ escHtml(gwbCtaLabel())
							+ '</a>';
						if (t.indexOf('{CTA}') !== -1) {
							var parts = t.split('{CTA}');
							return escHtml(parts[0] || '') + cta + escHtml(parts[1] || '');
						}
						return escHtml(t) + ' ' + cta;
					}
					function renderBannerText(pct) {
						var txt = bar.querySelector('.drop-gwb-text');
						if (txt) txt.innerHTML = gwbBannerHtml(pct);
					}
					function goMultiply(e) {
						if (e) {
							e.preventDefault();
							e.stopPropagation();
						}
						if (typeof window.DropSwitchPageTabs === 'function') {
							window.DropSwitchPageTabs('double_your_btc');
						} else {
							window.location.hash = 'double_your_btc';
						}
					}
					bar.addEventListener('click', function (e) {
						var a = e.target && e.target.closest ? e.target.closest('a.drop-gwb-play') : null;
						if (!a) return;
						goMultiply(e);
					});
					function gwbDismissed(ends) {
						if (!window.DropBannerDismiss) return false;
						return window.DropBannerDismiss.isDismissed('gwb', String(ends || 0));
					}
					function tick() {
						stop();
						var ends = parseInt(bar.getAttribute('data-ends-at'), 10) || 0;
						var left = ends - Math.floor(Date.now() / 1000);
						var cd = bar.querySelector('.drop-gwb-cd');
						if (left <= 0 || ends <= 0) {
							bar.style.display = 'none';
							return;
						}
						bar.setAttribute('data-drop-dismiss-version', String(ends));
						if (gwbDismissed(ends)) {
							bar.style.display = 'none';
							return;
						}
						bar.style.display = '';
						var h = Math.floor(left / 3600);
						var m = Math.floor((left % 3600) / 60);
						var s = left % 60;
						if (cd) cd.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
						timer = setTimeout(tick, 1000);
					}
					window.DropSyncGlobalWagerBoost = function (st) {
						if (!st || parseInt(st.active, 10) !== 1 || !(parseInt(st.ends_at, 10) > 0)) {
							bar.setAttribute('data-ends-at', '0');
							bar.setAttribute('data-drop-dismiss-version', '0');
							bar.style.display = 'none';
							stop();
							return;
						}
						var pct = parseInt(st.pct, 10) || 50;
						var endsAt = parseInt(st.ends_at, 10) || 0;
						bar.setAttribute('data-ends-at', String(endsAt));
						bar.setAttribute('data-drop-dismiss-version', String(endsAt));
						bar.setAttribute('data-pct', String(pct));
						renderBannerText(pct);
						tick();
					};
					// Ensure first paint never keeps a raw {PCT} if DROP_I18N overwrote later sync paths.
					var initPct = parseInt(bar.getAttribute('data-pct'), 10) || 50;
					var initTxt = bar.querySelector('.drop-gwb-text');
					if (initTxt && (String(initTxt.textContent || '').indexOf('{PCT}') !== -1 || !initTxt.querySelector('.drop-gwb-play'))) {
						renderBannerText(initPct);
					}
					tick();
				})();
