(function($) {
	var queue = [];
	var showing = false;
	var subTpl = "Congratulations! You reached {LEVEL}.";
	var spinsTpl = "+{SPINS} free spins";
	var bootEvents = [];

	function syncSpins(n) {
		n = parseInt(n, 10);
		if (isNaN(n)) return;
		$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(n);
		var $roll = $('#freespin_roll_btn');
		if ($roll.length) {
			$roll.prop('disabled', n <= 0);
			$roll.css('opacity', n <= 0 ? '0.5' : '');
		}
	}

	function showModal() {
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('drop_level_up_modal');
			return;
		}
		$('#drop_level_up_modal').addClass('open').show();
		$('.reveal-modal-bg').first().addClass('open').show();
	}

	function closeModal() {
		var $btn = $('#drop_level_up_modal > .close-reveal-modal');
		if ($btn.length) $btn.trigger('click');
		else {
			$('#drop_level_up_modal').removeClass('open').hide();
			$('.reveal-modal-bg').removeClass('open').hide();
		}
	}

	function fillEvent(ev) {
		var level = (ev && ev.level_name) ? String(ev.level_name) : '';
		var spins = (ev && ev.free_spins !== undefined) ? parseInt(ev.free_spins, 10) : 0;
		if (isNaN(spins)) spins = 0;
		$('#drop_level_up_sub').text(String(subTpl).replace(/\{LEVEL\}/g, level));
		$('#drop_level_up_level').text(level);
		if (spins > 0) {
			$('#drop_level_up_reward').text(String(spinsTpl).replace(/\{SPINS\}/g, String(spins))).show();
		} else {
			$('#drop_level_up_reward').hide().text('');
		}
	}

	function showNext() {
		if (showing) return;
		if (!queue.length) return;
		/* Wait for daily-login / other modals so we don't steal focus */
		if ($('.reveal-modal.open').not('#drop_level_up_modal').length) {
			setTimeout(showNext, 500);
			return;
		}
		showing = true;
		fillEvent(queue.shift());
		showModal();
	}

	window.DropShowLevelUps = function(events, freeSpinsTotal) {
		if (!$.isArray(events) || !events.length) {
			if (freeSpinsTotal !== undefined && freeSpinsTotal !== null) syncSpins(freeSpinsTotal);
			return;
		}
		for (var i = 0; i < events.length; i++) {
			queue.push(events[i]);
		}
		if (freeSpinsTotal !== undefined && freeSpinsTotal !== null) syncSpins(freeSpinsTotal);
		if (typeof window.DropUpdateFaucetLevelTable === 'function' && events.length) {
			var last = events[events.length - 1];
			if (last && last.user_level) {
				window.DropUpdateFaucetLevelTable(last.user_level);
			}
		}
		setTimeout(showNext, showing ? 0 : 400);
	};

	$(function() {
		$(document).on('click', '#drop_level_up_ok_btn', function(e) {
			e.preventDefault();
			closeModal();
		});
		$(document).on('closed.drop.reveal', '#drop_level_up_modal', function() {
			showing = false;
			setTimeout(showNext, 200);
		});
		// Fallback if custom close event is not fired: poll after close click
		$(document).on('click', '#drop_level_up_modal > .close-reveal-modal, #drop_level_up_ok_btn', function() {
			setTimeout(function() {
				if (!$('#drop_level_up_modal').hasClass('open')) {
					showing = false;
					showNext();
				}
			}, 350);
		});

		if ($.isArray(bootEvents) && bootEvents.length) {
			setTimeout(function() {
				window.DropShowLevelUps(bootEvents);
			}, 900);
		}
	});
})(jQuery);
