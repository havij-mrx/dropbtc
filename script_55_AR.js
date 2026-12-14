(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	'use strict'; // تفعيل الوضع الصارم في JavaScript لمنع الأخطاء البرمجية الشائعة
	var lastOpenAt = 0; // متغير لتخزين وقت آخر مرة فُتحت فيها نافذة انخفاض الرصيد لمنع تكرار فتحها بسرعة

	function openDeposit() { // دالة لإغلاق أي نافذة حالية وفتح نافذة الإيداع مباشرة
		if (typeof window.DropCloseReveal === 'function') { // التحقق من وجود نظام النوافذ المخصص DropCloseReveal
			/* Instant swap — deposit will slide itself */ // تعليق أصلي: تبديل فوري — نافذة الإيداع ستنزلق للظهور بنفسها
			$('.reveal-modal').stop(true, true).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '' }); // إيقاف أي حركة وإخفاء جميع النوافذ المفتوحة فوراً دون انتظار حركة الإغلاق
			$('.reveal-modal-bg').removeClass('open'); // إزالة صنف open من الخلفية المظللة
		} // نهاية شرط DropCloseReveal
		if (typeof window.DropOpenReveal === 'function') { // التحقق من وجود دالة فتح النوافذ DropOpenReveal
			window.DropOpenReveal('myModal16'); // فتح نافذة الإيداع التي معرّفها myModal16
		} // نهاية شرط DropOpenReveal
	} // نهاية دالة openDeposit

	function isLowBalanceMessage(msg) { // دالة تفحص نص رسالة الخطأ لتحديد هل سببها عدم كفاية الرصيد أم لا
		if (!msg) return false; // إرجاع false فوراً إذا كانت الرسالة فارغة
		var s = String(msg).toLowerCase(); // تحويل نص الرسالة إلى أحرف صغيرة لتسهيل المطابقة
		if (/golden blocks|platinum blocks|commission/.test(s)) return false; // استثناء الرسائل المتعلقة بالكتل الذهبية أو البلاتينية أو العمولات حتى لو تشابهت الصياغة
		return /more than your balance|balance is not enough|balance is insufficient|insufficient (funds|balance)|not enough balance|can't bet|cant bet|can't (double|split|insure)|cant (double|split|insure)/.test(s); // إرجاع true إذا طابقت الرسالة أياً من عبارات عدم كفاية الرصيد أو عدم القدرة على الرهان/المضاعفة/التقسيم/التأمين
	} // نهاية دالة isLowBalanceMessage

	function openLowBalance() { // دالة لفتح نافذة التنبيه بانخفاض الرصيد
		var now = Date.now(); // قراءة الوقت الحالي بالمللي ثانية
		if (now - lastOpenAt < 800) return; // تجاهل الفتح إذا لم يمر 800 مللي ثانية على آخر مرة فُتحت فيها النافذة (منع التكرار السريع)
		lastOpenAt = now; // تحديث وقت آخر فتح للنافذة
		if ($('#low_balance_modal.open').length) return; // الخروج إذا كانت نافذة انخفاض الرصيد مفتوحة بالفعل
		if (typeof window.DropOpenReveal === 'function') { // إذا توفرت دالة الفتح المخصصة DropOpenReveal
			window.DropOpenReveal('low_balance_modal'); // فتح نافذة low_balance_modal عبرها
		} else { // خطة بديلة إذا لم تتوفر الدالة المخصصة
			$('#low_balance_modal_link').trigger('click'); // محاكاة النقر على رابط فتح نافذة انخفاض الرصيد
		} // نهاية شرط طريقة الفتح
	} // نهاية دالة openLowBalance

	function maybeFromBalance() { // دالة تتحقق من الرصيد الحالي وتفتح نافذة انخفاض الرصيد إذا كان قليلاً جداً
		if (typeof balance_units === 'undefined') return; // الخروج إذا لم يكن المتغير العام balance_units معرّفاً
		if (parseInt(balance_units, 10) < 2) openLowBalance(); // فتح نافذة انخفاض الرصيد إذا كان الرصيد بالوحدات أقل من 2
	} // نهاية دالة maybeFromBalance

	$(document).on('click', '#low_balance_modal .drop-lb-back', function() { // ربط حدث النقر على زر الرجوع داخل نافذة انخفاض الرصيد
		$('#low_balance_modal .drop-lb-close').trigger('click'); // محاكاة النقر على زر الإغلاق لإغلاق النافذة
	}); // نهاية مستمع زر الرجوع
	$(document).on('click', '.low_balance_deposit_button', function(e) { // ربط حدث النقر على زر الإيداع داخل تنبيه انخفاض الرصيد
		e.preventDefault(); // منع السلوك الافتراضي للزر أو الرابط
		openDeposit(); // فتح نافذة الإيداع مباشرة
	}); // نهاية مستمع زر الإيداع

	$(document).ajaxComplete(function(_e, xhr, settings) { // مراقب عام لجميع طلبات AJAX المكتملة في الصفحة لاكتشاف أخطاء الرصيد تلقائياً
		if (!settings || !settings.url) return; // الخروج إذا لم تتوفر إعدادات الطلب أو رابطه
		var url = String(settings.url); // تحويل رابط الطلب إلى نص
		if (url.indexOf('process.php') < 0 && url.indexOf('process') < 0) return; // تجاهل أي طلب لا يتجه إلى process.php أو process
		var text = xhr && xhr.responseText; // قراءة نص الاستجابة الخام من كائن xhr
		if (!text) return; // الخروج إذا كانت الاستجابة فارغة
		text = String(text).replace(/^\uFEFF/, '').replace(/^\s+/, ''); // إزالة محرف BOM المخفي والمسافات الزائدة من بداية النص
		if (text.charAt(0) !== '{') return; // الخروج إذا لم تبدأ الاستجابة بقوس JSON '{'
		var obj; // متغير لتخزين كائن JSON المحلل
		try { obj = JSON.parse(text); } catch (err) { return; } // محاولة تحليل النص إلى JSON والخروج بصمت عند حدوث خطأ
		if (!obj) return; // الخروج إذا كان الكائن الناتج فارغاً
		if ((obj.ret === 0 || obj.ret === '0') && isLowBalanceMessage(obj.mes)) { // التحقق من فشل العملية (ret == 0) وأن رسالة الخطأ تدل على نقص الرصيد
			openLowBalance(); // فتح نافذة انخفاض الرصيد تلقائياً للمستخدم
		} // نهاية شرط خطأ نقص الرصيد
	}); // نهاية مراقب ajaxComplete

	window.DropLowBalance = { // تصدير واجهة برمجية عامة على window باسم DropLowBalance لاستخدامها من باقي السكربتات
		open: openLowBalance, // إتاحة دالة فتح نافذة انخفاض الرصيد
		openDeposit: openDeposit, // إتاحة دالة الانتقال إلى نافذة الإيداع
		isLowError: isLowBalanceMessage, // إتاحة دالة فحص نص رسالة الخطأ
		maybeFromError: function(msg) { // دالة مساعدة تفحص رسالة خطأ وتفتح النافذة تلقائياً إن كانت بسبب نقص الرصيد
			if (isLowBalanceMessage(msg)) { // إذا كانت الرسالة تشير إلى نقص الرصيد
				openLowBalance(); // فتح نافذة انخفاض الرصيد
				return true; // إرجاع true للدلالة على أنه تم التعامل مع الخطأ
			} // نهاية شرط رسالة نقص الرصيد
			return false; // إرجاع false إذا كان الخطأ بسبب آخر
		}, // نهاية دالة maybeFromError
		maybeFromBalance: maybeFromBalance // إتاحة دالة الفحص المباشر من رصيد balance_units
	}; // نهاية كائن DropLowBalance
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها