(function () {
	var offer = null;
	var token = "BTC";
	var processUrl = "https:\/\/dropbtc.io\/process.php";
	var fetchedOnce = false;
	var activeState = null;
	var decimals = 10;
	var skipConfirm = "Skip this bonus? Your full deposit stays on main. You will not get this offer again.";
	var scale = Math.pow(10, decimals);

	function unitsToDisp(u) {
		u = parseInt(u, 10) || 0;
		return (u / scale).toFixed(decimals);
	}
	function dispToUnits(s) {
		var n = parseFloat(String(s || '').replace(',', '.'));
		if (isNaN(n) || n <= 0) return 0;
		return Math.round(n * scale);
	}
	function clampX(units) {
		if (!offer) return units;
		var minU = parseInt(offer.min_amount, 10) || 1;
		var maxU = parseInt(offer.max_amount, 10) || minU;
		if (units < minU) return minU;
		if (units > maxU) return maxU;
		return units;
	}
	function setClaimUnits(units, fromSlider) {
		units = clampX(units);
		var input = document.getElementById('drop_bonus_claim_amount');
		var slider = document.getElementById('drop_bonus_claim_slider');
		if (input) input.value = unitsToDisp(units);
		if (slider && !fromSlider) slider.value = String(units);
	}

	function hideFdPromo() {
		var promo = document.getElementById('drop_fd_match_promo');
		if (promo) promo.style.display = 'none';
	}

	function paintOffer(o) {
		offer = o || null;
		var el = document.getElementById('drop_bonus_gift_alert');
		var amt = document.getElementById('drop_bonus_gift_alert_amount');
		if (!el) return;
		if (!offer) {
			el.style.display = 'none';
			return;
		}
		hideFdPromo();
		var disp = (offer.amount_display || '0') + ' ' + token;
		if (amt) amt.textContent = disp;
		el.style.display = '';
	}

	function openModal() {
		if (!offer) return;
		var maxDisp = (offer.max_amount_display || offer.amount_display || '0') + ' ' + token;
		var minDisp = (offer.min_amount_display || offer.amount_display || '0') + ' ' + token;
		var introAmt = document.getElementById('drop_bonus_terms_amount_text');
		if (introAmt) introAmt.textContent = maxDisp;
		document.getElementById('drop_bonus_min').textContent = minDisp;
		document.getElementById('drop_bonus_max').textContent = maxDisp;
		var minU = parseInt(offer.min_amount, 10) || 1;
		var maxU = parseInt(offer.max_amount, 10) || minU;
		var slider = document.getElementById('drop_bonus_claim_slider');
		if (slider) {
			slider.min = String(minU);
			slider.max = String(maxU);
			slider.step = '1';
			slider.value = String(maxU);
		}
		setClaimUnits(maxU, true);
		document.getElementById('drop_bonus_terms_body').textContent = offer.terms_text || '';
		document.getElementById('drop_bonus_terms_agree').checked = false;
		var d = new Date();
		document.getElementById('drop_bonus_claim_date').textContent = 'DATE: ' + (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear();
		var modal = document.getElementById('drop_bonus_terms_modal');
		modal.classList.add('open');
		modal.scrollTop = 0;
		document.body.style.overflow = 'hidden';
	}
	function closeModal() {
		document.getElementById('drop_bonus_terms_modal').classList.remove('open');
		document.body.style.overflow = '';
	}

	window.DropBonusAccount = {
		updateActive: function (balanceDisplay, wagerDisplay, progressPct, endReason, wagerTotal) {
			var b = parseFloat(balanceDisplay) || 0;
			var total = b > 0 ? Number(wagerTotal) : 0;
			if (Number.isFinite(total)) {
				var remaining = b > 0 ? Math.round((parseFloat(wagerDisplay) || 0) * UNIT_FACTOR) : 0;
				total = Math.max(total, remaining);
				var done = total - remaining;
				var amount = function (units) { return (units / UNIT_FACTOR).toFixed(DECIMALS); };
				document.querySelectorAll('.drop-wallet-panel').forEach(function (panel) {
					panel.querySelector('[data-wallet-bonus]').textContent = b > 0 ? balanceDisplay : amount(0);
					panel.querySelector('[data-wallet-done]').textContent = amount(done);
					panel.querySelector('[data-wallet-total]').textContent = amount(total);
					panel.querySelector('[data-wallet-remaining]').textContent = amount(remaining);
					var progress = panel.querySelector('progress');
					progress.max = total || 1;
					progress.value = done;
				});
			}
			if (b > 0) {
				hideFdPromo();
				activeState = { bonus_balance_display: balanceDisplay, bonus_wager_remaining_display: wagerDisplay, progress_pct: progressPct };
			} else {
				var wasActive = !!(activeState && parseFloat(activeState.bonus_balance_display) > 0);
				activeState = null;
				if (wasActive && typeof window.dropShowAlert === 'function') {
					if (endReason === 'forfeited') {
						window.dropShowAlert('Bonus forfeited — bonus account closed (balance reached zero).', 'warning');
					} else if (endReason === 'unlocked') {
						window.dropShowAlert('Bonus unlocked — funds moved to your main balance.', 'success');
					}
				}
			}
		},
		showOffer: function (o) { paintOffer(o); },
		hideOffer: function () { paintOffer(null); },
		applyBetResponse: function (obj) {
			if (!obj || typeof obj.bonus_balance_display === 'undefined') return;
			var endReason = null;
			if (obj.bonus_forfeited == 1) endReason = 'forfeited';
			else if (obj.bonus_unlocked == 1) endReason = 'unlocked';
			this.updateActive(
				obj.bonus_balance_display,
				obj.bonus_wager_remaining_display,
				typeof obj.bonus_progress_pct !== 'undefined' ? obj.bonus_progress_pct : null,
				endReason,
				obj.bonus_wager_total
			);
		},
		refresh: function () {
			if (!window.jQuery) return;
			jQuery.post(processUrl, { action: 'get_bonus_account_offer' }, function (out) {
				var o = null;
				try { o = (typeof out === 'object') ? out : JSON.parse(out); } catch (err) {}
				if (!o || o.ret != 1) return;
				if (o.offer) {
					paintOffer(o.offer);
				} else {
					paintOffer(null);
				}
				if (o.active) {
					window.DropBonusAccount.updateActive(
						o.active.bonus_balance_display,
						o.active.bonus_wager_remaining_display,
						o.active.progress_pct, null, o.active.bonus_wager_total
					);
				} else if (!o.offer) {
					window.DropBonusAccount.updateActive('0.00000000', '0.00000000', 0);
				}
			});
		}
	};

	var link = document.getElementById('drop_bonus_gift_alert_link');
	if (link) link.addEventListener('click', openModal);
	document.getElementById('drop_bonus_terms_cancel').addEventListener('click', closeModal);
	document.getElementById('drop_bonus_terms_modal').addEventListener('click', function (e) {
		if (e.target === this) closeModal();
	});
	var sliderEl = document.getElementById('drop_bonus_claim_slider');
	if (sliderEl) {
		sliderEl.addEventListener('input', function () {
			setClaimUnits(parseInt(this.value, 10) || 0, true);
		});
	}
	var claimInput = document.getElementById('drop_bonus_claim_amount');
	if (claimInput) {
		claimInput.addEventListener('change', function () {
			setClaimUnits(dispToUnits(this.value), false);
		});
	}

	var declineBtn = document.getElementById('drop_bonus_terms_decline');
	if (declineBtn) {
		declineBtn.addEventListener('click', function () {
			if (!offer) return;
			if (!window.confirm(skipConfirm)) return;
			var btn = this;
			btn.disabled = true;
			jQuery.ajax({
				url: processUrl,
				type: 'POST',
				data: { action: 'decline_bonus_account', grant_id: offer.grant_id },
				success: function (out) {
					var obj = null;
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) {}
					btn.disabled = false;
					if (!obj || obj.ret != 1) {
						window.DropShowToast((obj && obj.mes) ? obj.mes : 'Could not skip', 'error');
						return;
					}
					closeModal();
					window.DropBonusAccount.hideOffer();
					if (typeof window.dropShowAlert === 'function') {
						window.dropShowAlert(obj.mes || 'Match skipped', 'success');
					} else {
						window.DropShowToast(obj.mes || 'Match skipped', 'success');
					}
				},
				error: function () {
					btn.disabled = false;
					window.DropShowToast('Request failed', 'error');
				}
			});
		});
	}

	if (window.jQuery) {
		jQuery(function () {
			if (fetchedOnce) return;
			fetchedOnce = true;
			window.DropBonusAccount.refresh();
		});

		jQuery(document).ajaxSuccess(function (e, xhr, settings) {
			try {
				if (!settings || !settings.url || String(settings.url).indexOf('process.php') === -1) return;
				var obj = null;
				try { obj = (typeof xhr.responseJSON !== 'undefined') ? xhr.responseJSON : JSON.parse(xhr.responseText); } catch (err) { return; }
				if (!obj || obj.ret != 1) return;
				if (typeof obj.bonus_balance_display !== 'undefined') {
					window.DropBonusAccount.applyBetResponse(obj);
					return;
				}
				var data = settings.data || '';
				if (typeof data === 'string' && data.indexOf('bet_game_') !== -1) {
					window.DropBonusAccount.refresh();
				}
			} catch (ignore) {}
		});
	}

	document.getElementById('drop_bonus_terms_accept').addEventListener('click', function () {
		if (!offer) return;
		if (!document.getElementById('drop_bonus_terms_agree').checked) {
			window.DropShowToast('Please read and agree to the bonus terms', 'warning');
			return;
		}
		var claimAmt = String(document.getElementById('drop_bonus_claim_amount').value || '').replace(',', '.').trim();
		if (!claimAmt || isNaN(parseFloat(claimAmt)) || parseFloat(claimAmt) <= 0) {
			window.DropShowToast('Enter a valid bonus amount to claim', 'error');
			return;
		}
		var btn = this;
		btn.disabled = true;
		jQuery.ajax({
			url: processUrl,
			type: 'POST',
			data: {
				action: 'claim_bonus_account',
				grant_id: offer.grant_id,
				agree: 1,
				claim_amount: claimAmt
			},
			success: function (out) {
				var obj = null;
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) {}
				btn.disabled = false;
				if (!obj || obj.ret != 1) {
					window.DropShowToast((obj && obj.mes) ? obj.mes : 'Could not claim bonus', 'error');
					return;
				}
				closeModal();
				window.DropBonusAccount.hideOffer();
				window.DropBonusAccount.updateActive(
					obj.bonus_balance_display,
					obj.bonus_wager_remaining_display,
					typeof obj.bonus_progress_pct !== 'undefined' ? obj.bonus_progress_pct : 0, null, obj.bonus_wager_total
				);
				if (typeof obj.balance_display !== 'undefined') {
					if (typeof window.updateBalanceDisplays === 'function') {
						window.updateBalanceDisplays(obj.balance_display);
					} else if (jQuery('#balance').length) {
						jQuery('#balance').html(obj.balance_display);
					}
				}
				if (typeof window.dropShowAlert === 'function') {
					window.dropShowAlert(obj.mes || 'Bonus claimed into your BONUS ACCOUNT', 'success');
				} else {
					window.DropShowToast(obj.mes || 'Bonus claimed into your BONUS ACCOUNT', 'success');
				}
			},
			error: function () {
				btn.disabled = false;
				window.DropShowToast('Request failed', 'error');
			}
		});
	});
})();
