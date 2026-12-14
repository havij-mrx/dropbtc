(function($) {
	var secondsLeft = 14016;
	var msgUser = "USER";
	var msgAmountWon = "AMOUNT WON";
	var msgWagered = "WAGERED";
	var msgRefWagered = "REF. WAGERED";
	var msgEmptyWeek = "No entries yet this week.";
	var msgEmptyRound = "No winner data for this round.";
	var msgNoData = "No contest data available.";
	var msgLoadMore = "Load more";
	var msgPrevTitleTpl = "CONTEST {RANGE} WINNERS";
	var contestPreviewRows = 10;

	function renderCountdown() {
		var s = Math.max(0, secondsLeft);
		$('#cd_days').text(Math.floor(s / 86400));
		$('#cd_hours').text(Math.floor((s % 86400) / 3600));
		$('#cd_minutes').text(Math.floor((s % 3600) / 60));
		$('#cd_seconds').text(s % 60);
	}
	renderCountdown();
	setInterval(function() { if (secondsLeft > 0) { secondsLeft--; renderCountdown(); } }, 1000);

	function rankClass(i) {
		if (i === 0) return 'wager_rank_1';
		if (i === 1 || i === 2) return 'wager_rank_2_3';
		if (i === 3 || i === 4 || i === 5) return 'wager_rank_4_5_6';
		return 'wager_rank_7_8_9_10';
	}

	function contestSkeletonHtml(rows) {
		rows = rows || 10;
		var html = '';
		for (var i = 0; i < rows; i++) {
			html += '<div class="drop-skel-contest-row" aria-hidden="true">' +
				'<span class="drop-skel drop-skel-rank"></span>' +
				'<span class="drop-skel drop-skel-user"></span>' +
				'<span class="drop-skel drop-skel-amt"></span>' +
				'<span class="drop-skel drop-skel-prize"></span>' +
				'</div>';
		}
		return html;
	}

	function winnersSkeletonHtml(wagerLabel) {
		var header = '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2">' +
			'<div class="font_bold large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">#</div>' +
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_second_cell gold">' + msgUser + '</div>' +
			'<div class="font_bold large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell gold">' + msgAmountWon + '</div>' +
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">' + wagerLabel + '</div>' +
			'</div>';
		return header + contestSkeletonHtml(5);
	}

	function contestUserParts(e) {
		var plain = (e && e.user_name) ? String(e.user_name) : '';
		var raw = (e && e.user_name_html) ? String(e.user_name_html) : '';
		var icon = '';
		var name = plain || '—';
		if (raw) {
			var m = raw.match(/^(<img\b[^>]*>|<span\b[^>]*class="[^"]*contest-bot-icon-spacer[^"]*"[^>]*><\/span>)/i);
			if (m) {
				icon = m[1];
				name = raw.slice(m[0].length) || name;
			} else {
				name = raw;
			}
		}
		return {
			plain: plain,
			icon: icon,
			name: name,
			titleAttr: plain ? (' title="' + plain.replace(/"/g, '&quot;') + '"') : ''
		};
	}

	function contestMoreClass(i) {
		return i >= contestPreviewRows ? ' drop-contest-more-hidden' : '';
	}
	function contestLoadMoreBtn(total) {
		if (!total || total <= contestPreviewRows) return '';
		return '<div class="drop-contest-load-more-wrap">' +
			'<button type="button" class="drop-contest-load-more drop-button drop-button--raised drop-button--secondary">' + msgLoadMore + '</button>' +
			'</div>';
	}

	function leaderboardHtml(list, wagerKey) {
		if (!list || list.length === 0) {
			return '<div class="contest_empty_row">' + msgEmptyWeek + '</div>';
		}
		var html = '';
		for (var i = 0; i < list.length; i++) {
			var e = list[i];
			var rc = rankClass(i);
			var u = contestUserParts(e);
			html += '<div class="large-12 small-12 columns center ' + rc + '_container' + contestMoreClass(i) + '">' +
				'<div class="large-1 small-1 columns center wager_table_cell ' + rc + ' lottery_winner_table_first_last_cell"><p class="wager_rank">' + (i + 1) + '</p></div>' +
				'<div class="large-11 small-11 columns"><div class="row">' +
				'<div class="large-4 small-4 columns wager_table_cell ' + rc + ' contest-user-cell lottery_winner_table_second_cell"' + u.titleAttr + '>' +
				u.icon + '<span class="contest-user-name">' + u.name + '</span></div>' +
				'<div class="large-4 small-4 columns center wager_table_cell ' + rc + ' lottery_winner_table_second_cell">' + e[wagerKey] + '</div>' +
				'<div class="large-4 small-4 columns center wager_table_cell ' + rc + ' lottery_winner_table_first_last_cell">' + e.reward + ' ' + TOKEN_SYMBOL + '</div>' +
				'</div></div></div>';
		}
		return html + contestLoadMoreBtn(list.length);
	}

	function winnersHtml(list, wagerKey, wagerLabel) {
		var header = '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2">' +
			'<div class="font_bold large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">#</div>' +
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_second_cell gold">' + msgUser + '</div>' +
			'<div class="font_bold large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell gold">' + msgAmountWon + '</div>' +
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">' + wagerLabel + '</div>' +
			'</div>';
		if (!list || list.length === 0) {
			return header + '<div class="contest_empty_row">' + msgEmptyRound + '</div>';
		}
		var html = header;
		for (var i = 0; i < list.length; i++) {
			var e = list[i];
			var u = contestUserParts(e);
			html += '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2' + contestMoreClass(i) + '">' +
				'<div class="large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell">' + (i + 1) + '</div>' +
				'<div class="large-4 small-4 columns lottery_winner_table_box lottery_winner_table_second_cell contest-user-cell"' + u.titleAttr + '>' +
				u.icon + '<span class="contest-user-name">' + u.name + '</span></div>' +
				'<div class="large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell">' + e.reward + ' ' + TOKEN_SYMBOL + '</div>' +
				'<div class="large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell">' + e[wagerKey] + '</div>' +
				'</div>';
		}
		return html + contestLoadMoreBtn(list.length);
	}

	function loadContest(weekOffset, done) {
		$.ajax({
			url: BASE_URL + 'load.php',
			type: 'POST',
			data: 'data=contest_data&week_offset=' + encodeURIComponent(weekOffset),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { if (done) done(null); return; }
				if (done) done(obj.ret == 1 ? obj : null);
			},
			error: function() { if (done) done(null); }
		});
	}

	var prevOffset = 1;
	var archiveRequestId = 0;
	function setPrevRoundTitle(range) {
		var title = String(msgPrevTitleTpl).replace('{RANGE}', range || '');
		$('#prev_contest_round_title').text(title.replace(/\s+/g, ' ').trim());
	}
	function loadPrevWinners() {
		var requestId = ++archiveRequestId;
		$('#newer_wagering_contest_winners_link').prop('disabled', prevOffset <= 1);
		setPrevRoundTitle('');
		$('#contest_winner_table_user_list').html(winnersSkeletonHtml(msgWagered));
		$('#contest_winner_table_referrer_list').html(winnersSkeletonHtml(msgRefWagered));
		loadContest(prevOffset, function(obj) {
			if (requestId !== archiveRequestId) return;
			var data = obj && obj.data || {};
			setPrevRoundTitle(obj && obj.week_range);
			$('#contest_winner_table_user_list').html(winnersHtml(data.wagering_contest, 'wagered_amount', msgWagered));
			$('#contest_winner_table_referrer_list').html(winnersHtml(data.referral_contest, 'total_wagered', msgRefWagered));
		});
	}

	function refreshContestsTab() {
		if (!$('#wager_promotion_tab').length) return;
		prevOffset = 1;
		var personalSel = '#personal_wager_for_contest, #ref_wager_for_contest';
		if (typeof DropSetSkel === 'function') {
			DropSetSkel(personalSel, 88, 14);
		}
		$('#wager_promotion_wager_contest, #wager_promotion_ref_contest').html(contestSkeletonHtml(10));
		if (typeof DropFetchUserSnapshot === 'function') {
			DropFetchUserSnapshot(function(obj) {
				if (!obj) {
					if (typeof DropRestoreSkel === 'function') DropRestoreSkel(personalSel);
					return;
				}
				$(personalSel).removeData('drop-prev-html');
				$('#personal_wager_for_contest').text(obj.wagered_this_week_display || '0');
				$('#ref_wager_for_contest').text(obj.referral_wagered_this_week_display || '0');
			});
		}
		loadContest(0, function(obj) {
			if (!obj) {
				$('#wager_promotion_wager_contest, #wager_promotion_ref_contest').html('<div class="contest_empty_row">' + msgNoData + '</div>');
				return;
			}
			$('#contest_week_range').text(obj.week_range || '');
			$('#wager_promotion_wager_contest').html(leaderboardHtml(obj.data.wagering_contest, 'wagered_amount'));
			$('#wager_promotion_ref_contest').html(leaderboardHtml(obj.data.referral_contest, 'total_wagered'));
		});
		loadPrevWinners();
	}

	$('#older_wagering_contest_winners_link').on('click', function() { prevOffset++; loadPrevWinners(); });
	$('#newer_wagering_contest_winners_link').on('click', function() {
		if (prevOffset > 1) { prevOffset--; loadPrevWinners(); }
	});

	function switchContestLiveTab(tab) {
		var isWager = tab === 'wager';
		$('#drop_contest_live_subtabs .drop-faucet-subtab').removeClass('active');
		$(isWager ? '#contest_live_tab_wager' : '#contest_live_tab_referral').addClass('active');
		$('#contest_live_panel_wager').toggle(isWager);
		$('#contest_live_panel_referral').toggle(!isWager);
	}
	$('#drop_contest_live_subtabs').on('click', '.drop-faucet-subtab', function() {
		switchContestLiveTab($(this).data('contest-tab') === 'referral' ? 'referral' : 'wager');
	});

	$('#wager_promotion_tab').on('click', '.drop-contest-load-more', function() {
		var $host = $(this).closest('#wager_promotion_wager_contest, #wager_promotion_ref_contest, #contest_winner_table_user_list, #contest_winner_table_referrer_list');
		if (!$host.length) {
			$host = $(this).closest('.contest_live_panel, #contest_winner_table_user_list, #contest_winner_table_referrer_list');
		}
		$host.find('.drop-contest-more-hidden').removeClass('drop-contest-more-hidden');
		$(this).closest('.drop-contest-load-more-wrap').remove();
	});

	$('#drop_contest_prev_subtabs').on('click', '.drop-faucet-subtab', function() {
		$('#drop_contest_prev_subtabs .drop-faucet-subtab').removeClass('active');
		$(this).addClass('active');
		var isWager = this.id === 'contest_winner_table_user';
		$('#contest_winner_table_user_list').toggle(isWager);
		$('#contest_winner_table_referrer_list').toggle(!isWager);
	});

	$(document).on('drop:tab-show', function(e, tab) {
		if (tab === 'contests') refreshContestsTab();
	});
})(jQuery);
