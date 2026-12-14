(function($) {
	if (window.DropBoostCountdownInit) return;
	window.DropBoostCountdownInit = true;

	var BOOST_LABELS = {
		faucet_multiplier: 'FAUCET MULTI',
		wagered_boost: 'WAGER BOOST',
		survey_boost: 'SURVEY BOOST',
		bonus_roll_multiplier: 'BONUS ROLL BOOST'
	};

	function pad2(n) { return (n < 10 ? '0' : '') + n; }

	function tickBoost($el) {
		var expires = parseInt($el.attr('data-expires'), 10) || 0;
		if (expires <= 0) {
			$el.find('.drop-boost-cd-h').text('--');
			$el.find('.drop-boost-cd-m').text('--');
			$el.find('.drop-boost-cd-s').text('--');
			return;
		}
		var left = expires - Math.floor(Date.now() / 1000);
		if (left <= 0) {
			$el.remove();
			return;
		}
		var h = Math.floor(left / 3600);
		var m = Math.floor((left % 3600) / 60);
		var s = left % 60;
		$el.find('.drop-boost-cd-h').text(pad2(h));
		$el.find('.drop-boost-cd-m').text(pad2(m));
		$el.find('.drop-boost-cd-s').text(pad2(s));
	}

	function buildChip(key, info) {
		var pct = parseInt(info.pct, 10) || 0;
		var expires = parseInt(info.expires_at, 10) || 0;
		var label = BOOST_LABELS[key] || key;
		return $(
			'<div class="drop-active-boost" data-boost-key="' + key + '" data-expires="' + expires + '">' +
				'<span class="drop-active-boost__label">' + label + ' <strong>+' + pct + '%</strong></span>' +
				'<span class="drop-active-boost__cd">' +
					'<span class="drop-boost-cd-h">00</span>:<span class="drop-boost-cd-m">00</span>:<span class="drop-boost-cd-s">00</span>' +
				'</span>' +
			'</div>'
		);
	}

	function isActive(info) {
		if (!info || !info.pct) return false;
		var expires = parseInt(info.expires_at, 10) || 0;
		if (expires > 0 && expires <= Math.floor(Date.now() / 1000)) return false;
		return parseInt(info.pct, 10) > 0;
	}

	window.DropRenderBoostSlots = function(boosts) {
		boosts = boosts || {};
		$('.drop-boost-slot').each(function() {
			var $slot = $(this);
			var types = String($slot.attr('data-boost-types') || '').split(',');
			var htmlChips = [];
			for (var i = 0; i < types.length; i++) {
				var key = $.trim(types[i]);
				if (!key || !isActive(boosts[key])) continue;
				htmlChips.push(buildChip(key, boosts[key]));
			}
			$slot.empty();
			if (!htmlChips.length) {
				$slot.hide();
				return;
			}
			for (var j = 0; j < htmlChips.length; j++) {
				$slot.append(htmlChips[j]);
				tickBoost(htmlChips[j]);
			}
			$slot.css('display', 'flex').show();
		});
	};

	function tickAll() {
		$('.drop-active-boost[data-expires]').each(function() {
			tickBoost($(this));
		});
		$('.drop-boost-slot').each(function() {
			var $slot = $(this);
			if (!$slot.find('.drop-active-boost').length) {
				$slot.hide();
			}
		});
	}

	$(function() {
		tickAll();
		setInterval(tickAll, 1000);
	});
})(jQuery);
