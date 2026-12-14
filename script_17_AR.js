(function() { // بداية دالة تُنفّذ فوراً (IIFE) لعزل الحسابات والمتغيرات عن النطاق العام
	var SYM = "BTC"; // رمز العملة المعروض بجانب عوائد الصنبور
	var C = {"units":10000000000,"unitUnits":100000,"levels":[[0,9.0e-9],[0.0001,1.83e-8],[0.001,3.8e-8],[0.01,1.11e-7],[0.1,4.666e-7],[1,2.2166e-6],[10,1.66666e-5],[100,0.0001666666]],"curve":0,"nodepBase":1,"nodepSpan":0.4,"depBase":1.1,"masterDepEnd":10.000036000144,"nextRatio":0.9,"stoneMin":1,"stoneMax":1}; // كائن إعدادات منحنى الصنبور: معامل الوحدات، حجم نقطة الرهان، جدول المستويات [حد الرهان، العائد الأساسي]، ومعاملات المنحنى للمودعين وغير المودعين
	function amt(u) { // دالة تنسق المبلغ بالوحدات u متبوعاً برمز العملة
		return ((typeof formatTokenAmount === 'function') ? formatTokenAmount(u) : String(u)) + ' ' + SYM; // استدعاء formatTokenAmount إن وُجدت أو التحويل لنص وإلحاق رمز العملة
	} // نهاية دالة amt
	function coin(u) { // دالة تنسق المبلغ العشري مع إزالة الأصفار الزائدة في نهايته
		var s = (typeof formatTokenAmount === 'function') ? String(formatTokenAmount(u)) : String(u); // تنسيق الوحدات u وتحويلها لنص
		if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); // حذف الأصفار الزائدة والنقطة العشرية الفارغة إن وُجدت فاصلة
		return s || '0'; // إرجاع النص المنسق أو '0' إذا أصبح فارغاً
	} // نهاية دالة coin
	function num(n) { return Number(n || 0).toLocaleString('en-US'); } // دالة لتنسيق الأعداد الصحيحة بفواصل الآلاف الإنجليزية (مثل 1,000)
	function bandStarts() { // دالة تحسب نقاط بداية كل شريحة (مستوى) بوحدات نقاط الرهان WP
		var unit = C.levels[2][0] / 100; // حساب قيمة النقطة الواحدة من المستوى الثالث مقسومة على 100 (أي 0.00001)
		return C.levels.map(function(lv, i) { return i === 0 ? 0 : Math.round(lv[0] / unit); }); // تحويل حد كل مستوى في C.levels إلى عدد نقاط الرهان WP المقابلة لبدايته
	} // نهاية دالة bandStarts
	var STARTS = bandStarts(); // مصفوفة تحتوي على عدد نقاط الرهان اللازمة لبدء كل مستوى
	var MAX_WP = STARTS[STARTS.length - 1] * 100; // الحد الأقصى لنقاط الرهان في الحاسبة (100 ضعف نقطة بداية المستوى الأخير)
	function bandIndex(wp) { // دالة تحدد رقم فهرس المستوى الذي يقع فيه عدد نقاط الرهان wp
		var idx = 0; // البدء من المستوى الأول (فهرس 0)
		for (var i = 0; i < STARTS.length; i++) { if (wp >= STARTS[i]) idx = i; } // التقدم إلى أعلى مستوى يبلغه wp أو يتجاوزه
		return idx; // إرجاع فهرس المستوى المطابق
	} // نهاية دالة bandIndex
	function progress(wp, idx) { // دالة تحسب نسبة التقدم اللوغاريتمية (من 0 إلى 1) داخل الشريحة idx
		var start = Math.max(1, STARTS[idx]); // نقطة بداية الشريحة (بحد أدنى 1 لتجنب القسمة على صفر في اللوغاريتم)
		var next = (idx + 1 < STARTS.length) ? STARTS[idx + 1] : start * 10; // نقطة بداية الشريحة التالية (أو 10 أضعاف البداية في الشريحة الأخيرة)
		if (wp <= start || next <= start) return 0; // إرجاع 0 إذا لم يتجاوز wp نقطة البداية
		return Math.max(0, Math.min(1, Math.log(wp / start) / Math.log(next / start))); // حساب التقدم النسبي اللوغاريتمي محصوراً بين 0 و 1
	} // نهاية دالة progress
	function curveSpan(idx, base, master) { // دالة تحسب مدى زيادة المنحنى داخل الشريحة idx بحيث يقترب بسلاسة من المستوى التالي
		if (idx + 1 >= C.levels.length) return master; // في المستوى الأخير (Master) تُرجع القيمة master المحددة له
		var own = C.levels[idx][1]; // العائد الأساسي للمستوى الحالي
		if (own <= 0) return master; // تجنب القسمة على صفر إذا كان العائد الأساسي غير موجب
		return Math.max(0, base * (C.nextRatio * C.levels[idx + 1][1] / own - 1)); // حساب معامل الامتداد للوصول إلى nextRatio (90%) من عائد المستوى التالي
	} // نهاية دالة curveSpan
	function rateUnits(wp) { // دالة تحسب عائد المطالبة بالصنبور (بالوحدات) مقابل عدد معين من نقاط الرهان wp
		wp = Math.max(0, parseInt(wp, 10) || 0); // تحويل wp لعدد صحيح غير سالب
		var idx = bandIndex(wp); // معرفة فهرس المستوى الموافق لـ wp
		var old = C.levels[idx][1] * C.units; // العائد الأساسي للمستوى محولاً لوحدات العملة
		var deposited = !!C.curve; // تحديد هل يُطبق منحنى المودعين (curve=1) أم غير المودعين (curve=0)
		if (idx === 0) return Math.floor(old + 1e-6); // في المستوى الأول (Stone) يكون العائد ثابتاً بدون منحنى
		var t = progress(wp, idx); // حساب نسبة التقدم اللوغاريتمية t داخل المستوى الحالي
		if (!deposited) return Math.floor(old * (C.nodepBase + curveSpan(idx, C.nodepBase, C.nodepSpan) * t) + 1e-6); // حساب العائد على منحنى غير المودعين وتقريبه لأسفل مع هامش دقة 1e-6
		if (idx + 1 >= C.levels.length && t >= 1) return Math.floor(old * C.masterDepEnd + 1e-6); // عند اكتمال المستوى الأخير للمودعين يُضرب في masterDepEnd
		return Math.floor(old * (C.depBase + curveSpan(idx, C.depBase, C.masterDepEnd - C.depBase) * t) + 1e-6); // حساب العائد على منحنى المودعين عند التقدم t
	} // نهاية دالة rateUnits
	function posToWp(pos) { // دالة تحول موضع شريط التمرير (من 0 إلى 1000) إلى عدد نقاط رهان wp بمقياس لوغاريتمي
		pos = Math.max(0, Math.min(1000, pos)); // حصر الموضع بين 0 و 1000
		if (pos <= 0) return 0; // إرجاع 0 إذا كان الشريط في البداية تماماً
		return Math.round(Math.exp(Math.log(MAX_WP) * pos / 1000)); // التحويل الأسي العكسي من الموضع الخطي إلى قيمة WP اللوغاريتمية
	} // نهاية دالة posToWp
	function wpToPos(wp) { // دالة تحول عدد نقاط الرهان wp إلى موضع مقابل على شريط التمرير (من 0 إلى 1000)
		wp = Math.max(0, wp); // ضمان عدم السالبية
		if (wp <= 1) return 0; // إرجاع الموضع 0 إذا كانت النقاط 1 أو أقل
		return Math.round(1000 * Math.log(Math.min(wp, MAX_WP)) / Math.log(MAX_WP)); // حساب الموضع اللوغاريتمي النسبي بين 0 و 1000
	} // نهاية دالة wpToPos
	function render(s) { // دالة لتحديث واجهة بطاقة الصنبور المعززة بنقاط الرهان (#drop_wp_faucet) ببيانات الحالة s
		var $c = $('#drop_wp_faucet'); // جلب عنصر بطاقة صنبور نقاط الرهان
		if (!$c.length || !s || typeof s !== 'object') return; // الخروج إذا لم توجد البطاقة أو كانت البيانات غير صالحة
		var wp = parseInt(s.wp, 10) || 0; // عدد نقاط الرهان الحالية
		var into = Math.max(0, parseInt(s.wp_into_units, 10) || 0); // التقدم المتراكم الحالي نحو النقطة التالية بالوحدات
		var unit = C.unitUnits || 1; // حجم الوحدات المطلوب لإحراز نقطة رهان واحدة
		var pct = Math.max(0, Math.min(100, Math.floor(into / unit * 100))); // حساب النسبة المئوية للتقدم نحو النقطة التالية (0 - 100)
		$c.find('.drop-wpf-wp').text(num(wp)); // عرض عدد نقاط الرهان الحالية منسقاً بفواصل الآلاف
		$c.find('.drop-wpf-next-num').text(num(wp + 1)); // عرض رقم النقطة التالية
		$c.find('.drop-wpf-into').text(coin(into)); // عرض المبلغ المراهن به حالياً نحو النقطة التالية
		$c.find('.drop-wpf-fill').css('width', pct + '%'); // تحديث عرض شريط التقدم بنسبة pct%
		$c.find('.drop-wpf-track').attr('aria-valuenow', pct); // تحديث سمة الوصولية aria-valuenow لشريط التقدم
		$c.find('.drop-wpf-rate').text(amt(s.rate_units)); // عرض عائد الصنبور الحالي لكل مطالبة مع رمز العملة
	} // نهاية دالة render
	window.DropUpdateWpFaucet = render; // تصدير دالة التحديث عالمياً باسم DropUpdateWpFaucet
	$(document).ajaxSuccess(function(e, xhr) { // الاستماع لنجاح أي طلب AJAX في المستند لتحديث البطاقة تلقائياً
		var txt = xhr && xhr.responseText; // قراءة نص الاستجابة من الخادم
		if (!txt || txt.indexOf('"wp_faucet"') === -1) return; // تخطي سريع إذا لم يحتوِ الرد على المفتاح "wp_faucet"
		var obj = (typeof dropParseJson === 'function') ? dropParseJson(txt) : null; // تحليل JSON باستخدام الدالة المخصصة dropParseJson إن وُجدت
		if (obj && obj.wp_faucet) render(obj.wp_faucet); // تحديث الواجهة إذا احتوى الكائن على بيانات wp_faucet
	}); // نهاية مستمع ajaxSuccess

	var $box = $('#drop_wp_faucet'); // جلب حاوية بطاقة صنبور نقاط الرهان
	var $input = $box.find('.drop-wpf-try-input'); // جلب حقل إدخال عدد نقاط الرهان التجريبي في الحاسبة
	var $range = $box.find('.drop-wpf-try-range'); // جلب شريط التمرير (Slider) التجريبي في الحاسبة
	function showTry(wp) { // دالة لحساب وعرض عائد الصنبور التقديري لعدد النقاط التجريبي wp
		$box.find('.drop-wpf-try-rate').text(amt(rateUnits(wp))); // حساب العائد عبر rateUnits وتنسيقه وعرضه في العنصر المخصص
	} // نهاية دالة showTry
	$range.val(wpToPos(parseInt($input.val(), 10) || 0)); // ضبط الموضع الابتدائي لشريط التمرير ليتطابق مع القيمة الابتدائية في حقل الإدخال
	$input.on('input', function() { // عند كتابة المستخدم رقماً في حقل نقاط الرهان التجريبي
		var wp = Math.max(0, parseInt(this.value, 10) || 0); // قراءة الرقم المُدخل وضمان عدم سالبيته
		$range.val(wpToPos(wp)); // تحريك شريط التمرير إلى الموضع اللوغاريتمي الموافق
		showTry(wp); // تحديث العائد التقديري المعروض
	}); // نهاية مستمع إدخال النص
	$range.on('input', function() { // عند سحب المستخدم لشريط التمرير التجريبي
		var wp = posToWp(parseInt(this.value, 10) || 0); // تحويل موضع الشريط إلى عدد نقاط الرهان الموافق
		$input.val(wp); // تحديث قيمة حقل الإدخال الرقمي
		showTry(wp); // تحديث العائد التقديري المعروض
	}); // نهاية مستمع شريط التمرير
})(); // نهاية الدالة ذاتية التنفيذ وتشغيلها مباشرة