jQuery(function($) { // تنفيذ الدالة عند اكتمال تحميل شجرة المستند (DOM Ready) مع تمرير jQuery كـ $
	$('#drop_faucet_subtabs').on('click', '.drop-faucet-subtab', function() { // ربط النقر على التبويبات الفرعية داخل قسم الصنبور
		var sub = $(this).data('subtab'); // قراءة اسم التبويب الفرعي من السمة data-subtab
		$('#drop_faucet_subtabs .drop-faucet-subtab').removeClass('active').attr('aria-pressed', 'false'); // إلغاء تنشيط جميع التبويبات الفرعية وتحديث حالة الوصولية
		$(this).addClass('active').attr('aria-pressed', 'true'); // تمييز التبويب الفرعي المضغوط كـ نشط وتعيين aria-pressed إلى true
		if (sub === 'bonus_roll') { // إذا كان التبويب المختار هو لفات المكافأة (bonus_roll)
			$('#drop_faucet_panel').hide(); // إخفاء لوحة الصنبور العادي
			$('#drop_bonus_roll_panel').show(); // إظهار لوحة لفات المكافأة
		} else { // إذا كان التبويب المختار هو الصنبور العادي
			$('#drop_bonus_roll_panel').hide(); // إخفاء لوحة لفات المكافأة
			$('#drop_faucet_panel').show(); // إظهار لوحة الصنبور العادي
		} // نهاية شرط التبويب الفرعي
	}); // نهاية مستمع النقر على التبويبات الفرعية

	var freeSpins = 10; // الرصيد الابتدائي المتاح من اللفات المجانية
	var multiSpins = 1; // عدد اللفات المستخدمة في الضغطة الواحدة (الافتراضي 1 لفة)
	var bonusClaiming = false; // متغير منطقي يمنع إرسال طلب لفة مكافأة جديد قبل انتهاء الطلب الحالي

	function syncBonusRollBtn() { // دالة لمزامنة حالة زر اللف (تفعيل/تعطيل) وتحديث رصيد اللفات المعروض
		var $btn = $('#freespin_roll_btn'); // جلب عنصر زر التشغيل للفة المجانية
		if (freeSpins > 0 && !bonusClaiming) { // إذا كان هناك رصيد لفات أكبر من صفر ولا توجد عملية جارية حالياً
			$btn.prop('disabled', false).css('opacity', 1); // تفعيل الزر وإظهاره بشفافية كاملة (1)
		} else { // إذا نفد الرصيد أو كانت هناك عملية جارية
			$btn.prop('disabled', true).css('opacity', 0.5); // تعطيل الزر وتخفيض شفافيته إلى 0.5
		} // نهاية شرط حالة الزر
		$('#freespin_balance').text(freeSpins); // تحديث رصيد اللفات المجانية داخل لوحة المكافأة
		$('#drop_subtab_bonus_spins').text(freeSpins); // تحديث شارة عدد اللفات على التبويب الفرعي
	} // نهاية دالة syncBonusRollBtn

	$('.freespin-multi-btn').on('click', function() { // عند النقر على أحد أزرار اختيار مضاعف اللفات (مثل x1، x5...)
		multiSpins = parseInt($(this).data('spins'), 10) || 1; // قراءة عدد اللفات المختار من data-spins أو اعتماد 1 كافتراضي
		$('.freespin-multi-btn').removeClass('active').attr('aria-pressed', 'false'); // إلغاء تنشيط جميع أزرار اختيار المضاعف
		$(this).addClass('active').attr('aria-pressed', 'true'); // تنشيط الزر المختار وتحديث aria-pressed
	}); // نهاية مستمع أزرار عدد اللفات

	function animateBonusRoll(finalDigits, callback) { // دالة لتحريك عداد الأرقام الخمسة عشوائياً ثم تثبيته على الرقم النهائي وتنفيذ callback
		$('#freespin_digits').addClass('drop-digits-visible').show(); // إظهار حاوية خانات الأرقام الخمسة
		var digits = ['#freespin_first_digit','#freespin_second_digit','#freespin_third_digit','#freespin_fourth_digit','#freespin_fifth_digit']; // مصفوفة بمحددات خانات الأرقام الخمس
		var ticks = 0; // عداد لعدد خطوات الحركة العشوائية
		var timer = setInterval(function() { // تشغيل مؤقت يتكرر كل 70 مللي ثانية لتغيير الأرقام
			for (var i = 0; i < digits.length; i++) { // المرور على الخانات الخمس
				$(digits[i]).text(Math.floor(Math.random() * 10)); // وضع رقم عشوائي من 0 إلى 9 في كل خانة
			} // نهاية حلقة الخانات
			ticks++; // زيادة عداد الخطوات
			if (ticks > 18) { // بعد مرور أكثر من 18 خطوة حركة (حوالي 1.3 ثانية)
				clearInterval(timer); // إيقاف مؤقت الحركة العشوائية
				if (finalDigits && finalDigits.length === 5) { // إذا توفرت مصفوفة الأرقام النهائية الصحيحة (5 خانات)
					for (var j = 0; j < 5; j++) $(digits[j]).text(finalDigits[j]); // تثبيت كل خانة على رقمها النهائي الفعلي القادم من الخادم
				} // نهاية شرط الأرقام النهائية
				if (typeof callback === 'function') callback(); // استدعاء دالة callback بعد انتهاء الحركة لعرض المكافأة
			} // نهاية شرط التوقف
		}, 70); // تكرار كل 70 مللي ثانية
	} // نهاية دالة animateBonusRoll

	function claimOneBonus(spins, done) { // دالة لإرسال طلب AJAX للمطالبة بعدد spins من لفات المكافأة
		$.ajax({ // إرسال طلب AJAX
			url: BASE_URL + 'process.php', // رابط ملف المعالجة process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=claim_bonus_faucet&spins=' + encodeURIComponent(spins), // إرسال إجراء claim_bonus_faucet وعدد اللفات
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير لتخزين الرد المحلل
				try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل نص الرد كـ JSON
					done(null, 'Invalid server response.'); // إبلاغ المتصل برسالة استجابة غير صالحة عند الفشل
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret != 1) { // إذا رفض الخادم العملية (ret != 1)
					done(null, obj.mes || 'Bonus roll failed.'); // تمرير رسالة الخطأ إلى done
					return; // الخروج
				} // نهاية شرط الفشل
				done(obj, null); // تمرير كائن النتيجة الناجحة إلى done مع عدم وجود خطأ
			}, // نهاية دالة success
			error: function() { done(null, 'Request timed out.'); } // تمرير رسالة انتهاء المهلة عند فشل الاتصال بالخادم
		}); // نهاية $.ajax
	} // نهاية دالة claimOneBonus

	$('#freespin_roll_btn').on('click', function() { // ربط حدث النقر على زر تشغيل لفة المكافأة #freespin_roll_btn
		if (bonusClaiming || freeSpins <= 0) return; // الخروج إذا كانت هناك لفة قيد التنفيذ أو نفد رصيد اللفات
		var times = Math.min(multiSpins, freeSpins); // حساب عدد اللفات الفعلي بأخذ الأصغر بين المختار والرصيد المتاح
		if (times < 1) return; // الخروج إذا كان العدد أقل من 1
		bonusClaiming = true; // تعيين حالة التنفيذ إلى true
		syncBonusRollBtn(); // تحديث الزر ليصبح معطلاً أثناء التشغيل

		claimOneBonus(times, function(obj, err) { // إرسال طلب المطالبة باللفات إلى الخادم
			if (err) { // إذا حدث خطأ في الطلب أو الرد
				dropShowAlert(err, 'error'); // عرض رسالة الخطأ للمستخدم
				bonusClaiming = false; // إعادة ضبط حالة التنفيذ
				syncBonusRollBtn(); // إعادة تفعيل الزر
				return; // الخروج
			} // نهاية شرط الخطأ
			var rollStr = String(obj.num || ''); // تحويل الرقم الفائز العائد من الخادم إلى نص
			var finalDigits = /^\d{5}$/.test(rollStr) ? rollStr.split('') : null; // التحقق من أنه مكون من 5 أرقام وتقسيمه لمصفوفة من 5 خانات
			animateBonusRoll(finalDigits, function() { // تشغيل حركة تدوير الأرقام ثم تنفيذ التالي عند توقفها
				var rewardText = obj.reward_bnb !== undefined // التحقق من وجود قيمة المكافأة reward_bnb في الرد
					? formatTokenAmount(obj.reward_bnb) // تنسيق قيمة المكافأة باستخدام formatTokenAmount
					: '0'; // أو استخدام '0' إذا لم تتوفر
				if (obj.balance !== undefined) { // إذا أعاد الخادم الرصيد المحدث
					dropUpdateBalance(obj.balance); // تحديث رصيد المستخدم في الواجهة
				} // نهاية شرط تحديث الرصيد
				if (obj.free_spins !== undefined) { // إذا أعاد الخادم الرصيد الجديد للفات المجانية
					freeSpins = parseInt(obj.free_spins, 10) || 0; // تحديث المتغير المحلي freeSpins
				} // نهاية شرط تحديث اللفات المجانية
				window.DropShowToast(obj.mes || ((window.dl ? window.dl('faucet.you_won') : 'You won') + ' ' + rewardText + ' ' + TOKEN_SYMBOL + '!')); // عرض إشعار (Toast) بالفوز والمبلغ المكتسب
				bonusClaiming = false; // إنهاء حالة التنفيذ
				syncBonusRollBtn(); // تحديث حالة زر اللف والرصيد المعروض
			}); // نهاية callback حركة الأرقام
		}); // نهاية استدعاء claimOneBonus
	}); // نهاية مستمع النقر على زر اللف

	$('.freespin-task-start').on('click', function(e) { // عند النقر على رابط/زر الحصول على لفات من المهام
		e.preventDefault(); // منع السلوك الافتراضي للرابط
		if (typeof DropSwitchPageTabs === 'function') { // التحقق من وجود دالة التنقل بين التبويبات
			DropSwitchPageTabs('tasks'); // الانتقال مباشرة إلى تبويب المهام
		} // نهاية شرط الدالة
	}); // نهاية مستمع الانتقال للمهام

	syncBonusRollBtn(); // مزامنة حالة زر اللف ورصيد اللفات مبدئياً عند جاهزية الصفحة
}); // نهاية دالة جاهزية المستند (DOM Ready)