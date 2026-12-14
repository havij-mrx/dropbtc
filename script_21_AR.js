(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var claiming = false; // متغير منطقي (علم) لمنع إرسال أكثر من طلب مطالبة بالصنبور في وقت واحد
	var nextClaimSec = 0; // عدد الثواني المتبقية حتى المطالبة التالية (0 يعني جاهز للمطالبة الآن)
	var countdownTimer = null; // مرجع مؤقت العد التنازلي لصنبور الساعة
	var faucetCaptchaEnabled = true; // متغير يحدد هل التحقق الأمني (Captcha) مفعّل للمطالبة بالصنبور أم لا
	var faucetPageTitle = document.title.replace(/^\d+m:\d+s\s+-\s+/, ''); // حفظ عنوان الصفحة الأصلي بعد إزالة أي عدّاد وقت سابق من بدايته

	window.DropShowClaimToast = function(reward, points) { // دالة عامة لعرض إشعار (Toast) بمبلغ المكافأة ونقاط RP المكتسبة
		var key = points > 0 ? 'faucet.claimed_alert_rp' : 'faucet.claimed_alert'; // اختيار مفتاح الترجمة المناسب حسب وجود نقاط مكافأة RP أم لا
		var fallback = points > 0 // النص الإنجليزي الاحتياطي في حال عدم توفر الترجمة
			? 'You claimed {AMOUNT} {TOKEN_UPPER} and {RP} RP!' // نص احتياطي عند الفوز بمبلغ ونقاط RP
			: 'You claimed {AMOUNT} {TOKEN_UPPER}!'; // نص احتياطي عند الفوز بمبلغ فقط
		var message = (window.dl ? window.dl(key, fallback) : fallback) // جلب النص المترجم عبر دالة window.dl أو استخدام النص الاحتياطي
			.replace(/\{AMOUNT\}/g, reward) // استبدال {AMOUNT} بقيمة المكافأة
			.replace(/\{RP\}/g, String(points)) // استبدال {RP} بعدد نقاط المكافآت
			.replace(/\{TOKEN_UPPER\}/g, TOKEN_SYMBOL); // استبدال {TOKEN_UPPER} برمز العملة

		window.DropShowToast(message); // استدعاء دالة عرض الإشعار المنبثق بالرسالة النهائية
	}; // نهاية الدالة العامة DropShowClaimToast

	function renderFaucetCaptcha() { // دالة لتهيئة وعرض كابتشا الصنبور
		if (!faucetCaptchaEnabled || !window.DropCaptcha) return; // الخروج إذا كانت الكابتشا معطلة أو لم تتوفر مكتبة DropCaptcha
		DropCaptcha.initSlot('faucet'); // تهيئة خانة الكابتشا المخصصة للصنبور
	} // نهاية دالة renderFaucetCaptcha
	function resetFaucetCaptcha() { // دالة لإعادة تعيين كابتشا الصنبور بعد استخدامها أو عند الخطأ
		if (!faucetCaptchaEnabled || !window.DropCaptcha) return; // الخروج إذا كانت الكابتشا معطلة أو غير متوفرة
		DropCaptcha.reset('faucet'); // إعادة ضبط كابتشا الصنبور
	} // نهاية دالة resetFaucetCaptcha
	function getFaucetCaptchaQuery() { // دالة لاستخراج معاملات الكابتشا الجاهزة للإرسال مع الطلب
		if (!faucetCaptchaEnabled) return { ok: true, qs: '' }; // إذا كانت الكابتشا معطلة تُرجع نجاحاً مع نص استعلام فارغ
		if (!window.DropCaptcha) return { ok: false, qs: '' }; // إذا كانت مفعلة لكن DropCaptcha غير محمّلة تُرجع فشلاً
		return DropCaptcha.buildQuery('faucet'); // بناء وإرجاع كائن نتيجة التحقق وسلسلة الاستعلام الخاصة بكابتشا الصنبور
	} // نهاية دالة getFaucetCaptchaQuery
	if (faucetCaptchaEnabled && true) { // شرط تهيئة الكابتشا مبدئياً عند تحميل السكربت
		renderFaucetCaptcha(); // رسم الكابتشا في خانة الصنبور
	} // نهاية شرط التهيئة الأولية للكابتشا

	function renderCountdown(sec) { // دالة لتحديث عرض الدقائق والثواني في الصفحة وفي عنوان التبويب
		sec = Math.max(0, Math.floor(sec)); // ضمان أن الثواني عدد صحيح غير سالب
		var minutes = Math.floor(sec / 60); // حساب الدقائق المتبقية
		var seconds = sec % 60; // حساب الثواني المتبقية بعد الدقائق
		$('#drop_countdown_minutes').text(String(minutes).padStart(2, '0')); // عرض الدقائق بصيغة خانتين (مثل 05)
		$('#drop_countdown_seconds').text(String(seconds).padStart(2, '0')); // عرض الثواني بصيغة خانتين (مثل 09)
		document.title = minutes + 'm:' + seconds + 's - ' + faucetPageTitle; // تحديث عنوان تبويب المتصفح لإظهار الوقت المتبقي
	} // نهاية دالة renderCountdown

	function showWait(seconds) { // دالة لتفعيل حالة الانتظار وتشغيل مؤقت العد التنازلي حتى المطالبة القادمة
		nextClaimSec = seconds; // حفظ عدد ثواني الانتظار المطلوبة
		$('#free_play_form_button').hide().prop('disabled', true); // إخفاء زر المطالبة وتعطيله
		$('#freeplay_form_captcha_wrap').hide(); // إخفاء حاوية الكابتشا أثناء فترة الانتظار
		$('#wait').show(); // إظهار حاوية عداد الانتظار
		renderCountdown(nextClaimSec); // تحديث العداد فوراً بالثانية الابتدائية
		if (countdownTimer) clearInterval(countdownTimer); // إيقاف أي مؤقت سابق قبل بدء مؤقت جديد
		countdownTimer = setInterval(function() { // تشغيل مؤقت يتكرر كل ثانية
			nextClaimSec -= 1; // إنقاص الوقت المتبقي بمقدار ثانية واحدة
			if (nextClaimSec <= 0) { // عند انتهاء وقت الانتظار ووصول العداد للصفر
				clearInterval(countdownTimer); // إيقاف المؤقت
				countdownTimer = null; // تفريغ مرجع المؤقت
				document.title = faucetPageTitle; // استعادة عنوان الصفحة الأصلي بدون عداد
				$('#wait').hide(); // إخفاء حاوية الانتظار
				$('#free_play_form_button').show().prop('disabled', false); // إعادة إظهار وتفعيل زر المطالبة
				if (faucetCaptchaEnabled) { // إذا كانت الكابتشا مفعّلة
					$('#freeplay_form_captcha_wrap').css('display', 'block'); // إظهار حاوية الكابتشا مجدداً
					renderFaucetCaptcha(); // التأكد من تهيئة الكابتشا
					resetFaucetCaptcha(); // إعادة تعيين الكابتشا لتحدٍّ جديد
				} // نهاية شرط الكابتشا
				return; // الخروج من دورة المؤقت
			} // نهاية شرط انتهاء العداد
			renderCountdown(nextClaimSec); // تحديث عرض العد التنازلي بالثانية الجديدة
		}, 1000); // تنفيذ كل 1000 مللي ثانية (كل ثانية)
	} // نهاية دالة showWait

	if (nextClaimSec > 0) { // التحقق عند بدء التشغيل مما إذا كان هناك وقت انتظار متبقٍ
		showWait(nextClaimSec); // تشغيل شاشة الانتظار والعداد التنازلي تلقائياً
	} // نهاية شرط الانتظار المبدئي

	(function(w){var K=[167,62,81,194,25,107,244,8];function enc(s){var o="",i;for(i=0;i<s.length;i++)o+=String.fromCharCode(s.charCodeAt(i)^K[i&7]^(i&15));return "3."+w.btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}function xy(list){if(list&&list[0]&&typeof list[0].pageX==="number")return [Math.round(list[0].pageX),Math.round(list[0].pageY)];return null;}function pt(e){var x="",y="",p="",tr="",src=(e&&e.originalEvent)?e.originalEvent:e,t,k;if(e&&typeof e.pageX==="number"&&typeof e.pageY==="number"){x=Math.round(e.pageX);y=Math.round(e.pageY);}if(src){k=atob("aXNUcnVzdGVk");if(typeof src[k]==="boolean")tr=src[k]?"1":"0";if(src.pointerType)p=String(src.pointerType);else if(src.touches||src.changedTouches||(src.type&&String(src.type).indexOf("touch")===0))p="touch";else if(typeof src.pageX==="number")p="mouse";t=xy(src.changedTouches)||xy(src.touches);if(t){x=t[0];y=t[1];if(!p)p="touch";}else if(typeof src.pageX==="number"&&typeof src.pageY==="number"){x=Math.round(src.pageX);y=Math.round(src.pageY);}}return {x:x,y:y,p:p,tr:tr};}w._pt=function(e){w._uiS=pt(e);w._uiT=Date.now();};w._cs=function(e){var info=pt(e),h,wd,v,n="",i;if((info.x===""||info.y==="")&&w._uiS&&w._uiS.x!=="")info=w._uiS;h=(w._uiT)?String(Math.max(0,Date.now()-w._uiT)):"";wd=(typeof navigator!=="undefined"&&navigator[atob("d2ViZHJpdmVy")])?"1":"0";v=(typeof document!=="undefined"&&document[atob("aGlkZGVu")])?"0":"1";for(i=0;i<3;i++)n+=String.fromCharCode(97+((Math.random()*26)|0));return enc([info.x,info.y,info.p||"",info.tr||"",wd,v,h,n].join("|"));};})(window);	$('#free_play_form_button').on('pointerdown touchstart mousedown', function(e){ // دالة مضغوطة لمكافحة البوتات (تُعرّف _pt لتسجيل إحداثيات ووقت الضغط و_cs لتشفير بيانات النقر: الإحداثيات، نوع المؤشر، isTrusted، webdriver، رؤية الصفحة، مدة الضغطة، وعشوائية بـ XOR+Base64)، ثم تربط حدث بداية الضغط على زر المطالبة
		if(typeof window._pt === 'function') window._pt(e); // تسجيل بيانات ووقت بداية اللمس أو الضغط بالماوس قبل حدوث النقر الكامل
	}); // نهاية مستمع بداية الضغط على زر المطالبة
	$('#free_play_form_button').on('click', function(e) { // ربط حدث النقر الكامل على زر المطالبة بالصنبور #free_play_form_button
		if (claiming || $(this).prop('disabled')) return; // الخروج فوراً إذا كان هناك طلب جارٍ أو كان الزر معطلاً
		var captchaQ = getFaucetCaptchaQuery(); // فحص حالة الكابتشا وبناء سلسلة الاستعلام الخاصة بها
		if (faucetCaptchaEnabled && !captchaQ.ok) { // إذا كانت الكابتشا مفعّلة ولم يكملها المستخدم بعد
			dropShowAlert(window.dl ? window.dl('faucet.captcha_required') : 'Please complete the captcha first!', 'error'); // تنبيه المستخدم بضرورة حل الكابتشا أولاً
			return; // إيقاف الإرسال
		} // نهاية شرط الكابتشا
		claiming = true; // تعيين حالة المطالبة إلى true لمنع النقر المزدوج
		var $btn = $(this); // حفظ مرجع الزر
		$btn.prop('disabled', true); // تعطيل الزر مؤقتاً أثناء الإرسال
		$('.free_play_element').hide(); // إخفاء عناصر نموذج اللعب المجاني مؤقتاً أثناء المعالجة

		var postData = 'action=claim_hourly_faucet'; // بناء نص البيانات المرسلة: إجراء المطالبة بصنبور الساعة
		if (typeof window._cs === 'function') { // إذا توفرت دالة توليد بصمة النقر _cs
			postData += '&cs=' + encodeURIComponent(window._cs(e)); // إرفاق المعامل الأمني cs مشفراً
		} // نهاية شرط _cs
		if (faucetCaptchaEnabled) { // إذا كانت الكابتشا مفعّلة
			postData += captchaQ.qs; // إلحاق معاملات الكابتشا بنص البيانات المرسلة
		} // نهاية شرط إرفاق الكابتشا
		$.ajax({ // إرسال طلب AJAX إلى الخادم لتنفيذ المطالبة
			url: BASE_URL + 'process.php', // عنوان ملف المعالجة process.php
			type: 'POST', // نوع الطلب POST
			data: postData, // البيانات المرسلة
			success: function(out) { // دالة تُنفّذ عند استلام رد الخادم
				var obj; // متغير لتخزين كائن JSON المحلل
				try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل النص إلى كائن JSON
					dropShowAlert('Invalid server response.', 'error'); // عرض رسالة استجابة غير صالحة عند فشل التحليل
					$('.free_play_element').show(); // إعادة إظهار عناصر الصنبور
					$btn.prop('disabled', false); // إعادة تفعيل زر المطالبة
					claiming = false; // تحرير حالة المطالبة
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret != 1) { // إذا رفض الخادم المطالبة (ret != 1)
					dropShowAlert(obj.mes || (window.dl ? window.dl('faucet.err_claim') : 'Claim failed.'), 'error'); // عرض رسالة الخطأ القادمة من الخادم أو رسالة فشل افتراضية
					var waitSec = obj.wait || (obj.debug && obj.debug.seconds_remaining); // استخراج ثواني الانتظار المتبقية إن أرجعها الخادم
					if (obj.error_code === 'wait_required' && waitSec) { // إذا كان سبب الرفض هو وجوب الانتظار وتوفرت الثواني المتبقية
						showWait(parseInt(waitSec, 10) || 3600); // تفعيل شاشة العد التنازلي بالثواني المتبقية
					} else { // لأي خطأ آخر (مثل خطأ كابتشا)
						$('.free_play_element').show(); // إعادة إظهار عناصر الصنبور
						resetFaucetCaptcha(); // إعادة تعيين الكابتشا لمحاولة جديدة
						$btn.prop('disabled', false); // إعادة تفعيل زر المطالبة
					} // نهاية شرط نوع الخطأ
					claiming = false; // تحرير حالة المطالبة
					return; // الخروج
				} // نهاية شرط فشل المطالبة
				var reward = obj.reward !== undefined ? formatTokenAmount(obj.reward) : '0'; // تنسيق مبلغ المكافأة المكتسب
				var rpWon = obj.rp_won !== undefined ? parseInt(obj.rp_won, 10) : 0; // قراءة عدد نقاط المكافآت RP المكتسبة
				window.DropShowClaimToast(reward, rpWon); // عرض إشعار التهنئة بالمكافأة والنقاط
				if (obj.balance !== undefined) { // إذا أعاد الخادم الرصيد المحدث
					dropUpdateBalance(obj.balance); // تحديث رصيد المستخدم في الواجهة
				} // نهاية شرط تحديث الرصيد
				if (obj.reward_points !== undefined && typeof dropUpdateRewardPoints === 'function') { // إذا أعاد الخادم رصيد نقاط المكافآت المحدث
					dropUpdateRewardPoints(obj.reward_points); // تحديث نقاط المكافآت في الواجهة
				} // نهاية شرط تحديث نقاط المكافآت
				showWait(typeof obj.next_claim !== 'undefined' ? parseInt(obj.next_claim, 10) : 3600); // بدء العد التنازلي للمطالبة القادمة (أو 3600 ثانية افتراضياً)
				if (typeof window.DropShowLevelUps === 'function' && obj.level_ups && obj.level_ups.length) { // إذا حدثت ترقية مستوى وتوفرت دالة عرض الترقيات
					window.DropShowLevelUps(obj.level_ups, obj.free_spins); // عرض نوافذ الترقية ومزامنة اللفات المجانية
				} else if (obj.free_spins !== undefined) { // وإلا إذا ورد عدد اللفات المجانية في الرد
					$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(parseInt(obj.free_spins, 10) || 0); // تحديث رصيد اللفات المجانية في عناصر الواجهة
				} // نهاية شرط الترقية واللفات
				claiming = false; // تحرير حالة المطالبة بعد إتمام كل شيء
			}, // نهاية دالة success
			error: function() { // دالة تُنفّذ عند فشل الاتصال بالخادم أو انتهاء المهلة
				dropShowAlert('Request timed out. Please try again.', 'error'); // عرض تنبيه انتهاء مهلة الطلب
				$('.free_play_element').show(); // إعادة إظهار عناصر الصنبور
				resetFaucetCaptcha(); // إعادة تعيين الكابتشا
				$btn.prop('disabled', false); // إعادة تفعيل زر المطالبة
				claiming = false; // تحرير حالة المطالبة
			} // نهاية دالة error
		}); // نهاية $.ajax
	}); // نهاية مستمع النقر على زر المطالبة
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها