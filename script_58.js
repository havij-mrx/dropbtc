(function($) {
	/* Do not replace head.php ajaxSetup — a second beforeSend overwrites dropAttachCsrf
	   and breaks object-data POSTs (news react, lang switch, claim_task, …). */
	if (typeof window.dropAttachCsrf !== 'function') {
		window.dropCsrfToken = function() {
			return (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) ? CSRF_HASH : '';
		};
		window.dropAttachCsrf = function(settings) {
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
			} else if (settings.data && typeof settings.data === 'object') {
				settings.data[name] = token;
			}
		};
		$.ajaxSetup({
			beforeSend: function(xhr, settings) {
				if (settings.type && settings.type.toUpperCase() === 'POST') {
					window.dropAttachCsrf(settings);
				}
			}
		});
	}

	function escapeHtml(s) {
		return String(s == null ? '' : s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	var contestLbCache = null;
	var contestLbTab = 'wagering';
	var contestLbMyStats = { wagered: '0', referral: '0', user_name: '', wager_rank: '---', referral_rank: '---' };

	function contestLbToken() {
		return (typeof TOKEN_SYMBOL !== 'undefined' && TOKEN_SYMBOL) ? TOKEN_SYMBOL : '';
	}

	function contestLbSkeletonHtml(rows) {
		rows = rows || 10;
		var html = '';
		for (var i = 0; i < rows; i++) {
			var cls = i === 0 ? 'drop-skel-jp-row drop-skel-jp-winner' : 'drop-skel-jp-row';
			html += '<div class="' + cls + '" aria-hidden="true">' +
				'<span class="drop-skel drop-skel-rank"></span>' +
				'<span class="drop-skel drop-skel-user"></span>' +
				'<span class="drop-skel drop-skel-amt"></span>' +
				'<span class="drop-skel drop-skel-amt" style="width:48px;"></span>' +
				'</div>';
		}
		return html;
	}

	function contestLbFindRank(list, userName) {
		if (!userName || !list || !list.length) return '---';
		var name = String(userName).toLowerCase();
		for (var i = 0; i < list.length; i++) {
			if (String(list[i].user_name || '').toLowerCase() === name) {
				return String(i + 1);
			}
		}
		return '---';
	}

	function renderContestLeaderboardTab() {
		var $rows = $('#daily_jackpot_leaderboard_rows');
		if (!$rows.length) return;
		var isRef = contestLbTab === 'referral';
		var list = [];
		if (contestLbCache && contestLbCache.data) {
			list = isRef
				? (contestLbCache.data.referral_contest || [])
				: (contestLbCache.data.wagering_contest || []);
		}
		var amtKey = isRef ? 'total_wagered' : 'wagered_amount';
		var amtLabel = isRef ? 'REF. WAGER' : 'WAGERED';
		var myAmt = isRef ? contestLbMyStats.referral : contestLbMyStats.wagered;
		/* Prefer server rank (works outside top 10); fall back to name match in table */
		var myRank = isRef ? contestLbMyStats.referral_rank : contestLbMyStats.wager_rank;
		if (!myRank || myRank === '---') {
			myRank = contestLbFindRank(list, contestLbMyStats.user_name);
		}
		var token = contestLbToken();

		$('#drop_contest_lb_amt_header').text(amtLabel);
		$('#drop_contest_lb_stats_label').text(amtLabel);
		$('.drop-contest-lb-tab').removeClass('is-active').attr('aria-selected', 'false');
		$('.drop-contest-lb-tab[data-contest-tab="' + contestLbTab + '"]').addClass('is-active').attr('aria-selected', 'true');

		if (!list.length) {
			$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet this week.</div>');
		} else {
			var html = '';
			for (var i = 0; i < list.length; i++) {
				var e = list[i];
				var rank = i + 1;
				var label = e.user_name_html || escapeHtml(e.user_name || '—');
				var amt = escapeHtml(e[amtKey] || '0');
				var prize = escapeHtml(e.reward || '0') + (token ? (' ' + escapeHtml(token)) : '');
				var plainName = e.user_name || '';
				var iconHtml = '';
				var nameHtml = label;
				if (typeof label === 'string') {
					var im = label.match(/^(<img\b[^>]*>|<span\b[^>]*class="[^"]*contest-bot-icon-spacer[^"]*"[^>]*><\/span>)/i);
					if (im) {
						iconHtml = im[1];
						nameHtml = label.slice(im[0].length) || escapeHtml(plainName || '—');
					}
				}
				var userCell = iconHtml + '<span class="drop-contest-lb-user-name">' + nameHtml + '</span>';
				if (rank === 1) {
					html += '<div id="leaderboard_table_winner_row" class="drop-jp-winner-row">' +
						'<div style="width:22px;float:left;text-align:center;"><i class="fa fa-trophy" aria-hidden="true"></i></div>' +
						'<div class="leaderboard_table_winner_row_columns" style="width:22px;font-size:12px;text-align:left;">' + rank + '</div>' +
						'<div class="leaderboard_table_winner_row_columns drop-contest-lb-user" style="width:120px;font-size:12px;" title="' + escapeHtml(plainName) + '">' + userCell + '</div>' +
						'<div class="leaderboard_table_winner_row_columns" style="width:74px;font-size:12px;">' + amt + '</div>' +
						'<div class="leaderboard_table_winner_row_columns" style="width:62px;font-size:11px;">' + prize + '</div>' +
						'</div>';
				} else {
					html += '<div class="drop-jp-table-row">' +
						'<div class="leaderboard_table_columns" style="width:28px;">' + rank + '</div>' +
						'<div class="leaderboard_table_columns drop-contest-lb-user" style="width:120px;" title="' + escapeHtml(plainName) + '">' + userCell + '</div>' +
						'<div class="leaderboard_table_columns" style="width:80px;">' + amt + '</div>' +
						'<div class="leaderboard_table_columns" style="width:72px;font-size:11px;">' + prize + '</div>' +
						'</div>';
				}
			}
			$rows.html(html);
		}

		$('#daily_jackpot_user_rank').text(myRank);
		$('#daily_jackpot_user_wagered').text(myAmt || '0');
		if (!isRef) {
			$('#daily_jp_user_rank').text(myRank === '---' ? '#---' : ('#' + myRank));
		}
	}

	function loadContestLeaderboard(silent) {
		var $rows = $('#daily_jackpot_leaderboard_rows');
		if ($rows.length && !silent) {
			$rows.html(contestLbSkeletonHtml(10));
			$('#daily_jackpot_user_rank').html('<span class="drop-skel drop-skel-jp-stats" style="width:36px;height:10px;"></span>');
			$('#daily_jackpot_user_wagered').html('<span class="drop-skel drop-skel-jp-stats" style="width:72px;height:10px;"></span>');
		}
		function applyPayload(obj) {
			contestLbCache = obj;
			if (obj.week_range) {
				$('#drop_contest_lb_week_range').text(obj.week_range);
			}
			if (obj.my_wager_rank != null) {
				contestLbMyStats.wager_rank = String(obj.my_wager_rank);
			}
			if (obj.my_referral_rank != null) {
				contestLbMyStats.referral_rank = String(obj.my_referral_rank);
			}
			renderContestLeaderboardTab();
		}
		function fail() {
			if ($rows.length && !silent) {
				$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load contest leaderboard.</div>');
				$('#daily_jackpot_user_rank').text('---');
				$('#daily_jackpot_user_wagered').text('0');
			}
		}
		function fetchBoard() {
			$.ajax({
				url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
				type: 'POST',
				data: 'data=contest_data&week_offset=0',
				success: function(out) {
					var obj;
					try { obj = JSON.parse(out); } catch (err) { obj = null; }
					if (!obj || obj.ret != 1) {
						fail();
						return;
					}
					applyPayload(obj);
				},
				error: fail
			});
		}
		if (typeof DropFetchUserSnapshot === 'function') {
			DropFetchUserSnapshot(function(snap) {
				if (snap) {
					contestLbMyStats.wagered = snap.wagered_this_week_display || '0';
					contestLbMyStats.referral = snap.referral_wagered_this_week_display || '0';
					contestLbMyStats.user_name = snap.user_name || '';
				}
				fetchBoard();
			});
		} else {
			fetchBoard();
		}
	}

	function renderDailyMaxwinWinners(obj) {
		var $rows = $('#daily_jackpot_winners_rows');
		if (!$rows.length) return;
		var list = (obj && obj.data) ? obj.data : [];
		var day = (obj && obj.contest_date) ? String(obj.contest_date) : '';
		var settled = obj && parseInt(obj.settled, 10) === 1;
		var $dayLabel = $('#drop_maxwin_day_label');
		if ($dayLabel.length) {
			if (day) {
				$dayLabel.text(day + ' UTC' + (settled ? ' · Settled' : ' · Live'));
			} else {
				$dayLabel.text('');
			}
		}
		if (!list.length) {
			$rows.html('<div class="drop-jp-table-row" style="padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet today.</div>');
			return;
		}
		var html = '';
		for (var i = 0; i < list.length; i++) {
			var e = list[i];
			if (!e.user_id || parseInt(e.user_id, 10) <= 0) continue;
			var plainName = e.user_name || e.user_id || '—';
			var label = e.user_name_html || escapeHtml(plainName);
			var rank = e.rank ? String(e.rank) : '1';
			var prize = escapeHtml(e.prize || '0');
			var winAmt = escapeHtml(e.win_amount || '0');
			var gameId = parseInt(e.game_id, 10) || 0;
			var clickable = gameId > 0;
			html += '<div class="drop-jp-table-row' + (clickable ? ' is-clickable' : '') + '"' +
				(clickable ? (' data-game-id="' + gameId + '" title="View bet / Provably Fair"') : '') + '>' +
				'<div class="leaderboard_table_columns" style="width:28px;">' + escapeHtml(rank) + '</div>' +
				'<div class="leaderboard_table_columns drop-maxwin-user" style="width:120px;" title="' + escapeHtml(plainName) + '">' + label + '</div>' +
				'<div class="leaderboard_table_columns" style="width:110px;">' + winAmt + '</div>' +
				'<div class="leaderboard_table_columns" style="width:100px;">' + prize + '</div>' +
				'</div>';
		}
		if (!html) {
			html = '<div class="drop-jp-table-row" style="padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet today.</div>';
		}
		$rows.html(html);
	}

	$(document).on('click', '#daily_jackpot_winners_rows .drop-jp-table-row.is-clickable', function() {
		var gameId = parseInt($(this).attr('data-game-id'), 10) || 0;
		if (!gameId) return;
		if (typeof window.show_bet_info === 'function') {
			window.show_bet_info(gameId);
		} else if (typeof BASE_URL !== 'undefined') {
			window.open(BASE_URL + 'provably_fair.php?game_id=' + gameId, '_blank', 'noopener');
		}
	});

	function loadDailyMaxwinWinners(force) {
		var $rows = $('#daily_jackpot_winners_rows');
		if (!$rows.length) return;
		if (!force && $rows.data('loaded') === 1) return;
		$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Loading…</div>');
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: 'data=daily_maxwin_winners',
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (err) { obj = null; }
				if (!obj || obj.ret != 1) {
					$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load winners.</div>');
					$rows.data('loaded', 0);
					return;
				}
				renderDailyMaxwinWinners(obj);
				$rows.data('loaded', 1);
			},
			error: function() {
				$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load winners.</div>');
				$rows.data('loaded', 0);
			}
		});
	}

	/* Deposit / Withdraw: mở không có lớp phủ (backdrop). */
	var NO_BACKDROP_MODALS = { myModal15: 1, myModal16: 1 };

	function dropRevealTopPx() {
		var topbar = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--drop-topbar-h'), 10) || 45;
		var announce = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--drop-announce-h'), 10) || 0;
		return topbar + announce + 20;
	}

	function openReveal(id) {
		var $modal = $('#' + id);
		if (!$modal.length) return;
		/* Close others instantly */
		$('.reveal-modal').not($modal).stop(true, true)
			.removeClass('open drop-reveal-closing')
			.hide()
			.css({ opacity: '', top: '', display: '' });
		var $bg = $('.reveal-modal-bg').first();
		if (!$bg.length) {
			$bg = $('<div class="reveal-modal-bg"></div>').appendTo('body');
		}
		if (NO_BACKDROP_MODALS[id]) {
			$('.reveal-modal-bg').removeClass('open').hide();
		} else {
			$('.reveal-modal-bg').not($bg).removeClass('open').hide();
			$bg.addClass('open').stop(true).css({ display: 'block', opacity: 0 }).animate({ opacity: 1 }, 200);
		}

		var topEnd = dropRevealTopPx();
		var topStart = Math.max(0, topEnd - 56);
		var openDisplay = $modal.hasClass('drop-games-modal') ? 'flex' : 'block';
		$modal.stop(true, true)
			.removeClass('drop-reveal-closing')
			.addClass('open')
			.css({
				display: openDisplay,
				visibility: 'visible',
				opacity: 0,
				top: topStart + 'px',
				left: '50%',
				right: 'auto',
				bottom: 'auto',
				margin: 0,
				transform: 'translateX(-50%)',
				'-webkit-transform': 'translateX(-50%)'
			})
			.animate({ opacity: 1, top: topEnd }, 360, 'swing');

		if (id === 'daily_jackpot_leaderboard_modal') {
			contestLbTab = 'wagering';
			loadContestLeaderboard();
		}
		if (id === 'daily_jackpot_winners_modal') {
			loadDailyMaxwinWinners(true);
		}
	}

	function closeReveal() {
		var wasDeposit = $('#myModal16').hasClass('open');
		var $open = $('.reveal-modal.open');
		var $bg = $('.reveal-modal-bg.open');
		$bg.stop(true).animate({ opacity: 0 }, 180, function() {
			$bg.removeClass('open').hide().css({ opacity: '' });
		});
		if (!$open.length) {
			$('.reveal-modal').stop(true, true).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '', display: '' });
			if (wasDeposit) dropCheckDeposit({ silent: true });
			return;
		}
		var topEnd = dropRevealTopPx();
		var topStart = Math.max(0, topEnd - 56);
		$open.addClass('drop-reveal-closing').stop(true).animate(
			{ opacity: 0, top: topStart },
			240,
			'swing',
			function() {
				$(this).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '', display: '' });
			}
		);
		if (wasDeposit) dropCheckDeposit({ silent: true });
	}

	/* Exposed for spa_nav.js.php (#deposit / #withdraw deep links). */
	window.DropOpenReveal = openReveal;
	window.DropCloseReveal = closeReveal;

	/*
	 * Foundation 4 Reveal (compressed_bottom3.js) also binds [data-reveal-id].
	 * Its fadeAndPop + toggle_bg fight our fixed modals → no slide, backdrop toggled off.
	 * Disable all Foundation reveal handlers; DropOpenReveal owns open/close.
	 */
	$(document).off('.fndtn.reveal');
	$('body').off('keyup.reveal');

	$(document).on('click.dropRevealOpen', '[data-reveal-id]', function(e) {
		e.preventDefault();
		e.stopImmediatePropagation();
		var id = $(this).attr('data-reveal-id');
		if (id) window.DropOpenReveal(id);
	});

	$(document).on('keydown.dropRevealOpen', '[data-reveal-id]', function(e) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			e.stopImmediatePropagation();
			var id = $(this).attr('data-reveal-id');
			if (id) window.DropOpenReveal(id);
		}
	});

	$(document).on('keydown.dropRevealEsc', function(e) {
		if (e.key === 'Escape' || e.keyCode === 27) {
			if ($('.reveal-modal.open').length) closeReveal();
		}
	});

	/* Dismissible promo / gift / slider banners — persist via localStorage. */
	(function () {
		var api = window.DropBannerDismiss || {};
		api.storageKey = api.storageKey || function (name) {
			return 'drop_banner_dismiss_' + String(name || '');
		};
		api.isDismissed = api.isDismissed || function (name, version) {
			try {
				if (!window.localStorage) return false;
				var stored = localStorage.getItem(this.storageKey(name));
				if (stored == null || stored === '') return false;
				if (version != null && String(version) !== '') {
					return stored === String(version);
				}
				return stored === '1' || !!stored;
			} catch (e) {
				return false;
			}
		};
		api.dismiss = api.dismiss || function (name, version) {
			try {
				if (!window.localStorage) return;
				localStorage.setItem(this.storageKey(name), (version != null && String(version) !== '') ? String(version) : '1');
			} catch (e2) {}
		};
		api.hideEl = function (el) {
			if (!el) return;
			if (window.jQuery && el.id === 'drop_daily_jackpot') {
				window.jQuery(el).slideUp(200);
			} else {
				el.style.display = 'none';
			}
		};
		api.applyAll = function () {
			var nodes = document.querySelectorAll('[data-drop-dismiss]');
			for (var i = 0; i < nodes.length; i++) {
				var el = nodes[i];
				var name = el.getAttribute('data-drop-dismiss') || '';
				if (!name) continue;
				var ver = el.getAttribute('data-drop-dismiss-version');
				if (this.isDismissed(name, ver)) {
					el.style.display = 'none';
				}
			}
		};
		api.bind = function () {
			var self = this;
			self.applyAll();
			$(document).off('click.dropBannerDismiss').on('click.dropBannerDismiss', '[data-drop-dismiss] .drop-bar-dismiss, #drop_close_daily_jackpot', function (e) {
				e.preventDefault();
				e.stopPropagation();
				var $host = $(this).closest('[data-drop-dismiss]');
				if (!$host.length) return;
				var el = $host.get(0);
				var name = el.getAttribute('data-drop-dismiss') || '';
				var ver = el.getAttribute('data-drop-dismiss-version');
				self.dismiss(name, ver);
				self.hideEl(el);
			});
		};
		window.DropBannerDismiss = api;
		window.DropBannerDismiss.bind();
	})();

	$(document).on('click.dropRevealClose', '.close-reveal-modal, .reveal-modal-bg', function(e) {
		e.preventDefault();
		e.stopImmediatePropagation();
		closeReveal();
	});

	/* Deposit / Withdraw không có backdrop: click ra ngoài modal vẫn đóng. */
	$(document).on('mousedown', function(e) {
		var $open = $('#myModal15.open, #myModal16.open');
		if (!$open.length) return;
		if ($(e.target).closest('.reveal-modal, [data-reveal-id]').length) return;
		closeReveal();
	});

	/* ---- Deposit check (RollNest-style, no page reload) ---- */
	var dropDepositCheckBusy = false;
	var dropDepositCheckLastSilent = 0;
	var DROP_DEPOSIT_SILENT_COOLDOWN_MS = 30000;
	var dropDepositTurnstileId = null;
	var dropDepositTurnstileLoading = false;

	function dropEnsureTurnstileScript(cb) {
		if (typeof turnstile !== 'undefined') {
			if (cb) cb();
			return;
		}
		if (dropDepositTurnstileLoading) {
			var tries = 0;
			var t = setInterval(function() {
				tries++;
				if (typeof turnstile !== 'undefined' || tries > 40) {
					clearInterval(t);
					if (cb) cb();
				}
			}, 100);
			return;
		}
		dropDepositTurnstileLoading = true;
		var s = document.createElement('script');
		s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
		s.async = true;
		s.defer = true;
		s.onload = function() { dropDepositTurnstileLoading = false; if (cb) cb(); };
		s.onerror = function() { dropDepositTurnstileLoading = false; if (cb) cb(); };
		document.head.appendChild(s);
	}

	function dropResetDepositTurnstile() {
		if (dropDepositTurnstileId !== null && typeof turnstile !== 'undefined') {
			try { turnstile.reset(dropDepositTurnstileId); } catch (e) {}
		}
	}

	function dropRenderDepositTurnstile() {
		var sitekey = $('#myModal16').attr('data-cf-sitekey') || '';
		var el = document.getElementById('drop_deposit_update_turnstile');
		if (!sitekey || !el) return;
		dropEnsureTurnstileScript(function() {
			if (typeof turnstile === 'undefined') return;
			if (dropDepositTurnstileId !== null) {
				dropResetDepositTurnstile();
				return;
			}
			try {
				dropDepositTurnstileId = turnstile.render('#drop_deposit_update_turnstile', { sitekey: sitekey });
			} catch (e) {}
		});
	}

	function dropGetDepositTurnstileToken() {
		if (dropDepositTurnstileId === null || typeof turnstile === 'undefined') return '';
		try { return turnstile.getResponse(dropDepositTurnstileId) || ''; } catch (e) { return ''; }
	}

	function dropShowDepositMainPanel() {
		$('#drop_deposit_update_panel').hide();
		$('#drop_deposit_main_panel').show();
	}

	function dropShowDepositUpdatePanel() {
		$('#drop_deposit_main_panel').hide();
		$('#drop_deposit_update_panel').show();
		$('#drop_deposit_update_txid').val('');
		dropRenderDepositTurnstile();
	}

	function dropCheckDeposit(opts) {
		opts = opts || {};
		var silent = !!opts.silent;
		var $btn = opts.$btn || null;
		var now = Date.now();
		if (silent && dropDepositCheckLastSilent && (now - dropDepositCheckLastSilent) < DROP_DEPOSIT_SILENT_COOLDOWN_MS) {
			return;
		}
		if (dropDepositCheckBusy) return;
		dropDepositCheckBusy = true;
		if ($btn && $btn.length) $btn.prop('disabled', true);
		$.ajax({
			url: (typeof window.dropLoadUrl === 'function') ? window.dropLoadUrl() : (BASE_URL + 'load.php'),
			type: 'POST',
			data: (typeof window.dropWithCsrfQuery === 'function')
				? window.dropWithCsrfQuery('data=deposit_transactions')
				: 'data=deposit_transactions',
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) { obj = {}; }
				}
				if (obj.ret == 1) {
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') {
						dropUpdateBalance(obj.balance);
					}
					dropShowAlert(obj.mes || 'Deposit credited!', 'success');
				} else if (!silent) {
					dropShowAlert((obj && obj.mes) ? obj.mes : 'No new deposits yet.', 'success');
				}
				if (silent) dropDepositCheckLastSilent = Date.now();
			},
			error: function(xhr) {
				if (!silent) {
					var msg = 'Could not check deposits. Try again.';
					if (xhr && xhr.status === 403) msg = 'Session expired. Please refresh the page and try again.';
					dropShowAlert(msg, 'error');
				}
			},
			complete: function() {
				dropDepositCheckBusy = false;
				if ($btn && $btn.length) $btn.prop('disabled', false);
			}
		});
	}
	window.dropCheckDeposit = dropCheckDeposit;

	var dropDepositPollTimer = null;
	function dropDepositPollStart() {
		if (dropDepositPollTimer) return;
		dropCheckDeposit({ silent: true });
		dropDepositPollTimer = setInterval(function() {
			if (!$('#myModal16').hasClass('open')) {
				dropDepositPollStop();
				return;
			}
			dropCheckDeposit({ silent: true });
		}, DROP_DEPOSIT_SILENT_COOLDOWN_MS);
	}
	function dropDepositPollStop() {
		if (dropDepositPollTimer) {
			clearInterval(dropDepositPollTimer);
			dropDepositPollTimer = null;
		}
	}
	$(document).on('click', 'a[data-reveal-id="myModal16"], #deposit_modal_link, .js_open_deposit', function() {
		setTimeout(dropDepositPollStart, 400);
	});
	$(document).on('opened.fndtn.reveal', '#myModal16', function() {
		dropDepositPollStart();
	});
	$(document).on('closed.fndtn.reveal', '#myModal16', function() {
		dropDepositPollStop();
	});

	$(document).on('click', '#copy_deposit_address_btn', function() {
		var $addrEl = $('#main_deposit_address');
		var addr = ($addrEl.is('input, textarea') ? $addrEl.val() : $addrEl.text()).trim();
		if (!addr || addr === 'Generating address...') {
			dropShowAlert('Deposit address not available yet.', 'error');
			return;
		}
		function afterCopy() {
			dropShowAlert('Address copied!', 'success');
			$.ajax({
				url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'),
				type: 'POST',
				data: (typeof window.dropWithCsrfQuery === 'function')
					? window.dropWithCsrfQuery('action=update_last_copied')
					: 'action=update_last_copied',
				error: function(){},
				success: function(){}
			});
			dropCheckDeposit({ silent: true });
		}
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(addr).then(afterCopy).catch(afterCopy);
		} else {
			var $tmp = $('<textarea>').val(addr).appendTo('body').select();
			document.execCommand('copy');
			$tmp.remove();
			afterCopy();
		}
	});

	$(document).on('click', '#drop_deposit_open_update', function() {
		dropShowDepositUpdatePanel();
	});

	$(document).on('click', '#drop_deposit_update_back', function() {
		dropShowDepositMainPanel();
	});

	$(document).on('click', '#drop_deposit_update_submit', function() {
		var txid = $.trim($('#drop_deposit_update_txid').val() || '');
		if (!txid) {
			dropShowAlert('Please enter transaction TxID.', 'error');
			return;
		}
		var captchaToken = dropGetDepositTurnstileToken();
		if (!captchaToken) {
			dropShowAlert('Please complete the captcha.', 'error');
			dropRenderDepositTurnstile();
			return;
		}
		var $btn = $(this);
		var original = $btn.text();
		$btn.prop('disabled', true).text('PLEASE WAIT...');
		var depQs = 'action=update_deposit_transaction'
			+ '&txid=' + encodeURIComponent(txid)
			+ '&captcha_provider=turnstile'
			+ '&cf-turnstile-response=' + encodeURIComponent(captchaToken);
		$.ajax({
			url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'),
			type: 'POST',
			data: (typeof window.dropWithCsrfQuery === 'function') ? window.dropWithCsrfQuery(depQs) : depQs,
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) { obj = { ret: 0, mes: 'Invalid server response.' }; }
				}
				if (obj.ret == 1) {
					dropShowAlert(obj.mes || 'Deposit updated!', 'success');
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') {
						dropUpdateBalance(obj.balance);
					}
					dropShowDepositMainPanel();
					closeReveal();
				} else {
					dropShowAlert(obj.mes || 'Update deposit failed.', 'error');
					dropResetDepositTurnstile();
				}
			},
			error: function(xhr) {
				var msg = 'Request timed out. Please try again.';
				if (xhr && xhr.status === 403) {
					msg = 'Session expired. Please refresh the page and try again.';
				}
				dropShowAlert(msg, 'error');
				dropResetDepositTurnstile();
			},
			complete: function() {
				$btn.prop('disabled', false).text(original);
			}
		});
	});

	function dropWithdrawAddrPlaceholder(net) {
		net = (net || 'BSC').toUpperCase();
		if (net === 'SEGWIT') return 'bc1…';
		if (net === 'LEGACY') return '1… / 3…';
		return '0x…';
	}
	function dropApplyWithdrawNetworkUi(opts) {
		opts = opts || {};
		var $net = $('#drop_withdraw_network');
		if (!$net.length) return;
		var net = ($net.val() || 'BSC').toUpperCase();
		if (!$net.val()) {
			$net.val('BSC');
			net = 'BSC';
		}
		var $addr = $('#withdrawal_address');
		$addr.attr('placeholder', dropWithdrawAddrPlaceholder(net));
		if (opts.clearMismatch) {
			var v = ($addr.val() || '').toString().trim();
			if (v !== '') {
				var ok = false;
				if (net === 'BSC') ok = /^0x[a-fA-F0-9]{40}$/.test(v);
				else if (net === 'SEGWIT') ok = /^bc1[a-z0-9]{25,90}$/i.test(v);
				else if (net === 'LEGACY') ok = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(v);
				if (!ok) $addr.val('');
			}
		}
	}
	$(document).on('change', '#drop_withdraw_network', function() {
		dropApplyWithdrawNetworkUi({ clearMismatch: true });
	});

	/* Reset deposit panel when opening deposit modal. */
	var _dropOpenRevealOrig = openReveal;
	openReveal = function(id) {
		if (id === 'myModal16') dropShowDepositMainPanel();
		if (id === 'myModal15') {
			if (!$('#drop_withdraw_network').val()) {
				$('#drop_withdraw_network').val('BSC');
			}
			dropApplyWithdrawNetworkUi();
			/* Strip browser email autofill from wallet address field. */
			var $addr = $('#withdrawal_address');
			var $amt = $('#withdrawal_amount');
			var clearAutofill = function() {
				var v = ($addr.val() || '').toString().trim();
				if (v.indexOf('@') !== -1) {
					$addr.val('');
				}
				$addr.attr('readonly', 'readonly');
				$amt.attr('readonly', 'readonly');
			};
			clearAutofill();
			setTimeout(clearAutofill, 50);
			setTimeout(clearAutofill, 300);
			setTimeout(function() { dropApplyWithdrawNetworkUi(); }, 50);
		}
		_dropOpenRevealOrig(id);
	};
	window.DropOpenReveal = openReveal;

	function dropFormatAmount8(n) {
		var x = parseFloat(n);
		if (isNaN(x) || x < 0) x = 0;
		return x.toFixed(8);
	}

	function dropUpdateWithdrawDeducted() {
		var fee = parseFloat($('#myModal15').data('withdraw-fee')) || 0;
		var amt = parseFloat($('#withdrawal_amount').val());
		var deducted = (!isNaN(amt) && amt > 0) ? amt : fee;
		$('#withdraw_total_deducted').text(dropFormatAmount8(deducted));
	}

	$(document).on('input change', '#withdrawal_amount', dropUpdateWithdrawDeducted);

	$(document).on('click', '#drop_withdraw_all_btn', function(e) {
		e.preventDefault();
		var bal = parseFloat($('#myModal15').data('withdraw-balance')) || 0;
		$('#withdrawal_amount').val(dropFormatAmount8(bal));
		dropUpdateWithdrawDeducted();
	});

	$(document).on('click', '#process_withdraw_button', function() {
		var amount = $('#withdrawal_amount').val();
		var address = $('#withdrawal_address').val();
		var $btn = $(this);
		$btn.prop('disabled', true);
		$('#withdraw_message').hide();
		var net = ($('#drop_withdraw_network').val() || '').toUpperCase();
		var payload = 'action=withdraw'
			+ '&withdrawal_amount=' + encodeURIComponent(amount)
			+ '&withdrawal_address=' + encodeURIComponent(address)
			+ '&network=' + encodeURIComponent(net);
		$.ajax({
			url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'),
			type: 'POST',
			data: (typeof window.dropWithCsrfQuery === 'function') ? window.dropWithCsrfQuery(payload) : payload,
			success: function(out) {
				var obj;
				try {
					var cleaned = String(out || '').replace(/^\uFEFF/, '');
					var brace = cleaned.indexOf('{');
					if (brace > 0) cleaned = cleaned.slice(brace);
					obj = JSON.parse(cleaned);
				} catch (e) {
					dropShowAlert('Invalid server response.', 'error');
					return;
				}
				if (obj.ret == 1) {
					dropShowAlert(obj.mes || 'Withdrawal submitted.', 'success');
					closeReveal();
					if (obj.balance !== undefined) {
						dropUpdateBalance(obj.balance);
						if (typeof formatTokenAmount === 'function') {
							$('#myModal15').data('withdraw-balance', formatTokenAmount(obj.balance));
						}
					}
				} else {
					$('#withdraw_message').css('color', '#c0392b').text(obj.mes || 'Withdrawal failed.').show();
				}
			},
			error: function(xhr) {
				var msg = 'Request timed out. Please try again.';
				if (xhr && xhr.status === 403) {
					msg = 'Session expired. Please refresh the page and try again.';
				}
				dropShowAlert(msg, 'error');
			},
			complete: function() {
				$btn.prop('disabled', false);
			}
		});
	});

	$(document).on('click', '.drop-contest-lb-tab', function() {
		var tab = $(this).data('contest-tab');
		if (!tab || tab === contestLbTab) return;
		contestLbTab = tab;
		if (contestLbCache) {
			renderContestLeaderboardTab();
		} else {
			loadContestLeaderboard();
		}
	});

	$(document).on('click', '#daily_jackpot_leaderboard_modal .wager_promotion_link', function() {
		closeReveal();
	});

	/* Prefetch weekly wagering rank for the contest banner. */
	$(function() {
		dropApplyWithdrawNetworkUi();
		if ($('#drop_daily_jackpot').length) {
			loadContestLeaderboard(true);
		}
	});

})(jQuery);
