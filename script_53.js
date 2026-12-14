(function($){
	function dropSetDepositNetwork(net) {
		var $m = $('#myModal16');
		if (!$m.length) return;
		net = (net || 'BSC').toUpperCase();
		var addr = '', warn = '';
		if (net === 'BSC') {
			addr = $m.attr('data-deposit-bsc') || '';
			warn = $m.attr('data-warn-bsc') || '';
		} else if (net === 'LEGACY') {
			addr = $m.attr('data-deposit-legacy') || '';
			warn = $m.attr('data-warn-legacy') || '';
		} else {
			addr = $m.attr('data-deposit-segwit') || '';
			warn = $m.attr('data-warn-segwit') || '';
		}
		var empty = "Generating address...";
		$('#drop_deposit_warn').text(warn);
		$('#main_deposit_address').val(addr !== '' ? addr : empty);
		var $qr = $('#main_deposit_address_qr_code');
		if (addr !== '') {
			$qr.html('<img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&amp;data=' + encodeURIComponent(addr) + '" alt="Deposit QR" width="150" height="150">');
		} else {
			$qr.html('<span class="drop-deposit-qr-empty">QR unavailable</span>');
		}
		window.dropDepositNetwork = net;
	}
	$(document).on('change', '#drop_deposit_network', function() {
		dropSetDepositNetwork($(this).val());
	});
	$(document).on('click', 'a[href="#myModal16"], .deposit_modal_link, .drop-open-deposit', function() {
		setTimeout(function(){ dropSetDepositNetwork($('#drop_deposit_network').val() || 'BSC'); }, 0);
	});
})(window.jQuery);
