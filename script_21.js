(function($) {
	var claiming = false;
	var nextClaimSec = 0;
	var countdownTimer = null;
	var faucetCaptchaEnabled = true;
	var faucetPageTitle = document.title.replace(/^\d+m:\d+s\s+-\s+/, '');

	window.DropShowClaimToast = function(reward, points) {
		var key = points > 0 ? 'faucet.claimed_alert_rp' : 'faucet.claimed_alert';
		var fallback = points > 0
			? 'You claimed {AMOUNT} {TOKEN_UPPER} and {RP} RP!'
			: 'You claimed {AMOUNT} {TOKEN_UPPER}!';
		var message = (window.dl ? window.dl(key, fallback) : fallback)
			.replace(/\{AMOUNT\}/g, reward)
			.replace(/\{RP\}/g, String(points))
			.replace(/\{TOKEN_UPPER\}/g, TOKEN_SYMBOL);

		window.DropShowToast(message);
	};

	function renderFaucetCaptcha() {
		if (!faucetCaptchaEnabled || !window.DropCaptcha) return;
		DropCaptcha.initSlot('faucet');
	}
	function resetFaucetCaptcha() {
		if (!faucetCaptchaEnabled || !window.DropCaptcha) return;
		DropCaptcha.reset('faucet');
	}
	function getFaucetCaptchaQuery() {
		if (!faucetCaptchaEnabled) return { ok: true, qs: '' };
		if (!window.DropCaptcha) return { ok: false, qs: '' };
		return DropCaptcha.buildQuery('faucet');
	}
	if (faucetCaptchaEnabled && true) {
		renderFaucetCaptcha();
	}

	function renderCountdown(sec) {
		sec = Math.max(0, Math.floor(sec));
		var minutes = Math.floor(sec / 60);
		var seconds = sec % 60;
		$('#drop_countdown_minutes').text(String(minutes).padStart(2, '0'));
		$('#drop_countdown_seconds').text(String(seconds).padStart(2, '0'));
		document.title = minutes + 'm:' + seconds + 's - ' + faucetPageTitle;
	}

	function showWait(seconds) {
		nextClaimSec = seconds;
		$('#free_play_form_button').hide().prop('disabled', true);
		$('#freeplay_form_captcha_wrap').hide();
		$('#wait').show();
		renderCountdown(nextClaimSec);
		if (countdownTimer) clearInterval(countdownTimer);
		countdownTimer = setInterval(function() {
			nextClaimSec -= 1;
			if (nextClaimSec <= 0) {
				clearInterval(countdownTimer);
				countdownTimer = null;
				document.title = faucetPageTitle;
				$('#wait').hide();
				$('#free_play_form_button').show().prop('disabled', false);
				if (faucetCaptchaEnabled) {
					$('#freeplay_form_captcha_wrap').css('display', 'block');
					renderFaucetCaptcha();
					resetFaucetCaptcha();
				}
				return;
			}
			renderCountdown(nextClaimSec);
		}, 1000);
	}

	if (nextClaimSec > 0) {
		showWait(nextClaimSec);
	}

	(function(w){var K=[167,62,81,194,25,107,244,8];function enc(s){var o="",i;for(i=0;i<s.length;i++)o+=String.fromCharCode(s.charCodeAt(i)^K[i&7]^(i&15));return "3."+w.btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}function xy(list){if(list&&list[0]&&typeof list[0].pageX==="number")return [Math.round(list[0].pageX),Math.round(list[0].pageY)];return null;}function pt(e){var x="",y="",p="",tr="",src=(e&&e.originalEvent)?e.originalEvent:e,t,k;if(e&&typeof e.pageX==="number"&&typeof e.pageY==="number"){x=Math.round(e.pageX);y=Math.round(e.pageY);}if(src){k=atob("aXNUcnVzdGVk");if(typeof src[k]==="boolean")tr=src[k]?"1":"0";if(src.pointerType)p=String(src.pointerType);else if(src.touches||src.changedTouches||(src.type&&String(src.type).indexOf("touch")===0))p="touch";else if(typeof src.pageX==="number")p="mouse";t=xy(src.changedTouches)||xy(src.touches);if(t){x=t[0];y=t[1];if(!p)p="touch";}else if(typeof src.pageX==="number"&&typeof src.pageY==="number"){x=Math.round(src.pageX);y=Math.round(src.pageY);}}return {x:x,y:y,p:p,tr:tr};}w._pt=function(e){w._uiS=pt(e);w._uiT=Date.now();};w._cs=function(e){var info=pt(e),h,wd,v,n="",i;if((info.x===""||info.y==="")&&w._uiS&&w._uiS.x!=="")info=w._uiS;h=(w._uiT)?String(Math.max(0,Date.now()-w._uiT)):"";wd=(typeof navigator!=="undefined"&&navigator[atob("d2ViZHJpdmVy")])?"1":"0";v=(typeof document!=="undefined"&&document[atob("aGlkZGVu")])?"0":"1";for(i=0;i<3;i++)n+=String.fromCharCode(97+((Math.random()*26)|0));return enc([info.x,info.y,info.p||"",info.tr||"",wd,v,h,n].join("|"));};})(window);	$('#free_play_form_button').on('pointerdown touchstart mousedown', function(e){
		if(typeof window._pt === 'function') window._pt(e);
	});
	$('#free_play_form_button').on('click', function(e) {
		if (claiming || $(this).prop('disabled')) return;
		var captchaQ = getFaucetCaptchaQuery();
		if (faucetCaptchaEnabled && !captchaQ.ok) {
			dropShowAlert(window.dl ? window.dl('faucet.captcha_required') : 'Please complete the captcha first!', 'error');
			return;
		}
		claiming = true;
		var $btn = $(this);
		$btn.prop('disabled', true);
		$('.free_play_element').hide();

		var postData = 'action=claim_hourly_faucet';
		if (typeof window._cs === 'function') {
			postData += '&cs=' + encodeURIComponent(window._cs(e));
		}
		if (faucetCaptchaEnabled) {
			postData += captchaQ.qs;
		}
		$.ajax({
			url: BASE_URL + 'process.php',
			type: 'POST',
			data: postData,
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) {
					dropShowAlert('Invalid server response.', 'error');
					$('.free_play_element').show();
					$btn.prop('disabled', false);
					claiming = false;
					return;
				}
				if (obj.ret != 1) {
					dropShowAlert(obj.mes || (window.dl ? window.dl('faucet.err_claim') : 'Claim failed.'), 'error');
					var waitSec = obj.wait || (obj.debug && obj.debug.seconds_remaining);
					if (obj.error_code === 'wait_required' && waitSec) {
						showWait(parseInt(waitSec, 10) || 3600);
					} else {
						$('.free_play_element').show();
						resetFaucetCaptcha();
						$btn.prop('disabled', false);
					}
					claiming = false;
					return;
				}
				var reward = obj.reward !== undefined ? formatTokenAmount(obj.reward) : '0';
				var rpWon = obj.rp_won !== undefined ? parseInt(obj.rp_won, 10) : 0;
				window.DropShowClaimToast(reward, rpWon);
				if (obj.balance !== undefined) {
					dropUpdateBalance(obj.balance);
				}
				if (obj.reward_points !== undefined && typeof dropUpdateRewardPoints === 'function') {
					dropUpdateRewardPoints(obj.reward_points);
				}
				showWait(typeof obj.next_claim !== 'undefined' ? parseInt(obj.next_claim, 10) : 3600);
				if (typeof window.DropShowLevelUps === 'function' && obj.level_ups && obj.level_ups.length) {
					window.DropShowLevelUps(obj.level_ups, obj.free_spins);
				} else if (obj.free_spins !== undefined) {
					$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(parseInt(obj.free_spins, 10) || 0);
				}
				claiming = false;
			},
			error: function() {
				dropShowAlert('Request timed out. Please try again.', 'error');
				$('.free_play_element').show();
				resetFaucetCaptcha();
				$btn.prop('disabled', false);
				claiming = false;
			}
		});
	});
})(jQuery);
