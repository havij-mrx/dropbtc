(function($) {
	var DECIMALS = 10;
	var UNIT = Math.pow(10, DECIMALS);
	var TOKEN = "BTC";

	function fmtUnits(units) {
		units = Math.floor(Number(units) || 0);
		var neg = units < 0;
		units = Math.abs(units);
		var whole = Math.floor(units / UNIT);
		var frac = String(units % UNIT);
		while (frac.length < DECIMALS) frac = '0' + frac;
		return (neg ? '-' : '') + whole + '.' + frac;
	}

	function parseBalanceToUnits(val) {
		val = String(val || '').replace(/,/g, '').trim();
		if (!val || !/^\d+(\.\d+)?$/.test(val)) return 0;
		var parts = val.split('.');
		var whole = parseInt(parts[0], 10) || 0;
		var frac = parts[1] || '';
		frac = (frac + Array(DECIMALS + 1).join('0')).slice(0, DECIMALS);
		return whole * UNIT + parseInt(frac || '0', 10);
	}

	function recalcEarnCalculator() {
		var $inp = $('#earn_bnb_acc_balance');
		if (!$inp.length) return;
		var rate = parseFloat($inp.attr('data-daily-rate') || '0');
		var minUnits = parseInt($inp.attr('data-min-units') || '0', 10) || 0;
		var units = parseBalanceToUnits($inp.val());
		if (units >= minUnits && rate > 0) {
			$('#earn_bnb_daily_interest').text(fmtUnits(Math.floor(units * rate / 100)));
			$('#earn_bnb_monthly_interest').text(fmtUnits(Math.floor(units * rate * 30.04 / 100)));
			$('#earn_bnb_yearly_interest').text(fmtUnits(Math.floor(units * rate * 372.34 / 100)));
		} else {
			var z = fmtUnits(0);
			$('#earn_bnb_daily_interest').text(z);
			$('#earn_bnb_monthly_interest').text(z);
			$('#earn_bnb_yearly_interest').text(z);
		}
	}

	function renderHistory(rows) {
		var $wrap = $('#interest_history_rows');
		$wrap.empty();
		$('#interest_history_empty').prop('hidden', !!(rows && rows.length));
		$.each(rows || [], function(_, r) {
			var $row = $('<tr>').appendTo($wrap);
			$('<td>').text(r.credit_date || '').appendTo($row);
			$('<td>').text(r.balance_before_display || '0').appendTo($row);
			$('<td>').text((r.interest_display || '0') + ' ' + TOKEN).appendTo($row);
		});
	}

	function applyEarnData(obj) {
		if (!obj || obj.ret != 1) return;
		if (obj.apr !== undefined) {
			$('#interest_apr').text(parseFloat(obj.apr).toFixed(2) + '%');
		}
		if (obj.daily_rate_display) {
			$('#daily_interest_rate').text(obj.daily_rate_display);
			$('#earn_bnb_acc_balance').attr('data-daily-rate', obj.daily_rate);
		}
		if (obj.min_units !== undefined) {
			$('#earn_bnb_acc_balance').attr('data-min-units', obj.min_units);
			$('#earn_min_balance').text(obj.min_balance_display || fmtUnits(obj.min_units));
		}
		if (obj.total_interest_earned_display !== undefined) {
			$('#earn_bnb_total_interest_earned').text(obj.total_interest_earned_display + ' ' + TOKEN);
		}
		if (obj.last_interest_amount_display !== undefined) {
			$('#earn_bnb_last_credit_amount').text(obj.last_interest_amount_display);
		}
		if (obj.last_interest_credit_time) {
			var d = new Date(obj.last_interest_credit_time * 1000);
			$('#earn_bnb_last_credit_at').text(d.toLocaleString());
		}
		if (obj.balance_display !== undefined) {
			$('#earn_bnb_acc_balance').val(obj.balance_display);
		}
		renderHistory(obj.history || []);
		recalcEarnCalculator();
	}

	var earnLoading = false;
	function loadEarnData() {
		if (earnLoading) return;
		earnLoading = true;
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php',
			type: 'POST',
			data: 'data=earn_data',
			dataType: 'json',
			success: applyEarnData,
			complete: function() {
				earnLoading = false;
			}
		});
	}

	$(document).on('click', '#earn_btc_tab [data-earn-section-nav]', function() {
		var sec = $(this).attr('data-earn-section-nav');
		$('#earn_btc_tab [data-earn-section-nav]').attr('aria-pressed', 'false');
		$(this).attr('aria-pressed', 'true');
		$('#earn_btc_tab [data-earn-section-panel]').hide();
		$('#earn_btc_tab [data-earn-section-panel="' + sec + '"]').show();
	});

	$(document).on('input keyup change', '#earn_bnb_acc_balance', recalcEarnCalculator);

	$(document).on('drop:tab-show', function(e, tab) {
		if (tab === 'earn') {
			loadEarnData();
			var $anchor = $('#earn_btc_tab .earn_hub_nav').first();
			if ($anchor.length) {
				$('html, body').animate({ scrollTop: Math.max(0, $anchor.offset().top - 60) }, 180);
			}
		}
	});

	$(function() {
		if (!$('#earn_btc_tab').length) return;
		recalcEarnCalculator();
		if ($('#earn_btc_tab').is(':visible') || $('#earn_btc_tab').hasClass('drop-tab-active')) {
			loadEarnData();
		}
	});
})(jQuery);
