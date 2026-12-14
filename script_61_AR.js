(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var queue = []; // مصفوفة طابور لتخزين أحداث الترقية وعرضها بالتتابع
	var showing = false; // متغير منطقي يحدد هل توجد نافذة ترقية معروضة حالياً أم لا
	var subTpl = "Congratulations! You reached {LEVEL}."; // قالب نصي للرسالة الفرعية يحتوي على متغير {LEVEL} لاستبداله باسم المستوى
	var spinsTpl = "+{SPINS} free spins"; // قالب نصي لمكافأة اللفات المجانية يحتوي على {SPINS} لاستبداله بعدد اللفات
	var bootEvents = []; // مصفوفة لتخزين أحداث الترقية الأولية عند تحميل الصفحة

	function syncSpins(n) { // دالة لمزامنة وتحديث رصيد اللفات المجانية في الواجهة
		n = parseInt(n, 10); // تحويل القيمة المُمررة n إلى عدد صحيح بالنظام العشري
		if (isNaN(n)) return; // الخروج من الدالة إذا لم تكن القيمة رقماً صالحاً
		$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(n); // تحديث النص في عناصر عرض رصيد اللفات المجانية بالرقم n
		var $roll = $('#freespin_roll_btn'); // جلب عنصر زر التشغيل/اللف وحفظه في متغير
		if ($roll.length) { // التحقق من وجود زر اللف في الصفحة
			$roll.prop('disabled', n <= 0); // تعطيل الزر إذا كان الرصيد صفراً أو أقل، وتفعيله إذا كان أكبر من صفر
			$roll.css('opacity', n <= 0 ? '0.5' : ''); // خفض شفافية الزر إلى 0.5 عند نفاد الرصيد أو إرجاعها للوضع الطبيعي
		} // نهاية شرط التحقق من وجود زر اللف
	} // نهاية دالة syncSpins

	function showModal() { // دالة لفتح نافذة الترقية المنبثقة
		if (typeof window.DropOpenReveal === 'function') { // التحقق من وجود دالة فتح النوافذ المخصصة DropOpenReveal
			window.DropOpenReveal('drop_level_up_modal'); // استدعاء الدالة المخصصة لفتح نافذة الترقية
			return; // الخروج من الدالة بعد فتح النافذة
		} // نهاية شرط الدالة المخصصة
		$('#drop_level_up_modal').addClass('open').show(); // خطة بديلة: إضافة الصنف open وإظهار عنصر النافذة يدوياً
		$('.reveal-modal-bg').first().addClass('open').show(); // خطة بديلة: إظهار أول خلفية مظللة للنافذة المنبثقة
	} // نهاية دالة showModal

	function closeModal() { // دالة لإغلاق نافذة الترقية المنبثقة
		var $btn = $('#drop_level_up_modal > .close-reveal-modal'); // البحث عن زر الإغلاق المباشر داخل نافذة الترقية
		if ($btn.length) $btn.trigger('click'); // إذا وُجد زر الإغلاق يتم محاكاة النقر عليه لإغلاق النافذة
		else { // في حال عدم وجود زر الإغلاق
			$('#drop_level_up_modal').removeClass('open').hide(); // إزالة الصنف open وإخفاء نافذة الترقية يدوياً
			$('.reveal-modal-bg').removeClass('open').hide(); // إزالة الصنف open وإخفاء الخلفية المظللة يدوياً
		} // نهاية جملة else
	} // نهاية دالة closeModal

	function fillEvent(ev) { // دالة لتعبئة بيانات حدث الترقية ev داخل عناصر النافذة
		var level = (ev && ev.level_name) ? String(ev.level_name) : ''; // استخراج اسم المستوى وتحويله لنص، أو نص فارغ إن لم يوجد
		var spins = (ev && ev.free_spins !== undefined) ? parseInt(ev.free_spins, 10) : 0; // استخراج عدد اللفات المجانية وتحويله لرقم صحيح، أو 0 إن لم يوجد
		if (isNaN(spins)) spins = 0; // ضبط عدد اللفات إلى 0 في حال فشل التحويل الرقمي
		$('#drop_level_up_sub').text(String(subTpl).replace(/\{LEVEL\}/g, level)); // استبدال {LEVEL} باسم المستوى في القالب ووضعه في العنصر الفرعي
		$('#drop_level_up_level').text(level); // عرض اسم المستوى داخل العنصر المخصص للمستوى
		if (spins > 0) { // التحقق مما إذا كان هناك لفات مجانية أكبر من صفر
			$('#drop_level_up_reward').text(String(spinsTpl).replace(/\{SPINS\}/g, String(spins))).show(); // استبدال {SPINS} بعدد اللفات وعرض عنصر المكافأة
		} else { // في حال عدم وجود لفات مجانية
			$('#drop_level_up_reward').hide().text(''); // إخفاء عنصر المكافأة وتفريغ نصه
		} // نهاية شرط التحقق من وجود لفات مجانية
	} // نهاية دالة fillEvent

	function showNext() { // دالة لعرض حدث الترقية التالي من الطابور
		if (showing) return; // التوقف إذا كانت هناك نافذة ترقية معروضة بالفعل
		if (!queue.length) return; // التوقف إذا كان طابور الأحداث فارغاً
		/* Wait for daily-login / other modals so we don't steal focus */ // انتظار إغلاق نافذة الدخول اليومي أو أي نافذة أخرى حتى لا نسرق التركيز منها
		if ($('.reveal-modal.open').not('#drop_level_up_modal').length) { // التحقق من وجود أي نافذة منبثقة أخرى مفتوحة حالياً غير نافذة الترقية
			setTimeout(showNext, 500); // إعادة محاولة استدعاء showNext بعد 500 مللي ثانية
			return; // الخروج مؤقتاً لحين انتهاء المهلة
		} // نهاية شرط التحقق من النوافذ الأخرى المفتوحة
		showing = true; // تعيين حالة العرض إلى true لمنع تداخل نافذتين
		fillEvent(queue.shift()); // سحب أول حدث من بداية الطابور وتعبئة بياناته في النافذة
		showModal(); // فتح وإظهار نافذة الترقية
	} // نهاية دالة showNext

	window.DropShowLevelUps = function(events, freeSpinsTotal) { // تعريف دالة عامة على window لإضافة أحداث الترقية وتحديث الرصيد
		if (!$.isArray(events) || !events.length) { // التحقق مما إذا كانت events ليست مصفوفة أو كانت فارغة
			if (freeSpinsTotal !== undefined && freeSpinsTotal !== null) syncSpins(freeSpinsTotal); // تحديث رصيد اللفات المجانية فقط إذا تم تمريره
			return; // الخروج من الدالة لعدم وجود أحداث ترقية
		} // نهاية شرط التحقق من صحة المصفوفة
		for (var i = 0; i < events.length; i++) { // حلقة تكرارية للمرور على جميع أحداث الترقية المستلمة
			queue.push(events[i]); // إضافة كل حدث ترقية إلى نهاية الطابور queue
		} // نهاية الحلقة التكرارية
		if (freeSpinsTotal !== undefined && freeSpinsTotal !== null) syncSpins(freeSpinsTotal); // مزامنة رصيد اللفات المجانية في الواجهة إذا تم تمريره
		if (typeof window.DropUpdateFaucetLevelTable === 'function' && events.length) { // التحقق من وجود دالة تحديث جدول المستويات وتوفر أحداث
			var last = events[events.length - 1]; // جلب آخر حدث في المصفوفة لأنه يمثل أحدث مستوى
			if (last && last.user_level) { // التحقق من احتواء الحدث الأخير على قيمة user_level
				window.DropUpdateFaucetLevelTable(last.user_level); // استدعاء دالة تحديث جدول المستويات بالمستوى الجديد
			} // نهاية شرط التحقق من user_level
		} // نهاية شرط التحقق من دالة تحديث الجدول
		setTimeout(showNext, showing ? 0 : 400); // جدولة تشغيل showNext فوراً إذا كان العرض جارياً أو بعد 400 مللي ثانية إذا لم يكن جارياً
	}; // نهاية الدالة العامة DropShowLevelUps

	$(function() { // دالة تُنفّذ عند اكتمال تحميل عناصر الصفحة (DOM Ready)
		$(document).on('click', '#drop_level_up_ok_btn', function(e) { // ربط حدث النقر على زر الموافقة inside نافذة الترقية
			e.preventDefault(); // منع السلوك الافتراضي للزر (مثل إرسال نموذج أو التنقل)
			closeModal(); // استدعاء دالة إغلاق النافذة
		}); // نهاية مستمع النقر على زر الموافقة
		$(document).on('closed.drop.reveal', '#drop_level_up_modal', function() { // الاستماع لحدث الإغلاق المخصص لنافذة الترقية
			showing = false; // إعادة ضبط حالة العرض إلى false للسماح بعرض الحدث التالي
			setTimeout(showNext, 200); // الانتظار 200 مللي ثانية ثم عرض الحدث التالي من الطابور
		}); // نهاية مستمع حدث الإغلاق المخصص
		// Fallback if custom close event is not fired: poll after close click // خطة بديلة إذا لم ينطلق حدث الإغلاق المخصص: التحقق بعد النقر على الإغلاق
		$(document).on('click', '#drop_level_up_modal > .close-reveal-modal, #drop_level_up_ok_btn', function() { // ربط حدث النقر على زر الإغلاق × أو زر الموافقة
			setTimeout(function() { // الانتظار لفترة قصيرة للتحقق من إتمام الإغلاق
				if (!$('#drop_level_up_modal').hasClass('open')) { // التحقق من أن النافذة لم تعد تحمل الصنف open (أي أُغلقت)
					showing = false; // إعادة ضبط حالة العرض إلى false
					showNext(); // محاولة عرض الحدث التالي في الطابور
				} // نهاية شرط التحقق من إغلاق النافذة
			}, 350); // تنفيذ الفحص بعد 350 مللي ثانية من النقر
		}); // نهاية مستمع النقر للخطة البديلة

		if ($.isArray(bootEvents) && bootEvents.length) { // التحقق من وجود أحداث ترقية أولية في bootEvents عند تحميل الصفحة
			setTimeout(function() { // تأخير التنفيذ قليلاً بعد تحميل الصفحة
				window.DropShowLevelUps(bootEvents); // استدعاء الدالة العامة لعرض الأحداث الأولية
			}, 900); // تنفيذ الاستدعاء بعد 900 مللي ثانية
		} // نهاية شرط الأحداث الأولية
	}); // نهاية دالة جاهزية المستند (DOM Ready)
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها