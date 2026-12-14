(function($) {
	var usersPage = 1;
	var usersTotalPages = 1;
	var usersSort = 'registered_time';
	var usersOrder = 'DESC';
	var histPage = 1;
	var histTotalPages = 1;
	var sharePage = 1;
	var sharePages = 1;
	var referralsLoaded = false;
	var overviewHistLoaded = false;

	var msg = {
		loading: "Loading…",
		pageOf: "Page {PAGE} of {TOTAL}",
		noHistory: "No claim history yet.",
		shareEmpty: "No shared commissions yet.",
		noReferrals: "No referred users yet. Share your link to start earning!",
		failLoad: "Failed to load.",
		chartEmpty: "No claimed commissions in the last 30 days.",
		chartUnable: "Unable to load.",
		chartLegend: "Last 30 days · <strong>{DAYS}<\/strong> {DAY_LABEL} with claims · hover a bar for full amount",
		day: "day",
		days: "days",
		chartAria: "Earnings by date, last 30 days",
		copied: "Referral link copied!",
		copyFail: "Could not copy. Select and copy manually.",
		claimFail: "Claim failed.",
		claimOk: "Commission claimed!",
		timeout: "Request timed out. Please try again.",
		timeoutShort: "Request timed out.",
		saved: "Saved.",
		failed: "Failed.",
		invalidResponse: "Invalid server response."	};

	function pageInfo(page, total) {
		return String(msg.pageOf).replace('{PAGE}', String(page)).replace('{TOTAL}', String(total));
	}

	function esc(s) {
		return $('<div/>').text(s == null ? '' : String(s)).html();
	}

	function shortDateLabel(ymd) {
		if (!ymd || typeof ymd !== 'string') return '';
		var parts = ymd.split('-');
		if (parts.length < 3) return ymd;
		return parseInt(parts[1], 10) + '/' + parseInt(parts[2], 10);
	}

	function shortAmountLabel(display, units) {
		var s = (display != null && display !== '') ? String(display) : String(units || 0);
		if (s.indexOf('.') !== -1) {
			s = s.replace(/0+$/, '').replace(/\.$/, '');
		}
		if (s.length > 10) s = s.slice(0, 9) + '…';
		return s;
	}

	function shouldShowAxisLabel(idx, total) {
		if (total <= 1) return true;
		if (idx === 0 || idx === total - 1) return true;
		var step = total > 20 ? 5 : (total > 12 ? 3 : 2);
		return (idx % step === 0);
	}

	function renderEarningsChart($el, labels, values, displays) {
		var max = 0;
		var daysWithEarn = 0;
		var n = labels.length;
		for (var i = 0; i < values.length; i++) {
			var v = Number(values[i]) || 0;
			if (v > max) max = v;
			if (v > 0) daysWithEarn++;
		}
		if (max <= 0) {
			$el.html('<div class="drop-refer__chart-empty">' + esc(msg.chartEmpty) + '</div>');
			return;
		}
		var barsHtml = '';
		var axisHtml = '';
		for (var j = 0; j < n; j++) {
			var val = Number(values[j]) || 0;
			var pct = val > 0 ? Math.max(8, Math.round((val / max) * 100)) : 0;
			var amtDisp = (displays && displays[j] != null) ? displays[j] : String(val);
			var tip = esc(labels[j]) + ': ' + esc(amtDisp) + ' ' + (typeof TOKEN_SYMBOL !== 'undefined' ? TOKEN_SYMBOL : '');
			var valTag = val > 0
				? '<span class="drop-refer__bar-val">' + esc(shortAmountLabel(amtDisp, val)) + '</span>'
				: '';
			barsHtml += '<div class="drop-refer__bar-col" title="' + tip + '">'
				+ '<div class="drop-refer__bar-track">'
				+ '<div class="drop-refer__bar' + (val <= 0 ? ' is-zero' : '') + '" style="height:' + (val <= 0 ? 3 : pct) + '%;">'
				+ valTag
				+ '</div></div></div>';
			var showLbl = shouldShowAxisLabel(j, n) || val > 0;
			axisHtml += '<div class="drop-refer__axis-cell' + (showLbl ? '' : ' is-muted') + '">'
				+ (showLbl ? esc(shortDateLabel(labels[j])) : '&nbsp;')
				+ '</div>';
		}
		var legend = String(msg.chartLegend)
			.replace('{DAYS}', String(daysWithEarn))
			.replace('{DAY_LABEL}', daysWithEarn === 1 ? msg.day : msg.days);
		$el.html(
			'<div class="drop-refer__chart-wrap" role="img" aria-label="' + esc(msg.chartAria) + '">'
			+ '<div class="drop-refer__bars">' + barsHtml + '</div>'
			+ '<div class="drop-refer__axis">' + axisHtml + '</div>'
			+ '<div class="drop-refer__chart-legend">' + legend + '</div></div>'
		);
	}

	function loadDailyCharts() {
		var $e = $('#drop_ref_chart_earnings');
		if (!$e.length) return;
		$e.html('<div class="drop-refer__chart-empty">' + esc(msg.loading) + '</div>');
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: { data: 'referral_daily_stats', days: 30 },
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) { try { obj = JSON.parse(out); } catch (err) { obj = null; } }
				if (!obj || obj.ret != 1) {
					$e.html('<div class="drop-refer__chart-empty">' + esc(msg.chartUnable) + '</div>');
					return;
				}
				renderEarningsChart($e, obj.labels || [], obj.earnings || [], obj.earnings_display || []);
			},
			error: function() {
				$e.html('<div class="drop-refer__chart-empty">' + esc(msg.chartUnable) + '</div>');
			}
		});
	}

	function switchReferSubtab(tab) {
		var isOverview = tab !== 'referrals';
		$('#drop_refer_subtabs .drop-faucet-subtab').removeClass('active').attr('aria-pressed', 'false');
		$(isOverview ? '#refer_subtab_overview' : '#refer_subtab_referrals').addClass('active').attr('aria-pressed', 'true');
		$('#refer_panel_overview').toggle(isOverview);
		$('#refer_panel_referrals').toggle(!isOverview);
		if (!isOverview) {
			ensureReferralsData();
		}
	}

	function ensureReferralsData(force) {
		if (referralsLoaded && !force) return;
		referralsLoaded = true;
		loadReferralUsers(1);
		loadDailyCharts();
	}

	$('#drop_copy_ref_url').on('click', function() {
		var $input = $('#referral_url_input');
		$input.select();
		try {
			document.execCommand('copy');
			dropShowAlert(msg.copied, 'success');
		} catch (e) {
			dropShowAlert(msg.copyFail, 'error');
		}
	});

	$('#commission_share').on('input change', function() {
		$('#commission_share_label').text(parseInt($(this).val(), 10) || 0);
	});

	$(document).on('click', '#process_claim_commissions', function() {
		var $btn = $(this);
		if ($btn.prop('disabled') || $btn.data('claiming')) return;
		$btn.data('claiming', 1).prop('disabled', true);
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php',
			type: 'POST',
			data: 'action=claim_commissions',
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; }
				}
				if (!obj || parseInt(obj.ret, 10) !== 1) {
					if (typeof dropShowAlert === 'function') {
						dropShowAlert((obj && obj.mes) ? obj.mes : msg.claimFail, 'error');
					}
					$btn.prop('disabled', false);
					return;
				}
				if (typeof dropShowAlert === 'function') {
					dropShowAlert(obj.mes || msg.claimOk, 'success');
				}
				try {
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') {
						dropUpdateBalance(obj.balance);
					} else if (obj.balance_display != null && typeof dropUpdateBalance === 'function') {
						dropUpdateBalance(obj.balance_display);
					}
					var zeroDisp = (typeof formatTokenAmount === 'function') ? formatTokenAmount(0) : '0';
					$('#available_commission_balance').text(
						obj.available_commission_display != null ? obj.available_commission_display : zeroDisp
					);
					if (obj.total_referral_commissions_display != null) {
						$('#ref_comm_total').text(obj.total_referral_commissions_display);
					}
					$btn.prop('disabled', true);
					loadCommissionHistory(1);
					if (referralsLoaded) loadDailyCharts();
				} catch (err) {
					$btn.prop('disabled', true);
				}
			},
			error: function() {
				if (typeof dropShowAlert === 'function') {
					dropShowAlert(msg.timeout, 'error');
				}
				$btn.prop('disabled', false);
			},
			complete: function() {
				$btn.data('claiming', 0);
			}
		});
	});

	$('#auto_claim_commission').on('change', function() {
		var val = $(this).is(':checked') ? 1 : 0;
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=change_auto_claim_commission&auto_claim_commission=' + val,
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) { try { obj = JSON.parse(out); } catch (e) { return; } }
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.saved : msg.failed), obj.ret == 1 ? 'success' : 'error');
			},
			error: function() { dropShowAlert(msg.timeoutShort, 'error'); }
		});
	});

	$('#process_save_commission_share').on('click', function() {
		var $btn = $(this).prop('disabled', true);
		var share = Math.min(100, Math.max(0, parseInt($('#commission_share').val(), 10) || 0));
		$('#commission_share').val(share);
		$('#commission_share_label').text(share);
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=change_commission_share&commission_share=' + share,
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) {
						dropShowAlert(msg.invalidResponse, 'error');
						return;
					}
				}
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.saved : msg.failed), obj.ret == 1 ? 'success' : 'error');
			},
			error: function() { dropShowAlert(msg.timeoutShort, 'error'); },
			complete: function() { $btn.prop('disabled', false); }
		});
	});

	function tableSkeleton(cols, rows) {
		rows = rows || 5;
		var cell = typeof DropSkelHtml === 'function' ? DropSkelHtml(64, 12) : '…';
		var html = '';
		for (var i = 0; i < rows; i++) {
			html += '<tr class="drop-skel-table-row">';
			for (var c = 0; c < cols; c++) {
				html += '<td>' + cell + '</td>';
			}
			html += '</tr>';
		}
		return html;
	}

	function loadReferralUsers(page) {
		usersPage = page || 1;
		$('#referral_list_body').html(tableSkeleton(3, 5));
		$.ajax({
			url: BASE_URL + 'load.php',
			type: 'POST',
			data: {
				data: 'referral_users',
				page_id: usersPage,
				sort_by: usersSort,
				sort_order: usersOrder
			},
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) {
						$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.failLoad) + '</td></tr>');
						return;
					}
				}
				usersTotalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1);
				var rows = (obj.data && obj.data.length) ? obj.data : [];
				if (!rows.length) {
					$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.noReferrals) + '</td></tr>');
				} else {
					var html = '';
					rows.forEach(function(r) {
						html += '<tr>'
							+ '<td>' + esc(r.user_name || '') + '</td>'
							+ '<td>' + esc(r.registered || '') + '</td>'
							+ '<td>' + esc(r.last_active || '') + '</td>'
							+ '</tr>';
					});
					$('#referral_list_body').html(html);
				}
				$('#drop_ref_users_page_info').text(pageInfo(usersPage, usersTotalPages));
				$('#drop_ref_users_prev').prop('disabled', usersPage <= 1);
				$('#drop_ref_users_next').prop('disabled', usersPage >= usersTotalPages);
			},
			error: function() {
				$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.failLoad) + '</td></tr>');
			}
		});
	}

	function loadCommissionHistory(page) {
		histPage = page || 1;
		$('#commission_history_body').html(tableSkeleton(2, 5));
		$.ajax({
			url: BASE_URL + 'load.php',
			type: 'POST',
			data: { data: 'commission_history', page_id: histPage },
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) {
						$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.failLoad) + '</td></tr>');
						return;
					}
				}
				histTotalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1);
				var rows = (obj.data && obj.data.length) ? obj.data : [];
				if (!rows.length) {
					$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.noHistory) + '</td></tr>');
				} else {
					var html = '';
					rows.forEach(function(r) {
						html += '<tr><td>' + esc(r.time || '') + '</td><td>' + esc(r.amount || '') + '</td></tr>';
					});
					$('#commission_history_body').html(html);
				}
				$('#drop_comm_hist_page_info').text(pageInfo(histPage, histTotalPages));
				$('#drop_comm_hist_prev').prop('disabled', histPage <= 1);
				$('#drop_comm_hist_next').prop('disabled', histPage >= histTotalPages);
				overviewHistLoaded = true;
			},
			error: function() {
				$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.failLoad) + '</td></tr>');
			}
		});
	}

	function loadShareLog(page) {
		if (!$('#drop_share_log').length) return;
		sharePage = page || 1;
		var pageNow = sharePage;
		$('#drop_share_body').html(tableSkeleton(5, 4));
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: { data: 'commission_share_log', page_id: pageNow },
			success: function(out) {
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null;
				if (!obj) {
					try { obj = JSON.parse(out); } catch (e) {
						$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>');
						return;
					}
				}
				if (!obj || parseInt(obj.ret, 10) !== 1) {
					$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>');
					return;
				}
				sharePages = Math.max(1, parseInt(obj.total_pages, 10) || 1);
				var rows = (obj.data && obj.data.length) ? obj.data : [];
				if (!rows.length) {
					$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.shareEmpty) + '</td></tr>');
				} else {
					var html = '';
					rows.forEach(function(r) {
						html += '<tr>'
							+ '<td class="drop-share-grid__user">' + esc(r.user_name || '') + '</td>'
							+ '<td>' + esc(r.comm_total || '0') + '</td>'
							+ '<td>' + esc(r.comm_recent || '0') + '</td>'
							+ '<td>' + esc(r.share_total || '0') + '</td>'
							+ '<td>' + esc(r.share_recent || '0') + '</td>'
							+ '</tr>';
					});
					$('#drop_share_body').html(html);
				}
				$('#drop_share_page').text(pageInfo(pageNow, sharePages));
				$('#drop_share_prev').prop('disabled', pageNow <= 1);
				$('#drop_share_next').prop('disabled', pageNow >= sharePages);
			},
			error: function() {
				$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>');
			}
		});
	}

	function refreshReferTab() {
		if (!$('#refer_tab').length) return;
		var sel = '#total_referrals_count, #ref_comm_total, #available_commission_balance';
		if (typeof DropSetSkel === 'function') {
			DropSetSkel('#total_referrals_count', 64, 18);
			DropSetSkel('#ref_comm_total, #available_commission_balance', 88, 14);
		}
		if (typeof DropFetchUserSnapshot === 'function') {
			DropFetchUserSnapshot(function(obj) {
				if (!obj) {
					if (typeof DropRestoreSkel === 'function') DropRestoreSkel(sel);
					return;
				}
				$(sel).removeData('drop-prev-html');
				$('#total_referrals_count').text(Number(obj.total_referrals || 0).toLocaleString('en-US'));
				$('#ref_comm_total').text(obj.total_referral_commissions_display || '0');
				$('#available_commission_balance').text(obj.available_commission_display || '0');
				var avail = parseInt(obj.available_commission_balance, 10) || 0;
				$('#process_claim_commissions').prop('disabled', avail <= 0);
			});
		}
		loadCommissionHistory(1);
		loadShareLog(1);
		if (referralsLoaded || $('#refer_panel_referrals').is(':visible')) {
			ensureReferralsData(true);
		}
	}

	$('#drop_refer_subtabs').on('click', '.drop-faucet-subtab', function() {
		switchReferSubtab($(this).data('refer-tab') === 'referrals' ? 'referrals' : 'overview');
	});

	$('.drop_ref_sort').on('click', function() {
		var sort = $(this).data('sort');
		if (usersSort === sort) {
			usersOrder = (usersOrder === 'DESC') ? 'ASC' : 'DESC';
		} else {
			usersSort = sort;
			usersOrder = 'DESC';
		}
		$('.drop_ref_sort').removeClass('active').attr('aria-pressed', 'false');
		$(this).addClass('active').attr('aria-pressed', 'true');
		loadReferralUsers(1);
	});

	$('#drop_ref_users_prev').on('click', function() {
		if (usersPage > 1) loadReferralUsers(usersPage - 1);
	});
	$('#drop_ref_users_next').on('click', function() {
		if (usersPage < usersTotalPages) loadReferralUsers(usersPage + 1);
	});
	$('#drop_comm_hist_prev').on('click', function() {
		if (histPage > 1) loadCommissionHistory(histPage - 1);
	});
	$('#drop_comm_hist_next').on('click', function() {
		if (histPage < histTotalPages) loadCommissionHistory(histPage + 1);
	});
	$('#drop_share_prev').on('click', function() {
		if (sharePage > 1) loadShareLog(sharePage - 1);
	});
	$('#drop_share_next').on('click', function() {
		if (sharePage < sharePages) loadShareLog(sharePage + 1);
	});

	$(document).on('drop:tab-show', function(e, tab) {
		if (tab === 'refer') refreshReferTab();
	});
})(jQuery);
