(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var granting = false; // متغير منطقي (علم) لمنع إرسال أكثر من طلب منح مكافأة في نفس الوقت

	function syncSpins(n) { // دالة لمزامنة وتحديث رصيد اللفات المجانية في الواجهة
		n = parseInt(n, 10) || 0; // تحويل القيمة n إلى عدد صحيح بالنظام العشري، أو جعلها 0 إذا فشل التحويل
		$('#freespin_balance, #drop_tasks_spin_balance, #drop_subtab_bonus_spins').text(n); // تحديث النص داخل عناصر عرض رصيد اللفات المجانية بالرقم n
		var $roll = $('#freespin_roll_btn'); // جلب عنصر زر التشغيل/اللف وحفظه في متغير
		if ($roll.length) { // التحقق من وجود زر اللف في الصفحة
			$roll.prop('disabled', n <= 0); // تعطيل الزر إذا كان الرصيد صفراً أو أقل، وتفعيله إذا كان أكبر من صفر
			$roll.css('opacity', n <= 0 ? '0.5' : ''); // خفض شفافية الزر إلى 0.5 عند نفاد الرصيد أو إرجاعها للوضع الطبيعي
		} // نهاية شرط التحقق من وجود زر اللف
	} // نهاية دالة syncSpins

	function showModal() { // دالة لفتح نافذة مكافأة تسجيل الدخول اليومي
		if (typeof window.DropOpenReveal === 'function') { // التحقق من وجود دالة فتح النوافذ المخصصة DropOpenReveal
			window.DropOpenReveal('drop_daily_login_modal'); // استدعاء الدالة المخصصة لفتح نافذة الدخول اليومي
			return; // الخروج من الدالة بعد فتح النافذة
		} // نهاية شرط الدالة المخصصة
		$('#drop_daily_login_modal').addClass('open').show(); // خطة بديلة: إضافة الصنف open وإظهار عنصر النافذة يدوياً
		$('.reveal-modal-bg').first().addClass('open').show(); // خطة بديلة: إظهار أول خلفية مظللة للنافذة المنبثقة
	} // نهاية دالة showModal

	function closeModal() { // دالة لإغلاق نافذة مكافأة تسجيل الدخول اليومي
		var $btn = $('#drop_daily_login_modal > .close-reveal-modal'); // البحث عن زر الإغلاق المباشر داخل نافذة الدخول اليومي
		if ($btn.length) $btn.trigger('click'); // إذا وُجد زر الإغلاق يتم محاكاة النقر عليه لإغلاق النافذة
		else { // في حال عدم وجود زر الإغلاق
			$('#drop_daily_login_modal').removeClass('open').hide(); // إزالة الصنف open وإخفاء نافذة الدخول اليومي يدوياً
			$('.reveal-modal-bg').removeClass('open').hide(); // إزالة الصنف open وإخفاء الخلفية المظللة يدوياً
		} // نهاية جملة else
	} // نهاية دالة closeModal

	function autoGrantDailySpin() { // دالة لإرسال طلب تلقائي للمطالبة بلفة تسجيل الدخول اليومي
		if (granting) return; // الخروج فوراً إذا كان هناك طلب جارٍ بالفعل
		granting = true; // تعيين حالة الطلب إلى true لمنع تكرار الطلب
		$.ajax({ // بدء طلب AJAX غير متزامن إلى الخادم
			type: 'POST', // تحديد نوع الطلب كـ POST
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php', // تحديد رابط المعالجة باستخدام BASE_URL إن وُجد أو '/' كافتراضي متبوعاً بـ process.php
			data: 'action=claim_task&task_code=DAILY_LOGIN', // البيانات المرسلة: إجراء المطالبة بمهمة رمزها DAILY_LOGIN
			success: function(out) { // دالة تُنفّذ عند نجاح استلام رد من الخادم
				granting = false; // إعادة ضبط حالة الطلب إلى false بعد انتهاء الاستجابة
				var res; // تعريف متغير لتخزين الاستجابة بعد تحليلها
				try { res = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { res = null; } // محاولة استخدام الرد ككائن أو تحويله من نص JSON، وجعله null عند حدوث خطأ
				if (res && res.ret == 1) { // التحقق من صحة الرد وأن الخادم أعاد رمز النجاح (ret == 1)
					if (res.free_spins !== undefined) syncSpins(res.free_spins); // تحديث رصيد اللفات المجانية في الواجهة إذا أُرجع في الرد
					showModal(); // إظهار نافذة التهنئة بمكافأة تسجيل الدخول اليومي
					if (typeof window.DropRefreshTasksPanel === 'function') { // التحقق من وجود الدالة العامة لتحديث لوحة المهام
						window.DropRefreshTasksPanel(); // استدعاء الدالة لتحديث حالة المهام في الواجهة
					} // نهاية شرط التحقق من دالة تحديث لوحة المهام
				} // نهاية شرط نجاح العملية (ret == 1)
			}, // نهاية دالة success
			error: function() { granting = false; } // دالة تُنفّذ عند فشل الاتصال بالخادم لإعادة ضبط حالة الطلب إلى false
		}); // نهاية إعدادات طلب AJAX
	} // نهاية دالة autoGrantDailySpin

	$(function() { // دالة تُنفّذ عند اكتمال تحميل عناصر الصفحة (DOM Ready)
		$(document).on('click', '#drop_daily_login_ok_btn', function(e) { // ربط حدث النقر على زر الموافقة داخل نافذة الدخول اليومي
			e.preventDefault(); // منع السلوك الافتراضي للزر (مثل إرسال نموذج أو الانتقال لرابط)
			closeModal(); // استدعاء دالة إغلاق النافذة
		}); // نهاية مستمع النقر على زر الموافقة
		setTimeout(autoGrantDailySpin, 700); // استدعاء دالة منح اللفة اليومية تلقائياً بعد 700 مللي ثانية من جاهزية الصفحة
	}); // نهاية دالة جاهزية المستند (DOM Ready)
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها