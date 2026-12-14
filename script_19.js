jQuery(function($) {
	$('#drop_faucet_subtabs').on('click', '.drop-faucet-subtab', function() {
		var sub = $(this).data('subtab');
		$('#drop_faucet_subtabs .drop-faucet-subtab').removeClass('active').attr('aria-pressed', 'false');
		$(this).addClass('active').attr('aria-pressed', 'true');
		if (sub === 'bonus_roll') {
			$('#drop_faucet_panel').hide();
			$('#drop_bonus_roll_panel').show();
		} else {
			$('#drop_bonus_roll_panel').hide();
			$('#drop_faucet_panel').show();
		}
	});

	var freeSpins = 10;
	var multiSpins = 1;
	var bonusClaiming = false;

	function syncBonusRollBtn() {
		var $btn = $('#freespin_roll_btn');
		if (freeSpins > 0 && !bonusClaiming) {
			$btn.prop('disabled', false).css('opacity', 1);
		} else {
			$btn.prop('disabled', true).css('opacity', 0.5);
		}
		$('#freespin_balance').text(freeSpins);
		$('#drop_subtab_bonus_spins').text(freeSpins);
	}

	$('.freespin-multi-btn').on('click', function() {
		multiSpins = parseInt($(this).data('spins'), 10) || 1;
		$('.freespin-multi-btn').removeClass('active').attr('aria-pressed', 'false');
		$(this).addClass('active').attr('aria-pressed', 'true');
	});

	function animateBonusRoll(finalDigits, callback) {
		$('#freespin_digits').addClass('drop-digits-visible').show();
		var digits = ['#freespin_first_digit','#freespin_second_digit','#freespin_third_digit','#freespin_fourth_digit','#freespin_fifth_digit'];
		var ticks = 0;
		var timer = setInterval(function() {
			for (var i = 0; i < digits.length; i++) {
				$(digits[i]).text(Math.floor(Math.random() * 10));
			}
			ticks++;
			if (ticks > 18) {
				clearInterval(timer);
				if (finalDigits && finalDigits.length === 5) {
					for (var j = 0; j < 5; j++) $(digits[j]).text(finalDigits[j]);
				}
				if (typeof callback === 'function') callback();
			}
		}, 70);
	}

	function claimOneBonus(spins, done) {
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=claim_bonus_faucet&spins=' + encodeURIComponent(spins),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) {
					done(null, 'Invalid server response.');
					return;
				}
				if (obj.ret != 1) {
					done(null, obj.mes || 'Bonus roll failed.');
					return;
				}
				done(obj, null);
			},
			error: function() { done(null, 'Request timed out.'); }
		});
	}

	$('#freespin_roll_btn').on('click', function() {
		if (bonusClaiming || freeSpins <= 0) return;
		var times = Math.min(multiSpins, freeSpins);
		if (times < 1) return;
		bonusClaiming = true;
		syncBonusRollBtn();

		claimOneBonus(times, function(obj, err) {
			if (err) {
				dropShowAlert(err, 'error');
				bonusClaiming = false;
				syncBonusRollBtn();
				return;
			}
			var rollStr = String(obj.num || '');
			var finalDigits = /^\d{5}$/.test(rollStr) ? rollStr.split('') : null;
			animateBonusRoll(finalDigits, function() {
				var rewardText = obj.reward_bnb !== undefined
					? formatTokenAmount(obj.reward_bnb)
					: '0';
				if (obj.balance !== undefined) {
					dropUpdateBalance(obj.balance);
				}
				if (obj.free_spins !== undefined) {
					freeSpins = parseInt(obj.free_spins, 10) || 0;
				}
				window.DropShowToast(obj.mes || ((window.dl ? window.dl('faucet.you_won') : 'You won') + ' ' + rewardText + ' ' + TOKEN_SYMBOL + '!'));
				bonusClaiming = false;
				syncBonusRollBtn();
			});
		});
	});

	$('.freespin-task-start').on('click', function(e) {
		e.preventDefault();
		if (typeof DropSwitchPageTabs === 'function') {
			DropSwitchPageTabs('tasks');
		}
	});

	syncBonusRollBtn();
});
