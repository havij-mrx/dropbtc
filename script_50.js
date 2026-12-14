(function($) {
	var msg = {
		referralCopied: "Referral link copied!",
		copyFailed: "Could not copy. Select and copy manually.",
		fillPassword: "Please fill in all password fields!",
		passwordChanged: "Password changed!",
		changeFailed: "Change failed.",
		invalidResponse: "Invalid server response.",
		timeout: "Request timed out. Please try again.",
		enterClientSeed: "Please enter your client seed!",
		clientSeedChanged: "Client seed changed!",
		enter2fa: "Please enter the 6-digit 2FA code!",
		faEnabled: "2FA Enabled!",
		faDisabled: "2FA Disabled!",
		failed: "Failed."	};

	$('#edit_profile_tab .drop-profile-referral-copy').on('click', async function() {
		var input = document.getElementById('drop_profile_referral_url');
		if (navigator.clipboard && navigator.clipboard.writeText) {
			try {
				await navigator.clipboard.writeText(input.value);
				dropShowAlert(msg.referralCopied, 'success');
				return;
			} catch (error) {
				// Browsers can expose the clipboard API but deny its use.
			}
		}
		input.focus();
		input.select();
		var copied = false;
		try { copied = document.execCommand('copy'); } catch (error) { /* Keep the URL selected for manual copy. */ }
		if (copied) this.focus();
		dropShowAlert(copied ? msg.referralCopied : msg.copyFailed, copied ? 'success' : 'error');
	});

	function dropCollect2faCode($group) {
		var code = '';
		$group.find('.drop-2fa-code-box').each(function() {
			code += String($(this).val() || '');
		});
		return code.replace(/[^0-9]/g, '').slice(0, 6);
	}

	function dropBind2faCodeBoxes($group) {
		var $inputs = $group.find('.drop-2fa-code-box');
		$inputs.off('.drop2fa');
		$inputs.on('input.drop2fa', function() {
			this.value = this.value.replace(/[^0-9]/g, '').slice(0, 1);
			var idx = $inputs.index(this);
			if (this.value && idx < $inputs.length - 1) {
				$inputs.eq(idx + 1).focus();
			}
		});
		$inputs.on('keydown.drop2fa', function(e) {
			var idx = $inputs.index(this);
			if (e.key === 'Backspace' && !this.value && idx > 0) {
				$inputs.eq(idx - 1).focus();
			}
		});
		$inputs.on('paste.drop2fa', function(e) {
			var pasteData = (e.originalEvent.clipboardData || window.clipboardData).getData('text');
			pasteData = String(pasteData || '').replace(/[^0-9]/g, '').slice(0, 6);
			if (pasteData.length > 1) {
				e.preventDefault();
				$inputs.each(function(index) { this.value = pasteData.charAt(index); });
				$inputs.eq(Math.min(pasteData.length, $inputs.length - 1)).focus();
			}
		});
	}

	// Submit from the action button or the keyboard through the same existing request.
	function onProfileSubmit(buttonId, submit) {
		var $button = $('#' + buttonId);
		$button.closest('form').on('submit', function(event) {
			event.preventDefault();
			if (!$button.prop('disabled')) submit.call($button[0]);
		});
	}

	onProfileSubmit('drop_change_password_btn', function() {
		var oldP = $('#drop_old_password').val();
		var newP = $('#drop_new_password').val();
		var confP = $('#drop_confirm_password').val();
		if (!oldP || !newP || !confP) { dropShowAlert(msg.fillPassword, 'error'); return; }
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true');
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=change_password&old_password=' + encodeURIComponent(oldP) + '&new_password=' + encodeURIComponent(newP) + '&confirm_password=' + encodeURIComponent(confP),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; }
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.passwordChanged : msg.changeFailed), obj.ret == 1 ? 'success' : 'error');
				if (obj.ret == 1) {
					$('#drop_old_password, #drop_new_password, #drop_confirm_password').val('');
				}
			},
			error: function() { dropShowAlert(msg.timeout, 'error'); },
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); }
		});
	});

	onProfileSubmit('drop_change_client_seed_btn', function() {
		var seed = $('#drop_client_seed').val().trim();
		if (!seed) { dropShowAlert(msg.enterClientSeed, 'error'); return; }
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true');
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=change_client_seed&client_seed=' + encodeURIComponent(seed),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; }
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.clientSeedChanged : msg.changeFailed), obj.ret == 1 ? 'success' : 'error');
			},
			error: function() { dropShowAlert(msg.timeout, 'error'); },
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); }
		});
	});

	onProfileSubmit('drop_enable_2fa_btn', function() {
		var code = dropCollect2faCode($('#drop_enable_2fa_code'));
		if (code.length !== 6) { dropShowAlert(msg.enter2fa, 'error'); return; }
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true');
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=enable_2fa_code&enable_2fa_code=' + encodeURIComponent(code),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; }
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.faEnabled : msg.failed), obj.ret == 1 ? 'success' : 'error');
				if (obj.ret == 1) {
					setTimeout(function() { window.location.reload(); }, 500);
				}
			},
			error: function() { dropShowAlert(msg.timeout, 'error'); },
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); }
		});
	});

	onProfileSubmit('drop_disable_2fa_btn', function() {
		var code = dropCollect2faCode($('#drop_disable_2fa_code'));
		if (code.length !== 6) { dropShowAlert(msg.enter2fa, 'error'); return; }
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true');
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: 'action=disable_2fa_code&disable_2fa_code=' + encodeURIComponent(code),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; }
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.faDisabled : msg.failed), obj.ret == 1 ? 'success' : 'error');
				if (obj.ret == 1) {
					setTimeout(function() { window.location.reload(); }, 500);
				}
			},
			error: function() { dropShowAlert(msg.timeout, 'error'); },
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); }
		});
	});

	var TOKEN_SYM = "BTC";
	var OTPAUTH_URL = "otpauth:\/\/totp\/Havij_Mrx@dropbtc.io?secret=5ZOTJEGQTEWG7TAF";
	var ENABLE_2FA = false;

	function initDrop2faUi() {
		$('.drop-2fa-code-group').each(function() {
			dropBind2faCodeBoxes($(this));
		});
		if (!ENABLE_2FA && typeof QRCode !== 'undefined' && $('#drop_two_factor_qrcode').length && !$('#drop_two_factor_qrcode').data('qr-ready')) {
			$('#drop_two_factor_qrcode').empty().data('qr-ready', 1);
			new QRCode('drop_two_factor_qrcode', {
				text: OTPAUTH_URL,
				width: 180,
				height: 180,
				colorDark: '#000000',
				colorLight: '#ffffff',
				correctLevel: QRCode.CorrectLevel.H
			});
			$('#drop_two_factor_qrcode').removeAttr('title');
		}
	}

	function refreshAccountTab() {
		if (!$('#edit_profile_tab').length) return;
		var sel = '#acct_stat_balance, #acct_stat_claims, #acct_stat_claimed, #acct_stat_wagered, #acct_stat_referrals, #acct_stat_commissions';
		if (typeof DropSetSkel === 'function') {
			DropSetSkel(sel, 88, 14);
		}
		if (typeof DropFetchUserSnapshot !== 'function') return;
		DropFetchUserSnapshot(function(obj) {
			if (!obj) {
				if (typeof DropRestoreSkel === 'function') DropRestoreSkel(sel);
				return;
			}
			$(sel).removeData('drop-prev-html');
			$('#acct_stat_balance').text((obj.balance_display || '0') + ' ' + TOKEN_SYM);
			$('#acct_stat_claims').text(Number(obj.claims || 0).toLocaleString('en-US'));
			$('#acct_stat_claimed').text((obj.amount_claims_display || '0') + ' ' + TOKEN_SYM);
			$('#acct_stat_wagered').text((obj.wagered_display || '0') + ' ' + TOKEN_SYM);
			$('#acct_stat_referrals').text(Number(obj.total_referrals || 0).toLocaleString('en-US'));
			$('#acct_stat_commissions').text((obj.total_referral_commissions_display || '0') + ' ' + TOKEN_SYM);
		});
		initDrop2faUi();
	}

	$(document).on('drop:tab-show', function(e, tab) {
		if (tab === 'account') refreshAccountTab();
	});

	initDrop2faUi();
})(jQuery);
