(function($) {
	var currentTaskCode = '';
	var encashPriceUnits = 10;
	var encashMinPoints = 1000;
	var unitFactor = 10000000000;
	var decimals = 10;
	var msgEncashMinTpl = "Minimum {MIN} RP have to be exchanged at one time";
	var msgOkEncash = "Encash successful.";
	var msgErrEncash = "Encash failed.";
	var msgOkRedeem = "Redeem successful.";
	var msgErrRedeem = "Redeem failed.";
	var msgTimeout = "Request timed out. Please try again.";
	var msgInvalid = "Invalid server response.";

	function formatRpCoins(units) {
		var n = parseFloat(units) / unitFactor;
		if (isNaN(n)) n = 0;
		return n.toFixed(decimals);
	}

	function updateEncashTotal() {
		var pts = parseInt($('#encash_points_number').val(), 10) || 0;
		$('#reward_points_redeem_price').text(formatRpCoins(pts * encashPriceUnits));
	}

	$('#encash_points_number').on('input keyup change', updateEncashTotal);

	$('#rewards_tab .reward_category_name').on('click', function() {
		var $details = $(this).next('.reward_category_details');
		$(this).attr('aria-expanded', !$details.is(':visible'));
		var $icon = $(this).find('.toggle_down_up');
		$details.slideToggle(150, function() {
			$icon.toggleClass('fa-arrow-down fa-arrow-up');
		});
	});

	$('.drop_task_info_btn').on('click', function() {
		dropShowAlert($(this).data('task-desc') || '', 'success');
	});

	$('.drop_rp_info_btn').on('click', function() {
		dropShowAlert($(this).data('product-desc') || '', 'success');
	});

	function openProofModal(code, name) {
		currentTaskCode = code;
		$('#drop_task_proof_title').text('SUBMIT PROOF — ' + name);
		$('#drop_task_proof_data').val('');
		$('#drop_task_proof_modal').show().css({
			position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', 'z-index': 10000
		});
	}
	function closeProofModal() {
		$('#drop_task_proof_modal').hide();
		currentTaskCode = '';
	}

	$('.drop_task_submit_btn').on('click', function() {
		if ($(this).is('[disabled]')) return;
		openProofModal($(this).data('task-code'), $(this).data('task-name'));
	});
	$('#drop_task_proof_modal .close-reveal-modal').on('click', closeProofModal);

	$('#drop_task_proof_send').on('click', function() {
		var proof = $('#drop_task_proof_data').val().trim();
		if (!currentTaskCode) return;
		if (!proof) { dropShowAlert('Please provide proof details!', 'error'); return; }
		var $btn = $(this).prop('disabled', true);
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=submit_task_proof&task_code=' + encodeURIComponent(currentTaskCode) + '&proof_data=' + encodeURIComponent(proof) + '&proof_type=text',
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) {
					dropShowAlert('Invalid server response.', 'error');
					return;
				}
				if (obj.ret == 1) {
					dropShowAlert(obj.mes || 'Proof submitted! Waiting for review.', 'success');
					$('.drop_task_submit_btn[data-task-code="' + currentTaskCode + '"]').text('PENDING').attr('disabled', 'disabled').css({ opacity: .6, cursor: 'default' });
					closeProofModal();
				} else {
					dropShowAlert(obj.mes || 'Submit failed.', 'error');
				}
			},
			error: function() { dropShowAlert('Request timed out. Please try again.', 'error'); },
			complete: function() { $btn.prop('disabled', false); }
		});
	});

	$('#drop_rp_encash_btn').on('click', function() {
		var points = parseInt($('#encash_points_number').val(), 10) || 0;
		if (points < encashMinPoints) {
			dropShowAlert(String(msgEncashMinTpl).replace('{MIN}', encashMinPoints.toLocaleString()), 'error');
			return;
		}
		var $btn = $(this).prop('disabled', true);
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=redeem_reward_points_cash&points=' + encodeURIComponent(points),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) {
					dropShowAlert(msgInvalid, 'error');
					return;
				}
				if (obj.ret == 1) {
					if (typeof dropUpdateRewardPoints === 'function' && obj.reward_points !== undefined) {
						dropUpdateRewardPoints(obj.reward_points);
					}
					if (obj.balance !== undefined) {
						dropUpdateBalance(obj.balance);
					}
					$('#encash_points_number').val('');
					updateEncashTotal();
					dropShowAlert(obj.mes || msgOkEncash, 'success');
				} else {
					dropShowAlert(obj.mes || msgErrEncash, 'error');
				}
			},
			error: function() { dropShowAlert(msgTimeout, 'error'); },
			complete: function() { $btn.prop('disabled', false); }
		});
	});

	$('.drop_rp_redeem_btn').on('click', function() {
		var code = $(this).data('product-code');
		if (!code) return;
		var $btn = $(this).prop('disabled', true);
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=redeem_reward_product&product_code=' + encodeURIComponent(code),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) {
					dropShowAlert(msgInvalid, 'error');
					return;
				}
				if (obj.ret == 1) {
					if (typeof dropUpdateRewardPoints === 'function' && obj.reward_points !== undefined) {
						dropUpdateRewardPoints(obj.reward_points);
					}
					if (obj.balance !== undefined && obj.reward_type === 'balance') {
						dropUpdateBalance(obj.balance);
					}
					if (obj.free_spins !== undefined) {
						var spins = parseInt(obj.free_spins, 10) || 0;
						$('#freespin_balance').text(spins);
						$('#drop_subtab_bonus_spins').text(spins);
						$('#drop_tasks_spin_balance').text(spins);
						var $roll = $('#freespin_roll_btn');
						if ($roll.length) {
							$roll.prop('disabled', spins <= 0);
							$roll.css('opacity', spins <= 0 ? '0.5' : '');
						}
					}
					if (obj.active_boosts && typeof DropRenderBoostSlots === 'function') {
						DropRenderBoostSlots(obj.active_boosts);
					}
					dropShowAlert(obj.mes || msgOkRedeem, 'success');
				} else {
					dropShowAlert(obj.mes || msgErrRedeem, 'error');
				}
			},
			error: function() { dropShowAlert(msgTimeout, 'error'); },
			complete: function() { $btn.prop('disabled', false); }
		});
	});

	function refreshRewardsTab() {
		if (!$('#rewards_tab').length) return;
		if (typeof DropSetSkel === 'function') {
			DropSetSkel('#rewards_tab .user_reward_points', 100, 18);
		}
		if (typeof DropFetchUserSnapshot !== 'function') return;
		DropFetchUserSnapshot(function(obj) {
			if (!obj) {
				if (typeof DropRestoreSkel === 'function') {
					DropRestoreSkel('#rewards_tab .user_reward_points');
				}
				return;
			}
			$('#rewards_tab .user_reward_points').removeData('drop-prev-html');
			if (typeof dropUpdateRewardPoints === 'function') {
				dropUpdateRewardPoints(obj.reward_points);
			}
		});
	}

	$(document).on('drop:tab-show', function(e, tab) {
		if (tab === 'rewards') refreshRewardsTab();
	});
})(jQuery);
