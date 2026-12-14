(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var DECIMALS = 10; // عدد الخانات العشرية المستخدمة لتمثيل وحدة العملة بدقة
	var UNIT = Math.pow(10, DECIMALS); // قيمة الوحدة الواحدة الكاملة بالوحدات الصغرى (10 مرفوعة للقوة 10)
	var TOKEN = "BTC"; // رمز العملة المعروض بجانب مبالغ الأرباح والفوائد

	function fmtUnits(units) { // دالة لتحويل القيمة من وحدات صحيحة (أصغر جزء) إلى نص عشري منسق بعشر خانات
		units = Math.floor(Number(units) || 0); // تحويل المدخل إلى رقم وتقريبه لأسفل لأقرب عدد صحيح
		var neg = units < 0; // التحقق مما إذا كان الرقم سالباً
		units = Math.abs(units); // أخذ القيمة المطلقة لإجراء الحسابات عليها
		var whole = Math.floor(units / UNIT); // حساب الجزء الصحيح بقسمة الوحدات على UNIT
		var frac = String(units % UNIT); // استخراج الجزء الكسري (باقي القسمة) وتحويله لنص
		while (frac.length < DECIMALS) frac = '0' + frac; // إضافة أصفار على يسار الجزء الكسري حتى يبلغ طوله 10 خانات
		return (neg ? '-' : '') + whole + '.' + frac; // إرجاع النص النهائي مع إشارة السالب إن وُجدت والجزء الصحيح والكسري
	} // نهاية دالة fmtUnits

	function parseBalanceToUnits(val) { // دالة لتحويل نص الرصيد العشري المُدخل إلى وحدات صحيحة (أصغر جزء)
		val = String(val || '').replace(/,/g, '').trim(); // تحويل القيمة لنص وإزالة الفواصل الآلافية والمسافات الزائدة
		if (!val || !/^\d+(\.\d+)?$/.test(val)) return 0; // إرجاع 0 إذا كان النص فارغاً أو لا يطابق صيغة رقم موجب صحيح أو عشري
		var parts = val.split('.'); // تقسيم الرقم عند النقطة العشرية إلى جزء صحيح وجزء عشري
		var whole = parseInt(parts[0], 10) || 0; // تحويل الجزء الصحيح إلى عدد صحيح
		var frac = parts[1] || ''; // أخذ الجزء العشري أو نص فارغ إذا لم يوجد
		frac = (frac + Array(DECIMALS + 1).join('0')).slice(0, DECIMALS); // إكمال الجزء العشري بأصفار من اليمين ثم قصه عند 10 خانات
		return whole * UNIT + parseInt(frac || '0', 10); // جمع الجزء الصحيح مضروباً في UNIT مع الجزء الكسري وإرجاع إجمالي الوحدات
	} // نهاية دالة parseBalanceToUnits

	function recalcEarnCalculator() { // دالة لإعادة حساب الفائدة اليومية والشهرية والسنوية في الحاسبة
		var $inp = $('#earn_bnb_acc_balance'); // جلب حقل إدخال الرصيد في حاسبة الأرباح
		if (!$inp.length) return; // الخروج إذا لم يوجد الحقل في الصفحة
		var rate = parseFloat($inp.attr('data-daily-rate') || '0'); // قراءة نسبة الفائدة اليومية المئوية من السمة data-daily-rate
		var minUnits = parseInt($inp.attr('data-min-units') || '0', 10) || 0; // قراءة الحد الأدنى للرصيد المؤهل للفائدة بالوحدات
		var units = parseBalanceToUnits($inp.val()); // تحويل الرصيد المُدخل حالياً في الحقل إلى وحدات
		if (units >= minUnits && rate > 0) { // إذا كان الرصيد يبلغ الحد الأدنى فأكثر ونسبة الفائدة موجبة
			$('#earn_bnb_daily_interest').text(fmtUnits(Math.floor(units * rate / 100))); // حساب وعرض الفائدة اليومية
			$('#earn_bnb_monthly_interest').text(fmtUnits(Math.floor(units * rate * 30.04 / 100))); // حساب وعرض الفائدة الشهرية التقديرية (بمعدل 30.04 يوماً مع التراكم)
			$('#earn_bnb_yearly_interest').text(fmtUnits(Math.floor(units * rate * 372.34 / 100))); // حساب وعرض الفائدة السنوية التقديرية (بمعامل 372.34 مع الفائدة المركبة)
		} else { // إذا كان الرصيد أقل من الحد الأدنى أو النسبة صفراً
			var z = fmtUnits(0); // تنسيق قيمة الصفر بعشر خانات عشرية
			$('#earn_bnb_daily_interest').text(z); // عرض الصفر في خانة الفائدة اليومية
			$('#earn_bnb_monthly_interest').text(z); // عرض الصفر في خانة الفائدة الشهرية
			$('#earn_bnb_yearly_interest').text(z); // عرض الصفر في خانة الفائدة السنوية
		} // نهاية شرط الأهلية للفائدة
	} // نهاية دالة recalcEarnCalculator

	function renderHistory(rows) { // دالة لعرض سجل الفوائد اليومية المضافة لحساب المستخدم داخل الجدول
		var $wrap = $('#interest_history_rows'); // جلب جسم جدول سجل الفوائد
		$wrap.empty(); // تفريغ الصفوف السابقة من الجدول
		$('#interest_history_empty').prop('hidden', !!(rows && rows.length)); // إخفاء رسالة السجل الفارغ إذا وُجدت صفوف، أو إظهارها إذا كان فارغاً
		$.each(rows || [], function(_, r) { // المرور على كل سجل فائدة في المصفوفة
			var $row = $('<tr>').appendTo($wrap); // إنشاء صف جدول جديد وإضافته إلى الجدول
			$('<td>').text(r.credit_date || '').appendTo($row); // إضافة خلية تاريخ إضافة الفائدة
			$('<td>').text(r.balance_before_display || '0').appendTo($row); // إضافة خلية الرصيد قبل احتساب الفائدة
			$('<td>').text((r.interest_display || '0') + ' ' + TOKEN).appendTo($row); // إضافة خلية مبلغ الفائدة المكتسبة مع رمز العملة
		}); // نهاية حلقة $.each
	} // نهاية دالة renderHistory

	function applyEarnData(obj) { // دالة لتطبيق بيانات صفحة الكسب (Earn) المستلمة من الخادم على عناصر الواجهة
		if (!obj || obj.ret != 1) return; // الخروج إذا كانت الاستجابة غير صالحة أو لم تعد ret == 1
		if (obj.apr !== undefined) { // إذا توفرت نسبة العائد السنوي APR
			$('#interest_apr').text(parseFloat(obj.apr).toFixed(2) + '%'); // عرض النسبة مقربة لمنزلتين عشريتين مع علامة %
		} // نهاية شرط APR
		if (obj.daily_rate_display) { // إذا توفر نص نسبة الفائدة اليومية للعرض
			$('#daily_interest_rate').text(obj.daily_rate_display); // عرض نسبة الفائدة اليومية
			$('#earn_bnb_acc_balance').attr('data-daily-rate', obj.daily_rate); // تخزين القيمة الرقمية للنسبة اليومية في حقل الحاسبة
		} // نهاية شرط النسبة اليومية
		if (obj.min_units !== undefined) { // إذا توفر الحد الأدنى للرصيد بالوحدات
			$('#earn_bnb_acc_balance').attr('data-min-units', obj.min_units); // حفظ الحد الأدنى في سمة data-min-units لحقل الحاسبة
			$('#earn_min_balance').text(obj.min_balance_display || fmtUnits(obj.min_units)); // عرض الحد الأدنى المطلوب للرصيد
		} // نهاية شرط الحد الأدنى
		if (obj.total_interest_earned_display !== undefined) { // إذا توفر إجمالي الفوائد المكتسبة حتى الآن
			$('#earn_bnb_total_interest_earned').text(obj.total_interest_earned_display + ' ' + TOKEN); // عرضه مع رمز العملة
		} // نهاية شرط إجمالي الفوائد
		if (obj.last_interest_amount_display !== undefined) { // إذا توفر مبلغ آخر فائدة أُضيفت
			$('#earn_bnb_last_credit_amount').text(obj.last_interest_amount_display); // عرضه في الخانة المخصصة له
		} // نهاية شرط مبلغ آخر فائدة
		if (obj.last_interest_credit_time) { // إذا توفر الطابع الزمني (بالثواني) لآخر إضافة فائدة
			var d = new Date(obj.last_interest_credit_time * 1000); // تحويل الطابع الزمني من ثوانٍ إلى كائن Date بالمللي ثانية
			$('#earn_bnb_last_credit_at').text(d.toLocaleString()); // عرض التاريخ والوقت بالتنسيق المحلي لجهاز المستخدم
		} // نهاية شرط وقت آخر إضافة
		if (obj.balance_display !== undefined) { // إذا توفر رصيد المستخدم الحالي بصيغة العرض
			$('#earn_bnb_acc_balance').val(obj.balance_display); // تعبئة حقل الحاسبة برصيد المستخدم الحالي تلقائياً
		} // نهاية شرط الرصيد الحالي
		renderHistory(obj.history || []); // عرض جدول سجل الفوائد التاريخي
		recalcEarnCalculator(); // إعادة حساب الفوائد في الحاسبة بناءً على الرصيد والنسبة المحدثين
	} // نهاية دالة applyEarnData

	var earnLoading = false; // علم لمنع إرسال أكثر من طلب جلب بيانات Earn في وقت واحد
	function loadEarnData() { // دالة لجلب بيانات الكسب والفوائد من الخادم عبر AJAX
		if (earnLoading) return; // الخروج إذا كان هناك طلب جارٍ بالفعل
		earnLoading = true; // تعيين حالة التحميل إلى true
		$.ajax({ // إرسال طلب AJAX إلى الخادم
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // رابط ملف load.php
			type: 'POST', // نوع الطلب POST
			data: 'data=earn_data', // البيانات المرسلة لطلب بيانات Earn
			dataType: 'json', // توقع استجابة بصيغة JSON وتفكيكها تلقائياً
			success: applyEarnData, // تمرير الاستجابة مباشرة إلى دالة applyEarnData عند النجاح
			complete: function() { // دالة تُنفّذ عند انتهاء الطلب سواء نجح أم فشل
				earnLoading = false; // إعادة ضبط حالة التحميل إلى false
			} // نهاية دالة complete
		}); // نهاية $.ajax
	} // نهاية دالة loadEarnData

	$(document).on('click', '#earn_btc_tab [data-earn-section-nav]', function() { // ربط النقر على أزرار التنقل بين الأقسام الفرعية داخل تبويب Earn
		var sec = $(this).attr('data-earn-section-nav'); // قراءة اسم القسم المطلوب من السمة data-earn-section-nav
		$('#earn_btc_tab [data-earn-section-nav]').attr('aria-pressed', 'false'); // إلغاء حالة التحديد من جميع أزرار الأقسام
		$(this).attr('aria-pressed', 'true'); // تعيين aria-pressed إلى true للزر المضغوط
		$('#earn_btc_tab [data-earn-section-panel]').hide(); // إخفاء جميع لوحات الأقسام الفرعية
		$('#earn_btc_tab [data-earn-section-panel="' + sec + '"]').show(); // إظهار لوحة القسم المختار فقط
	}); // نهاية مستمع التنقل بين الأقسام

	$(document).on('input keyup change', '#earn_bnb_acc_balance', recalcEarnCalculator); // إعادة حساب الفوائد فورياً عند الكتابة أو التعديل في حقل الرصيد

	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين تبويبات الموقع
		if (tab === 'earn') { // إذا كان التبويب المفتوح هو تبويب الكسب (earn)
			loadEarnData(); // جلب وتحديث بيانات الكسب والفوائد من الخادم
			var $anchor = $('#earn_btc_tab .earn_hub_nav').first(); // جلب شريط التنقل الخاص بمركز الكسب للتمرير إليه
			if ($anchor.length) { // إذا وُجد الشريط
				$('html, body').animate({ scrollTop: Math.max(0, $anchor.offset().top - 60) }, 180); // تمرير الصفحة بسلاسة إليه مع ترك 60 بكسل للشريط العلوي
			} // نهاية شرط وجود $anchor
		} // نهاية شرط تبويب earn
	}); // نهاية مستمع drop:tab-show

	$(function() { // دالة تُنفّذ عند اكتمال تحميل عناصر المستند (DOM Ready)
		if (!$('#earn_btc_tab').length) return; // الخروج إذا لم يوجد تبويب الكسب في الصفحة
		recalcEarnCalculator(); // حساب الفوائد مبدئياً بالقيم الموجودة في الصفحة
		if ($('#earn_btc_tab').is(':visible') || $('#earn_btc_tab').hasClass('drop-tab-active')) { // إذا كان تبويب الكسب ظاهراً أو نشطاً عند تحميل الصفحة
			loadEarnData(); // جلب بيانات الكسب من الخادم فوراً
		} // نهاية شرط ظهور التبويب
	}); // نهاية دالة جاهزية المستند
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها