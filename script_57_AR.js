(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	'use strict'; // تفعيل الوضع الصارم في JavaScript لمنع الأخطاء الشائعة واستخدام المتغيرات غير المعرّفة
	var STORAGE_KEY = 'drop_enable_sounds'; // اسم المفتاح المستخدم لحفظ حالة تفعيل الأصوات في التخزين المحلي localStorage
	var inited = false; // متغير منطقي يتتبع هل تمت تهيئة مكتبة الأصوات بالفعل أم لا
	var soundPath = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'assets/freebitco/sounds/'; // مسار مجلد ملفات الصوت بالاعتماد على BASE_URL أو '/' كافتراضي

	function soundCheckboxes() { // دالة مساعدة تُرجع جميع مربعات اختيار تفعيل الصوت في الصفحة
		return $('input[type="checkbox"][id*="enable_sounds"]'); // البحث عن كل checkbox يحتوي معرّفه (id) على عبارة enable_sounds
	} // نهاية دالة soundCheckboxes

	function isEnabled() { // دالة تتحقق مما إذا كانت الأصوات مفعّلة حالياً أم لا
		var $visible = soundCheckboxes().filter(':visible'); // جلب مربعات اختيار الصوت الظاهرة فقط على الشاشة حالياً
		if ($visible.length) { // إذا وُجد مربع اختيار ظاهر واحد على الأقل
			var on = false; // افتراض أن الصوت معطل مبدئياً
			$visible.each(function() { // المرور على كل مربع اختيار ظاهر
				if ($(this).is(':checked')) on = true; // تفعيل الحالة إذا كان أي مربع اختيار ظاهراً ومحدداً (checked)
			}); // نهاية حلقة each
			return on; // إرجاع النتيجة (true إذا كان محدداً أو false)
		} // نهاية شرط وجود مربعات ظاهرة
		try { // إذا لم يكن هناك مربع اختيار ظاهر، قراءة الحالة من localStorage بأمان
			return localStorage.getItem(STORAGE_KEY) === '1'; // إرجاع true إذا كانت القيمة المخزنة تساوي '1'
		} catch (e) { // في حال تعذر الوصول إلى localStorage (مثل حظر التخزين أو الوضع الخاص)
			return false; // إرجاع false كحالة افتراضية آمنة
		} // نهاية كتلة try/catch
	} // نهاية دالة isEnabled

	function syncFromStorage() { // دالة لمزامنة حالة مربعات اختيار الصوت مع القيمة المحفوظة في localStorage
		var saved = null; // متغير لتخزين القيمة المقروءة من التخزين المحلي
		try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {} // محاولة قراءة القيمة المحفوظة وتجاهل الأخطاء إن حدثت
		if (saved === null) return; // الخروج إذا لم يسبق للمستخدم حفظ أي تفضيل للصوت
		soundCheckboxes().prop('checked', saved === '1'); // ضبط حالة التحديد لجميع مربعات الصوت في الصفحة لتطابق القيمة المحفوظة
	} // نهاية دالة syncFromStorage

	function init() { // دالة لتهيئة مكتبة الصوت $.ionSound مرة واحدة فقط
		if (inited) return; // الخروج فوراً إذا كانت التهيئة قد تمت مسبقاً
		if (typeof $.ionSound !== 'function') return; // الخروج إذا لم تكن مكتبة ionSound محمّلة بعد
		$.ionSound({ // استدعاء دالة تهيئة مكتبة ionSound مع إعداداتها
			sounds: ['jump_up', 'bell_ring', 'tap'], // قائمة أسماء ملفات الصوت المطلوب تحميلها مسبقاً
			path: soundPath, // مسار المجلد الذي توجد فيه ملفات الصوت
			multiPlay: true, // السماح بتشغيل أكثر من صوت في نفس الوقت دون تقطيع
			volume: '0.5' // ضبط مستوى الصوت الافتراضي إلى 50%
		}); // نهاية إعدادات $.ionSound
		inited = true; // وضع علامة باكتمال التهيئة
		syncFromStorage(); // مزامنة مربعات الاختيار مع التخزين المحلي بعد التهيئة
	} // نهاية دالة init

	function play(name) { // دالة لتشغيل تأثير صوتي محدد بالاسم name
		if (!isEnabled()) return; // عدم تشغيل أي صوت إذا كان المستخدم قد عطّل الأصوات
		init(); // التأكد من تهيئة مكتبة الصوت قبل التشغيل
		if (typeof $.ionSound === 'function' && typeof $.ionSound.play === 'function') { // التحقق من توفر دالة التشغيل $.ionSound.play
			try { $.ionSound.play(name); } catch (e) {} // محاولة تشغيل الصوت المطلوب وتجاهل أي خطأ متصفح محتمل
		} // نهاية شرط توفر دالة التشغيل
	} // نهاية دالة play

	$(document).on('change', 'input[type="checkbox"][id*="enable_sounds"]', function() { // الاستماع لتغيير حالة أي مربع اختيار للصوت في المستند
		var on = $(this).is(':checked'); // قراءة الحالة الجديدة (هل تم تفعيل المربع أم لا)
		try { localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch (e) {} // حفظ التفضيل الجديد ('1' أو '0') في localStorage
		soundCheckboxes().prop('checked', on); // توحيد الحالة في جميع مربعات اختيار الصوت الأخرى بالصفحة
		if (on) { // إذا قام المستخدم بتفعيل الصوت الآن
			init(); // تهيئة مكتبة الصوت إن لم تكن مهيأة
			play('jump_up'); // تشغيل صوت قصير لتأكيد تفعيل الصوت للمستخدم
		} // نهاية شرط التفعيل
	}); // نهاية مستمع تغيير مربع الاختيار

	$(function() { // دالة تُنفّذ عند اكتمال تحميل شجرة المستند (DOM Ready)
		init(); // محاولة تهيئة مكتبة الصوت عند جاهزية الصفحة
		syncFromStorage(); // مزامنة حالة مربعات الاختيار من التخزين المحلي
	}); // نهاية دالة جاهزية المستند

	// Re-sync when lazy game boards inject new checkboxes // إعادة المزامنة عندما تقوم لوحات الألعاب المحملة كسولياً بحقن مربعات اختيار جديدة
	$(document).on('drop:tab-show drop:game-board-ready', function() { // الاستماع لحدثي عرض التبويب أو جاهزية لوحة اللعبة
		syncFromStorage(); // إعادة مزامنة مربعات اختيار الصوت الجديدة مع القيمة المخزنة
	}); // نهاية مستمع أحداث التبويب واللوحة

	window.DropSounds = { // تصدير واجهة برمجية عامة على window باسم DropSounds لتستخدمها الألعاب الأخرى
		init: init, // إتاحة دالة التهيئة
		isEnabled: isEnabled, // إتاحة دالة فحص تفعيل الصوت
		play: play, // إتاحة دالة تشغيل صوت مخصص بالاسم
		win: function() { play('bell_ring'); }, // دالة اختصار لتشغيل صوت الفوز (bell_ring)
		lose: function() { play('tap'); }, // دالة اختصار لتشغيل صوت الخسارة (tap)
		click: function() { play('jump_up'); } // دالة اختصار لتشغيل صوت النقر (jump_up)
	}; // نهاية كائن DropSounds
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها