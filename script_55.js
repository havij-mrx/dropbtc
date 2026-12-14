(function($) {
	'use strict';
	var lastOpenAt = 0;

	function openDeposit() {
		if (typeof window.DropCloseReveal === 'function') {
			/* Instant swap — deposit will slide itself */
			$('.reveal-modal').stop(true, true).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '' });
			$('.reveal-modal-bg').removeClass('open');
		}
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('myModal16');
		}
	}

	function isLowBalanceMessage(msg) {
		if (!msg) return false;
		var s = String(msg).toLowerCase();
		if (/golden blocks|platinum blocks|commission/.test(s)) return false;
		return /more than your balance|balance is not enough|balance is insufficient|insufficient (funds|balance)|not enough balance|can't bet|cant bet|can't (double|split|insure)|cant (double|split|insure)/.test(s);
	}

	function openLowBalance() {
		var now = Date.now();
		if (now - lastOpenAt < 800) return;
		lastOpenAt = now;
		if ($('#low_balance_modal.open').length) return;
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('low_balance_modal');
		} else {
			$('#low_balance_modal_link').trigger('click');
		}
	}

	function maybeFromBalance() {
		if (typeof balance_units === 'undefined') return;
		if (parseInt(balance_units, 10) < 2) openLowBalance();
	}

	$(document).on('click', '#low_balance_modal .drop-lb-back', function() {
		$('#low_balance_modal .drop-lb-close').trigger('click');
	});
	$(document).on('click', '.low_balance_deposit_button', function(e) {
		e.preventDefault();
		openDeposit();
	});

	$(document).ajaxComplete(function(_e, xhr, settings) {
		if (!settings || !settings.url) return;
		var url = String(settings.url);
		if (url.indexOf('process.php') < 0 && url.indexOf('process') < 0) return;
		var text = xhr && xhr.responseText;
		if (!text) return;
		text = String(text).replace(/^\uFEFF/, '').replace(/^\s+/, '');
		if (text.charAt(0) !== '{') return;
		var obj;
		try { obj = JSON.parse(text); } catch (err) { return; }
		if (!obj) return;
		if ((obj.ret === 0 || obj.ret === '0') && isLowBalanceMessage(obj.mes)) {
			openLowBalance();
		}
	});

	window.DropLowBalance = {
		open: openLowBalance,
		openDeposit: openDeposit,
		isLowError: isLowBalanceMessage,
		maybeFromError: function(msg) {
			if (isLowBalanceMessage(msg)) {
				openLowBalance();
				return true;
			}
			return false;
		},
		maybeFromBalance: maybeFromBalance
	};
})(jQuery);
