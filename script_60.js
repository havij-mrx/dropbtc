(function($) {
	var granting = false;

	function syncSpins(n) {
		n = parseInt(n, 10) || 0;
		$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(n);
		var $roll = $('#freespin_roll_btn');
		if ($roll.length) {
			$roll.prop('disabled', n <= 0);
			$roll.css('opacity', n <= 0 ? '0.5' : '');
		}
	}

	function showModal() {
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('drop_daily_login_modal');
			return;
		}
		$('#drop_daily_login_modal').addClass('open').show();
		$('.reveal-modal-bg').first().addClass('open').show();
	}

	function closeModal() {
		var $btn = $('#drop_daily_login_modal > .close-reveal-modal');
		if ($btn.length) $btn.trigger('click');
		else {
			$('#drop_daily_login_modal').removeClass('open').hide();
			$('.reveal-modal-bg').removeClass('open').hide();
		}
	}

	function autoGrantDailySpin() {
		if (granting) return;
		granting = true;
		$.ajax({
			type: 'POST',
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php',
			data: 'action=claim_task&task_code=DAILY_LOGIN',
			success: function(out) {
				granting = false;
				var res;
				try { res = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { res = null; }
				if (res && res.ret == 1) {
					if (res.free_spins !== undefined) syncSpins(res.free_spins);
					showModal();
					if (typeof window.DropRefreshTasksPanel === 'function') {
						window.DropRefreshTasksPanel();
					}
				}
			},
			error: function() { granting = false; }
		});
	}

	$(function() {
		$(document).on('click', '#drop_daily_login_ok_btn', function(e) {
			e.preventDefault();
			closeModal();
		});
		setTimeout(autoGrantDailySpin, 700);
	});
})(jQuery);
