(function($) {
	var DROP_TASK_MENU_VISIBLE = true;
	var DROP_CASHBACK_MENU_VISIBLE = false;
	var DROP_SURVEY_MENU_VISIBLE = true;
	var DROP_USER_CONTESTS_ENABLED = true;
	var TAB_PANEL = {
		free_play: 'free_play_tab',
		double_your_btc: 'double_your_btc_tab',
		limbo: 'limbo_tab',
		mines: 'mines_tab',
		tower: 'tower_tab',
		chicken: 'chicken_tab',
		keno: 'keno_tab',
		sicbo: 'sicbo_tab',
		plinko: 'plinko_tab',
		slots: 'slots_tab',
		baccarat: 'baccarat_tab',
		blackjack: 'blackjack_tab',
		contests: 'wager_promotion_tab',
		wager_promotion: 'wager_promotion_tab',
		rewards: 'rewards_tab',
		surveys: 'surveys_tab',
		earn: 'earn_btc_tab',
		cashback: 'cashback_tab',
		tasks: 'tasks_tab',
		refer: 'refer_tab',
		faq: 'faq_tab',
		payouts: 'payouts_tab',
		history: 'history_tab',
		account: 'edit_profile_tab',
		edit: 'edit_profile_tab'
	};
	var MULTIPLY_TABS = {
		double_your_btc: true,
		limbo: true,
		mines: true,
		tower: true,
		chicken: true,
		keno: true,
		sicbo: true,
		plinko: true,
		slots: true,
		baccarat: true,
		blackjack: true
	};
	var TAB_NAV = {
		free_play: '.free_play_link',
		double_your_btc: '.double_your_btc_link',
		limbo: '.limbo_link',
		mines: '.mines_link',
		tower: '.tower_link',
		chicken: '.chicken_link',
		keno: '.keno_link',
		sicbo: '.sicbo_link',
		plinko: '.plinko_link',
		slots: '.slots_link',
		baccarat: '.baccarat_link',
		blackjack: '.blackjack_link',
		contests: '.wager_promotion_link',
		wager_promotion: '.wager_promotion_link',
		rewards: '.rewards_link',
		surveys: '.surveys_link',
		earn: '.earn_btc_link',
		cashback: '.cashback_link',
		tasks: '.tasks_link',
		refer: '.refer_link',
		faq: '.faq_link',
		payouts: '.payouts_link',
		history: '.history_link',
		account: '.edit_link',
		edit: '.edit_link'
	};
	var activeTab = null;
	var lazyLoading = {};
	var MULTIPLY_PREFETCH_ORDER = [
		'double_your_btc', 'limbo', 'mines', 'tower', 'chicken',
		'keno', 'sicbo', 'plinko', 'slots', 'baccarat', 'blackjack'
	];
	var prefetchQueue = [];
	var prefetchRunning = false;
	var prefetchKickStarted = false;
	/* Bump to force re-fetch of lazy boards after UI layout fixes. */
	var DROP_LAZY_UI_VER = '20260918f';

	function panelId(tab) {
		return TAB_PANEL[tab] || (tab + '_tab');
	}

	function normalizeTab(tab) {
		tab = tab || 'free_play';
		if (tab === 'wager_promotion') return 'contests';
		if (tab === 'edit') return 'account';
		if (tab === 'multiply' || tab === 'dice') return 'double_your_btc';
		if (tab === 'earn_btc' || tab === 'earn_bnb') return 'earn';
		if (tab === 'stats') return 'account';
		if (tab === 'tasks' && !DROP_TASK_MENU_VISIBLE) return 'free_play';
		if (tab === 'surveys' && !DROP_SURVEY_MENU_VISIBLE) return 'free_play';
		if (tab === 'cashback' && !DROP_CASHBACK_MENU_VISIBLE) return 'free_play';
		if ((tab === 'contests' || tab === 'wager_promotion') && !DROP_USER_CONTESTS_ENABLED) return 'free_play';
		return tab;
	}

	function syncMultiplySubmenu(tab) {
		$('.drop-multiply-submenu a').removeClass('active');
		$('.drop-multiply-submenu a[data-multiply-tab="' + tab + '"]').addClass('active');
	}

	function syncBottomNav(requested, tab) {
		if (!$('#drop_bottom_nav').length) return;
		var key = 'free_play';
		if (MULTIPLY_TABS[tab]) {
			key = 'games';
		} else if (requested === 'tasks' || tab === 'tasks') {
			key = 'tasks';
		} else if (tab === 'rewards') {
			key = 'rewards';
		} else if (tab === 'earn') {
			key = 'earn';
		} else if (tab === 'refer') {
			key = 'refer';
		} else if (tab === 'free_play') {
			key = 'free_play';
		} else {
			key = '';
		}
		$('#drop_bottom_nav .drop-bottom-nav__item').removeClass('is-active');
		if (key) {
			$('#drop_bottom_nav .drop-bottom-nav__item[data-bottom-tab="' + key + '"]').addClass('is-active');
		}
	}

	window.DropSkelHtml = function(width, height) {
		width = width || 72;
		height = height || 14;
		return '<span class="drop-skel" style="width:' + width + 'px;height:' + height + 'px;" aria-hidden="true"></span>';
	};

	window.DropSetSkel = function(sel, width, height) {
		var $el = $(sel);
		if (!$el.length) return;
		$el.each(function() {
			var $t = $(this);
			if (!$t.data('drop-prev-html')) {
				$t.data('drop-prev-html', $t.html());
			}
			$t.html(DropSkelHtml(width, height));
		});
	};

	window.DropRestoreSkel = function(sel) {
		$(sel).each(function() {
			var $t = $(this);
			var prev = $t.data('drop-prev-html');
			if (prev !== undefined) {
				$t.html(prev);
				$t.removeData('drop-prev-html');
			}
		});
	};

	/** Sync wager progress cards (faucet full + multiply compact). */
	window.DropUpdateWagerProgress = function(wp) {
		if (!wp || typeof wp !== 'object') return;
		var pct = parseInt(wp.pct, 10);
		if (isNaN(pct)) pct = 0;
		pct = Math.max(0, Math.min(100, pct));
		var tipLeft = parseInt(wp.tip_left, 10);
		if (isNaN(tipLeft)) tipLeft = pct;
		tipLeft = Math.max(4, Math.min(96, tipLeft));
		var wagered = (wp.wagered_display != null) ? String(wp.wagered_display) : '0';
		var target = (wp.target_display != null) ? String(wp.target_display) : '0';
		var current = (wp.current_level_name != null) ? String(wp.current_level_name) : '';
		var next = (wp.next_level_name != null) ? String(wp.next_level_name) : '';
		var axisEnd = (wp.axis_end != null) ? String(wp.axis_end) : (next || 'Max');
		var hasNext = !!parseInt(wp.has_next, 10);
		var wageredUnits = (wp.wagered_units != null) ? parseInt(wp.wagered_units, 10) : 0;

		$('.drop-wager-progress-card').each(function() {
			var $card = $(this);
			var isFaucet = $card.hasClass('drop-wp-faucet') || $card.attr('data-wp-variant') === 'faucet';
			$card.attr('data-wagered-units', isNaN(wageredUnits) ? 0 : wageredUnits);
			$card.attr('data-has-next', hasNext ? '1' : '0');
			$card.find('.drop-wp-wagered').text(wagered);
			$card.find('.drop-wp-pct').text(pct + '%');
			$card.find('.drop-wp-fill').css('width', pct + '%');

			$card.find('.drop-wp-tip').css('left', tipLeft + '%');
			$card.find('.drop-wp-current-level').text(current);
			$card.find('.drop-wp-axis-end').text(hasNext ? axisEnd : 'Max');
			if (isFaucet) {
				$card.find('.drop-wp-target').text(hasNext ? target : wagered);
				if (hasNext) {
					$card.find('.drop-wp-title .drop-wp-arrow').text('→');
					$card.find('.drop-wp-title .drop-wp-next-level').text(next);
				} else {
					$card.find('.drop-wp-title .drop-wp-arrow').text('·');
					$card.find('.drop-wp-title .drop-wp-next-level').text('Max');
				}
			}
		});
	};

	/** Debounced refresh after bets (balance updates). */
	var wagerProgressRefreshTimer = null;
	var applyingUserSnapshot = false;
	window.DropScheduleWagerProgressRefresh = function() {
		if (applyingUserSnapshot) return;
		if (!$('.drop-wager-progress-card').length) return;
		if (wagerProgressRefreshTimer) clearTimeout(wagerProgressRefreshTimer);
		wagerProgressRefreshTimer = setTimeout(function() {
			wagerProgressRefreshTimer = null;
			if (typeof DropFetchUserSnapshot === 'function') {
				DropFetchUserSnapshot(null);
			}
		}, 280);
	};

	/** Highlight current faucet level row + apply active faucet multi to payout. */
	window.DropUpdateFaucetLevelTable = function(userLevel, faucetMulti) {
		var $rows = $('#free_play_payout_table .drop-faucet-level-row');
		if (!$rows.length) return;
		userLevel = parseInt(userLevel, 10) || 1;
		faucetMulti = parseFloat(faucetMulti);
		if (isNaN(faucetMulti) || faucetMulti < 1) faucetMulti = 1;
		var sym = (typeof TOKEN_SYMBOL !== 'undefined' && TOKEN_SYMBOL) ? TOKEN_SYMBOL : '';
		var fmt = (typeof formatTokenAmount === 'function') ? formatTokenAmount : function(u) { return String(u); };

		$rows.each(function() {
			var $row = $(this);
			var lvl = parseInt($row.attr('data-level'), 10) || 0;
			var baseUnits = parseInt($row.attr('data-reward-units'), 10) || 0;
			var name = $row.attr('data-level-name') || '';
			var isCurrent = (lvl === userLevel);
			var style = isCurrent ? { 'font-weight': '700', background: '#fff8c6' } : { 'font-weight': '', background: '' };
			$row.find('.drop-faucet-level-name, .drop-faucet-level-payout').css(style);
			$row.find('.drop-faucet-level-name').html(
				$('<div/>').text(name).html() + (isCurrent ? ' <i class="fa fa-check"></i>' : '')
			);
			var payoutHtml = fmt(baseUnits);
			if (isCurrent && faucetMulti > 1.000001) {
				var boosted = Math.round(baseUnits * faucetMulti);
				var multiLabel = String(Math.round(faucetMulti * 100) / 100).replace(/\.?0+$/, '');
				payoutHtml = fmt(boosted) +
					' <span style="color:#2e7d32;font-weight:700;">(x' + multiLabel + ')</span>';
			}
			$row.find('.drop-faucet-level-payout').html(payoutHtml + (sym ? (' ' + sym) : ''));
		});
	};

	function applySnapshotUi(obj) {
		if (!obj) return;
		applyingUserSnapshot = true;
		try {
			if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') {
				dropUpdateBalance(obj.balance);
			}
			if (obj.reward_points !== undefined && typeof dropUpdateRewardPoints === 'function') {
				dropUpdateRewardPoints(obj.reward_points);
			}
			if (obj.active_boosts && typeof DropRenderBoostSlots === 'function') {
				DropRenderBoostSlots(obj.active_boosts);
			}
			if (obj.wager_progress && typeof DropUpdateWagerProgress === 'function') {
				DropUpdateWagerProgress(obj.wager_progress);
			}
			if (obj.wp_faucet && typeof DropUpdateStatsWp === 'function') {
				DropUpdateStatsWp(obj.wp_faucet);
			}
			if (typeof DropSyncGlobalWagerBoost === 'function') {
				DropSyncGlobalWagerBoost(obj.global_wager_boost || { active: 0 });
			}
			var faucetMulti = 1;
			if (obj.active_boosts && obj.active_boosts.faucet_multiplier) {
				faucetMulti = parseFloat(obj.active_boosts.faucet_multiplier.multiplier) || 1;
			}
			if (typeof DropUpdateFaucetLevelTable === 'function') {
				DropUpdateFaucetLevelTable(obj.user_level, faucetMulti);
			}
		} finally {
			applyingUserSnapshot = false;
		}
	}

	/** Fresh balance / RP / stats for SPA tab refresh. */
	window.DropFetchUserSnapshot = function(done) {
		return $.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: 'data=user_snapshot',
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; }
				}
				if (!obj || obj.ret != 1) {
					if (done) done(null);
					return;
				}
				applySnapshotUi(obj);
				if (done) done(obj);
			},
			error: function() {
				if (done) done(null);
			}
		});
	};

	function ensureStylesheet(href) {
		if (!href) return;
		var abs = href;
		var found = false;
		$('link[rel="stylesheet"]').each(function() {
			if (this.href === abs || this.getAttribute('href') === href) {
				found = true;
				return false;
			}
		});
		if (found) return;
		var link = document.createElement('link');
		link.rel = 'stylesheet';
		link.type = 'text/css';
		link.href = href;
		document.head.appendChild(link);
	}

	function loadScriptOnce(src) {
		return $.Deferred(function(def) {
			if (!src) {
				def.resolve();
				return;
			}
			var exists = false;
			$('script[src]').each(function() {
				if (this.src === src || this.getAttribute('src') === src) {
					exists = true;
					return false;
				}
			});
			if (exists) {
				def.resolve();
				return;
			}
			var el = document.createElement('script');
			el.src = src;
			el.async = false;
			el.onload = function() { def.resolve(); };
			el.onerror = function() { def.resolve(); };
			document.head.appendChild(el);
		}).promise();
	}

	function ensureInlineStyle(cssText, gameKey) {
		cssText = $.trim(cssText || '');
		if (!cssText) return;
		var id = 'drop-lazy-style-' + (gameKey || 'game');
		var existing = document.getElementById(id);
		if (existing) {
			existing.textContent = cssText;
			return;
		}
		var el = document.createElement('style');
		el.type = 'text/css';
		el.id = id;
		el.setAttribute('data-drop-lazy-style', gameKey || '1');
		el.textContent = cssText;
		document.head.appendChild(el);
	}

	/**
	 * Inject lazy board HTML into .drop-lazy-board-slot (or legacy full-panel placeholder).
	 * Board responses are .game_content + <style> + <script>; styles go to <head>.
	 * Scripts run in document order (Chicken: globals → chicken.js → UI).
	 */
	function injectLazyGameHtml($target, html) {
		var scriptJobs = [];
		var styleChunks = [];
		var gameKey = $target.attr('data-drop-lazy-game')
			|| $target.closest('[data-drop-lazy-game]').attr('data-drop-lazy-game')
			|| '';

		html = String(html || '').replace(/<link\b[^>]*>/gi, function(tag) {
			var m = tag.match(/href=["']([^"']+)["']/i);
			if (m) ensureStylesheet(m[1]);
			return '';
		});
		html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, function(full, css) {
			styleChunks.push(css);
			return '';
		});
		html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, function(full, attrs, code) {
			var srcM = attrs.match(/\bsrc=["']([^"']+)["']/i);
			if (srcM) {
				scriptJobs.push({ type: 'ext', src: srcM[1] });
			} else if ($.trim(code)) {
				scriptJobs.push({ type: 'inline', code: code });
			}
			return '';
		});

		if (styleChunks.length) {
			ensureInlineStyle(styleChunks.join('\n'), gameKey);
		}

		var $nodes = $($.parseHTML(html, document, false));
		var $root = $nodes.filter('.game_content').first();
		if (!$root.length) {
			$root = $nodes.find('.game_content').first();
		}
		if (!$root.length) {
			$root = $nodes.filter('.page_tabs').first();
		}
		if (!$root.length) {
			$root = $nodes.find('.page_tabs').first();
		}

		var $panel = $target.closest('.page_tabs');
		if ($root.length) {
			$target.replaceWith($root);
			if ($panel.length) {
				$panel.attr('data-drop-lazy-game', gameKey);
				$panel.attr('data-drop-loaded', '1');
				$panel.attr('data-drop-ui-ver', DROP_LAZY_UI_VER);
				$panel.removeClass('drop-lazy-game');
			} else {
				$root.attr('data-drop-lazy-game', gameKey);
				$root.attr('data-drop-loaded', '1');
				$root.attr('data-drop-ui-ver', DROP_LAZY_UI_VER);
				$root.removeClass('drop-lazy-game');
				$panel = $root;
			}
		} else {
			$target.html(html);
			if ($panel.length) {
				$panel.attr('data-drop-loaded', '1');
				$panel.attr('data-drop-ui-ver', DROP_LAZY_UI_VER);
				$panel.removeClass('drop-lazy-game');
			}
			$root = $target;
		}

		$panel.children('.drop-tools-pending').children('.drop-game-tools').appendTo($root.find('.drop-tools-mount'));
		if ($root[0]) $root[0].dispatchEvent(new CustomEvent('drop:board-mounted', { bubbles: true }));
		var chain = $.Deferred().resolve().promise();
		$.each(scriptJobs, function(_, job) {
			chain = chain.then(function() {
				if (job.type === 'ext') {
					return loadScriptOnce(job.src);
				}
				try {
					$.globalEval(job.code);
				} catch (err) {
					if (window.console && console.error) {
						console.error('Drop lazy game script error:', err);
					}
				}
				return $.Deferred().resolve().promise();
			});
		});
		return chain.then(function() { return $panel.length ? $panel : $root; });
	}

	function showTabChrome(tab, $panel) {
		$('.page_tabs').hide().removeClass('drop-tab-active').css('display', '');
		$panel.addClass('drop-tab-active').css('display', 'block');

		$('#landing_nav_tabs > li, .top-bar-section ul.tabs > li').removeClass('active');
		$('.new_dropdown').removeClass('active');
		if (MULTIPLY_TABS[tab]) {
			$('.drop-multiply-dropdown').addClass('active');
			syncMultiplySubmenu(tab);
		}
		var sel = TAB_NAV[tab];
		if (sel) {
			var $a = $(sel).first();
			var $li = $a.closest('li');
			if ($li.hasClass('new_dropdown') || $a.closest('.dropdown-content').length) {
				$li.closest('.new_dropdown').addClass('active');
				if (!$li.hasClass('new_dropdown')) {
					$li = $a.closest('.new_dropdown');
					if ($li.length) $li.addClass('active');
				}
			} else if (!MULTIPLY_TABS[tab]) {
				$li.addClass('active');
			}
		}

		var root = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/').replace(/\/?$/, '/');
		var url = root + (tab === 'free_play' ? '#' : ('#' + tab));
		if (history.replaceState) {
			history.replaceState(null, '', url);
		} else {
			window.location.hash = tab === 'free_play' ? '#' : ('#' + tab);
		}
	}

	/** Force every Multiply board back to MANUAL BET (stops autobet + clears leaked UI). */
	function resetMultiplyBetModes() {
		$(document).trigger('drop:reset-bet-mode');
		$('.game_content.drop-mode-manual .auto_bet_element').hide();
		$('.game_content.drop-mode-manual .manual_bet_element').show();
		$('.game_content.drop-mode-manual [id$="_auto_betting_button"], .game_content.drop-mode-manual [id$="_stop_auto_betting"]').hide();
		$('.game_content.drop-mode-manual #auto_betting_button, .game_content.drop-mode-manual #stop_auto_betting').hide();
		$('.game_content.drop-mode-manual [id$="_autobet_results_box"], .game_content.drop-mode-manual #autobet_results_box').hide();
	}

	function resetOutdatedLazyPanel($panel) {
		var gameKey = $panel.attr('data-drop-lazy-game');
		if (!gameKey) return;
		if ($panel.attr('data-drop-ui-ver') === DROP_LAZY_UI_VER) return;
		$('#drop-lazy-style-' + gameKey).remove();
		$panel.find('.drop-tools-mount > .drop-game-tools').appendTo($panel.children('.drop-tools-pending'));
		$panel.children('.game_content').remove();
		$panel.find('.game_content').remove();
		if (!$panel.children('.drop-lazy-board-slot').length && !$panel.find('.drop-lazy-board-slot').length) {
			$panel.append(
				'<div class="drop-lazy-board-slot" data-drop-lazy-game="' + gameKey + '">' +
				'<div class="drop-lazy-loading center" style="padding:36px 16px;color:#333;">' +
				'<p class="bold" style="margin:0 0 8px;">Loading game…</p></div></div>'
			);
		}
		$panel.removeAttr('data-drop-loaded').attr('data-drop-ui-ver', '').addClass('drop-lazy-game');
		delete lazyLoading[gameKey];
	}

	function panelNeedsLazy($panel) {
		if (!$panel.length) return false;
		resetOutdatedLazyPanel($panel);
		return $panel.attr('data-drop-loaded') !== '1' && (
			$panel.hasClass('drop-lazy-game') || $panel.find('.drop-lazy-board-slot').length > 0
		);
	}

	/**
	 * @param {object} [opts]
	 * @param {boolean} [opts.silent] — background prefetch: no spinner/error UI on hidden tabs
	 */
	function lazyLoadGamePanel(tab, $panel, opts) {
		opts = opts || {};
		var silent = !!opts.silent;
		var gameKey = $panel.attr('data-drop-lazy-game') || tab;
		if (lazyLoading[gameKey]) {
			return lazyLoading[gameKey];
		}
		if ($panel.attr('data-drop-loaded') === '1') {
			return $.Deferred().resolve($panel).promise();
		}
		var $slot = $panel.children('.drop-lazy-board-slot').first();
		if (!$slot.length) {
			$slot = $panel.find('.drop-lazy-board-slot').first();
		}
		var $target = $slot.length ? $slot : $panel;
		if (!silent) {
			$target.html(
				'<div class="drop-lazy-loading center" style="padding:36px 16px;color:#333;">' +
				'<p class="bold" style="margin:0 0 8px;">Loading game…</p>' +
				(typeof DropSkelHtml === 'function' ? DropSkelHtml(220, 14) + '<br>' + DropSkelHtml(160, 14) : '') +
				'</div>'
			);
		}
		if ($slot.length) {
			$slot.attr('data-drop-lazy-game', gameKey);
		}
		lazyLoading[gameKey] = $.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: 'data=drop_game_panel&game=' + encodeURIComponent(gameKey)
		}).then(function(out) {
			var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
			if (!obj) {
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; }
			}
			if (!obj || obj.ret != 1 || !obj.html) {
				if (!silent) {
					$target.html('<div class="drop-lazy-error center bold" style="padding:40px 16px;color:#c0392b;">Failed to load game. Please retry.</div>');
				}
				delete lazyLoading[gameKey];
				return $.Deferred().reject().promise();
			}
			if (!$target.closest('body').length) {
				$slot = $panel.find('.drop-lazy-board-slot').first();
				$target = $slot.length ? $slot : $panel;
			}
			if ($panel.attr('data-drop-loaded') === '1') {
				delete lazyLoading[gameKey];
				return $panel;
			}
			return injectLazyGameHtml($target, obj.html);
		}).then(function($root) {
			delete lazyLoading[gameKey];
			return $root;
		}, function() {
			delete lazyLoading[gameKey];
			if (!silent && $panel.attr('data-drop-loaded') !== '1') {
				$target.html('<div class="drop-lazy-error center bold" style="padding:40px 16px;color:#c0392b;">Failed to load game. Please retry.</div>');
			}
			return $.Deferred().reject().promise();
		});
		return lazyLoading[gameKey];
	}

	function enqueueMultiplyPrefetch(preferFirst) {
		var ordered = MULTIPLY_PREFETCH_ORDER.slice();
		if (preferFirst && MULTIPLY_TABS[preferFirst]) {
			ordered = [preferFirst].concat(ordered.filter(function(k) { return k !== preferFirst; }));
		}
		$.each(ordered, function(_, key) {
			if (prefetchQueue.indexOf(key) !== -1) return;
			var $p = $('#' + panelId(key));
			if (!panelNeedsLazy($p) && !lazyLoading[key]) return;
			prefetchQueue.push(key);
		});
		if (preferFirst && MULTIPLY_TABS[preferFirst]) {
			var qi = prefetchQueue.indexOf(preferFirst);
			if (qi > 0) {
				prefetchQueue.splice(qi, 1);
				prefetchQueue.unshift(preferFirst);
			}
		}
		runMultiplyPrefetchQueue();
	}

	function runMultiplyPrefetchQueue() {
		if (prefetchRunning) return;
		prefetchRunning = true;
		function next() {
			while (prefetchQueue.length) {
				var key = prefetchQueue.shift();
				var $p = $('#' + panelId(key));
				if (!$p.length || $p.attr('data-drop-loaded') === '1') {
					continue;
				}
				if (lazyLoading[key] && activeTab === key) {
					lazyLoading[key].always(function() { setTimeout(next, 80); });
					return;
				}
				lazyLoadGamePanel(key, $p, { silent: activeTab !== key }).always(function() {
					setTimeout(next, 120);
				});
				return;
			}
			prefetchRunning = false;
		}
		next();
	}

	/** Warm Multiply boards in background (idle after SPA paint, or when entering Multiply). */
	function kickMultiplyPrefetch(preferFirst) {
		prefetchKickStarted = true;
		enqueueMultiplyPrefetch(preferFirst || null);
	}

	function multiplyStickyOffset() {
		var topbar = 45;
		var announce = 0;
		try {
			var cs = window.getComputedStyle(document.documentElement);
			topbar = parseFloat(cs.getPropertyValue('--drop-topbar-h')) || 45;
			announce = parseFloat(cs.getPropertyValue('--drop-announce-h')) || 0;
		} catch (e) {}
		return topbar + announce + 16;
	}

	/** Scroll How to play into view (below sticky header) after switching a Multiply game. */
	function scrollMultiplyHowtoIntoView(tab, attempt) {
		attempt = attempt || 0;
		if (!MULTIPLY_TABS[tab] || activeTab !== tab) return;
		var $panel = $('#' + panelId(tab));
		var $howto = $panel.find('.drop-howto-bar').first();
		if (!$howto.length || !$howto.offset() || !$panel.is(':visible')) {
			if (attempt < 12) {
				setTimeout(function() { scrollMultiplyHowtoIntoView(tab, attempt + 1); }, 80);
			}
			return;
		}
		var y = $howto.offset().top - multiplyStickyOffset();
		if (y < 0) y = 0;
		$('html, body').stop(true).animate({ scrollTop: y }, 220);
	}

	window.DropSwitchPageTabs = function(tab) {
		var requested = tab || 'free_play';
		tab = normalizeTab(tab);
		var pid = panelId(tab);
		var $panel = $('#' + pid);
		if (!$panel.length) {
			if (tab !== 'free_play' && $('#free_play_tab').length) {
				return DropSwitchPageTabs('free_play');
			}
			return false;
		}

		var needsLazy = panelNeedsLazy($panel);
		showTabChrome(tab, $panel);
		syncBottomNav(requested, tab);

		var changed = (activeTab !== tab);
		activeTab = tab;

		if (changed) {
			resetMultiplyBetModes();
		}

		if (MULTIPLY_TABS[tab]) {
			kickMultiplyPrefetch(tab);
		}

		if (needsLazy) {
			lazyLoadGamePanel(tab, $panel, { silent: false }).then(function() {
				var $fresh = $('#' + pid);
				if ($fresh.length && activeTab === tab) {
					showTabChrome(tab, $fresh);
					syncBottomNav(requested, tab);
					resetMultiplyBetModes();
					$(document).trigger('drop:tab-show', [tab]);
					scrollMultiplyHowtoIntoView(tab);
				}
			});
			if (MULTIPLY_TABS[tab]) {
				scrollMultiplyHowtoIntoView(tab);
			}
			return true;
		}

		if (changed) {
			$(document).trigger('drop:tab-show', [tab]);
			if (tab === 'tasks' && typeof window.DropRefreshTasksPanel === 'function') {
				window.DropRefreshTasksPanel();
			}
		}
		if (MULTIPLY_TABS[tab]) {
			scrollMultiplyHowtoIntoView(tab);
		}
		return true;
	};

	/* Entering FREE faucet or any MULTIPLY game → refresh progress + level. */
	$(document).on('drop:tab-show', function(e, tab) {
		tab = normalizeTab(tab);
		if (tab === 'free_play' || MULTIPLY_TABS[tab]) {
			DropFetchUserSnapshot(null);
		}
	});

	function tabFromHash() {
		var h = (window.location.hash || '#').replace(/^#/, '');
		if (!h) return 'free_play';
		/* Keep raw hash so DropSwitchPageTabs can sync bottom-nav (e.g. tasks vs rewards). */
		return h;
	}

	/* #deposit / #withdraw deep links (deposit.php / withdraw.php redirect here). */
	function dwModalFromHash() {
		var h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
		if (h === 'deposit') return 'myModal16';
		if (h === 'withdraw') return 'myModal15';
		return null;
	}

	function openDwModal(modalId) {
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal(modalId);
		}
	}

	function bindSpaNav() {
		var map = {
			'.free_play_link': 'free_play',
			'.double_your_btc_link': 'double_your_btc',
			'.limbo_link': 'limbo',
			'.mines_link': 'mines',
			'.tower_link': 'tower',
			'.chicken_link': 'chicken',
			'.keno_link': 'keno',
			'.sicbo_link': 'sicbo',
			'.plinko_link': 'plinko',
			'.slots_link': 'slots',
			'.baccarat_link': 'baccarat',
			'.blackjack_link': 'blackjack',
			'.wager_promotion_link': 'contests',
			'.rewards_link': 'rewards',
			'.surveys_link': 'surveys',
			'.earn_btc_link': 'earn',
			'.cashback_link': 'cashback',
			'.tasks_link': 'tasks',
			'.refer_link': 'refer',
			'.faq_link': 'faq',
			'.payouts_link': 'payouts',
			'.history_link': 'history',
			'.edit_link': 'account'
		};
		$.each(map, function(sel, tab) {
			$(document).on('click', sel, function(e) {
				e.preventDefault();
				DropSwitchPageTabs(tab);
				if (!MULTIPLY_TABS[tab]) {
					$('html, body').animate({ scrollTop: 0 }, 150);
				}
			});
		});
		$(document).on('click', '.drop_multiply_game_link', function(e) {
			e.preventDefault();
			var tab = $(this).attr('data-multiply-tab') || 'double_your_btc';
			DropSwitchPageTabs(tab);
		});
		$('#logo_span_container').on('click', function(e) {
			e.preventDefault();
			DropSwitchPageTabs('free_play');
			$('html, body').animate({ scrollTop: 0 }, 200);
		});
	}

	function syncTopbarOffset() {
		var $fixed = $('.drop-app-topbar.fixed, .large-12.fixed').first();
		if (!$fixed.length) return;
		var h = (window.innerWidth > 768) ? 45 : ($fixed.outerHeight() || 45);
		document.documentElement.style.setProperty('--drop-topbar-h', h + 'px');
		/* Keep --drop-announce-h in sync with the fixed ticker when present. */
		var $announce = $('.drop-global-announce').first();
		if ($announce.length && $announce.is(':visible')) {
			var ah = Math.round($announce.outerHeight() || 0);
			if (ah > 0) {
				document.documentElement.style.setProperty('--drop-announce-h', ah + 'px');
			}
		}
		/*
		 * Do NOT set marginTop in px here. Inline px used to wipe the initial
		 * calc(topbar + announce) right after ready/resize → content jumps up
		 * under the notification bar. CSS !important calc owns the offset.
		 */
		var el = document.getElementById('top_margin_dep_withdraw_buttons');
		if (el && el.style) {
			el.style.marginTop = '';
			el.style.paddingTop = '0';
		}
	}

	function startJackpotCountdown() {
		var $el = $('#drop_jackpot_timer');
		if (!$el.length) return;
		function msToMidnight() {
			var now = new Date();
			var end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
			return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
		}
		function tick() {
			var sec = msToMidnight();
			var h = Math.floor(sec / 3600);
			var m = Math.floor((sec % 3600) / 60);
			var s = sec % 60;
			function p(n) { return (n < 10 ? '0' : '') + n; }
			$('#drop_jp_h').text(p(h));
			$('#drop_jp_m').text(p(m));
			$('#drop_jp_s').text(p(s));
		}
		tick();
		setInterval(tick, 1000);
	}

	function canonicalizeSpaUrl() {
		if (!history.replaceState) return;
		var root = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/').replace(/\/?$/, '/');
		var hash = window.location.hash || '#';
		if (hash === '') hash = '#';
		var clean = root + (hash.charAt(0) === '#' ? hash : ('#' + hash));
		try {
			if (window.location.href !== clean) {
				history.replaceState(null, '', clean);
			}
		} catch (e) {}
	}

	$(function() {
		if (!$('#main_content .page_tabs').length) return;
		$('.page_tabs').hide().css('display', '');
		canonicalizeSpaUrl();
		bindSpaNav();
		syncTopbarOffset();
		startJackpotCountdown();
		$(window).on('resize', syncTopbarOffset);
		/* After any bet/claim that updates balance → refresh wager progress. */
		if (typeof window.dropUpdateBalance === 'function' && !window.dropUpdateBalance._wpHooked) {
			var _dropUpdateBalanceOrig = window.dropUpdateBalance;
			window.dropUpdateBalance = function(unitsOrDisplay) {
				_dropUpdateBalanceOrig(unitsOrDisplay);
				if (typeof DropScheduleWagerProgressRefresh === 'function') {
					DropScheduleWagerProgressRefresh();
				}
			};
			window.dropUpdateBalance._wpHooked = true;
		}
		var dwModal = dwModalFromHash(); // capture before tab switch rewrites the hash
		if (!DropSwitchPageTabs(tabFromHash())) {
			DropSwitchPageTabs('free_play');
		}
		if (dwModal) {
			openDwModal(dwModal);
		}
		$(window).on('hashchange', function() {
			var dw = dwModalFromHash();
			if (!DropSwitchPageTabs(tabFromHash())) {
				DropSwitchPageTabs('free_play');
			}
			if (dw) {
				openDwModal(dw);
			}
		});
		/* Background-warm Multiply boards after first paint (even from FREE). */
		function idlePrefetch() {
			if (prefetchKickStarted && MULTIPLY_TABS[activeTab]) return;
			kickMultiplyPrefetch(MULTIPLY_TABS[activeTab] ? activeTab : 'double_your_btc');
		}
		if (window.requestIdleCallback) {
			window.requestIdleCallback(idlePrefetch, { timeout: 2000 });
		} else {
			setTimeout(idlePrefetch, 900);
		}
	});
})(jQuery);
