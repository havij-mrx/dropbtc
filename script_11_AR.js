// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات ميزة cut2026 عن النطاق العام[cite: 2]
(function() {
	// التحقق مما إذا كانت الميزة قد تمت تهيئتها مسبقًا والخروج لتجنب التكرار[cite: 2]
	if (window.dropCut2026Init) return;
	// تعيين علامة التهيئة العامة إلى true لمنع إعادة تشغيل السكربت[cite: 2]
	window.dropCut2026Init = true;
	// تعريف كائن الإعدادات الابتدائي متضمنًا قيم شرائح العجلة الافتراضية[cite: 2]
	var cfg = {"segments":[0,1,5,10,15,20,30,40,50]};
	// تحديد عنوان نقطة النهاية الخلفية لمعالجة طلبات المكافآت والدوران[cite: 2]
	var processUrl = "https:\/\/dropbtc.io\/process.php";
	// جلب زر تفعيل مكافأة البوست من DOM[cite: 2]
	var boostBtn = document.getElementById('drop-cut-boost');
	// جلب بانر فتح نافذة الدوران من DOM[cite: 2]
	var spinBanner = document.getElementById('drop-cut-spin-banner');
	// جلب طبقة التراكب الرئيسية لنافذة العجلة من DOM[cite: 2]
	var overlay = document.getElementById('drop-cut-overlay');
	// جلب طبقة التراكب الخاصة بنافذة تأكيد البوست من DOM[cite: 2]
	var boostOverlay = document.getElementById('drop-cut-boost-overlay');
	// جلب عنصر نص الرسالة داخل نافذة البوست من DOM[cite: 2]
	var boostMes = document.getElementById('drop-cut-boost-mes');
	// جلب زر إغلاق نافذة البوست من DOM[cite: 2]
	var boostClose = document.getElementById('drop-cut-boost-close');
	// جلب زر اللعب/المتابعة داخل نافذة البوست من DOM[cite: 2]
	var boostPlay = document.getElementById('drop-cut-boost-play');
	// جلب عنصر canvas الخاص برسم عجلة الحظ من DOM[cite: 2]
	var canvas = document.getElementById('drop-cut-wheel');
	// جلب زر بدء دوران العجلة من DOM[cite: 2]
	var spinBtn = document.getElementById('drop-cut-spin-btn');
	// جلب زر إغلاق نافذة العجلة من DOM[cite: 2]
	var closeBtn = document.getElementById('drop-cut-close');
	// جلب زر التأكيد/الموافقة داخل نافذة العجلة من DOM[cite: 2]
	var okBtn = document.getElementById('drop-cut-ok');
	// جلب صندوق عرض نتيجة الدوران من DOM[cite: 2]
	var resultBox = document.getElementById('drop-cut-result');
	// جلب عنصر عرض النسبة المئوية للنتيجة من DOM[cite: 2]
	var resultPct = document.getElementById('drop-cut-result-pct');
	// جلب عنصر عرض قيمة الجائزة أو الرسالة النصية للنتيجة من DOM[cite: 2]
	var resultAmt = document.getElementById('drop-cut-result-amt');
	// متغير حالة يوضح ما إذا كانت العجلة تدور حاليًا[cite: 2]
	var spinning = false;
	// متغير حالة يوضح ما إذا كان طلب المطالبة بالبوست قيد التنفيذ حاليًا[cite: 2]
	var claimingBoost = false;
	// متغير لتتبع زاوية الدوران التراكمية الحالية للعجلة بالدرجات[cite: 2]
	var currentDeg = 0;
	// مصفوفة الألوان المتناوبة لشرائح العجلة[cite: 2]
	var colors = ['#c41e3a', '#111111', '#8e0e24', '#1c1c1c', '#e53935', '#0d0d0d', '#b71c1c', '#141414', '#c62828'];

	// دالة لعرض إشعار منبثق باستخدام إضافة $.toast إن كانت متاحة[cite: 2]
	function toast(text, icon) {
		// التحقق من أن $.toast دالة قبل استدعائها[cite: 2]
		if (typeof $.toast === 'function') {
			// استدعاء $.toast وتحديد العنوان حسب نوع الأيقونة والموضع والحركة والنوع[cite: 2]
			$.toast({ heading: icon === 'error' ? 'Error' : 'Gift', text: text, showHideTransition: 'slide', position: 'top-right', icon: icon || 'info' });
		// نهاية شرط التحقق من وجود $.toast[cite: 2]
		}
	// نهاية دالة toast[cite: 2]
	}
	// دالة لاختيار لون نص متباين ومناسب لسطوع لون خلفية الشريحة[cite: 2]
	function sliceTextColor(hex) {
		// إزالة رمز '#' من بداية اللون السداسي عشري[cite: 2]
		var h = hex.replace('#', '');
		// استخراج القنوات اللونية الحمراء والخضراء والزرقاء وتحويلها من النظام السادس عشري إلى عشري[cite: 2]
		var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
		// حساب السطوع وإرجاع لون داكن إذا كان السطوع أكبر من 160 أو فاتحًا إذا كان داكنًا[cite: 2]
		return ((r * 299 + g * 587 + b * 114) / 1000) > 160 ? '#1a0a0c' : '#fff5f5';
	// نهاية دالة sliceTextColor[cite: 2]
	}
	// دالة لرسم شرائح عجلة الحظ ونصوصها على عنصر canvas[cite: 2]
	function drawWheel(segments) {
		// الخروج إذا لم يكن عنصر canvas موجودًا أو لا يدعم سياق الرسم getContext[cite: 2]
		if (!canvas || !canvas.getContext) return;
		// الحصول على سياق الرسم ثنائي الأبعاد 2D للوحة[cite: 2]
		var ctx = canvas.getContext('2d');
		// حساب الأبعاد والمركز ونصف القطر الصافي للرسم مع هامش 2 بكسل[cite: 2]
		var size = canvas.width, cx = size / 2, cy = size / 2, r = size / 2 - 2;
		// حساب عدد الشرائح وزاوية كل شريحة بالراديان[cite: 2]
		var n = segments.length, slice = (Math.PI * 2) / n;
		// مسح كامل مساحة اللوحة قبل إعادة الرسم[cite: 2]
		ctx.clearRect(0, 0, size, size);
		// حفظ حالة السياق الحالية قبل التحويلات الهندسية[cite: 2]
		ctx.save();
		// نقل نقطة الأصل إلى مركز العجلة[cite: 2]
		ctx.translate(cx, cy);
		// تدوير السياق بمقدار -90 درجة لبدء الشريحة الأولى من أعلى العجلة[cite: 2]
		ctx.rotate(-Math.PI / 2);
		// حلقة تكرار لرسم كل شريحة من الشرائح[cite: 2]
		for (var i = 0; i < n; i++) {
			// بدء مسار رسم جديد للشريحة[cite: 2]
			ctx.beginPath();
			// الانتقال إلى مركز العجلة[cite: 2]
			ctx.moveTo(0, 0);
			// رسم قوس الشريحة من زاوية البداية إلى زاوية النهاية[cite: 2]
			ctx.arc(0, 0, r, i * slice, (i + 1) * slice);
			// إغلاق المسار للعودة إلى المركز[cite: 2]
			ctx.closePath();
			// تحديد لون تعبئة الشريحة بالتناوب من مصفوفة colors[cite: 2]
			ctx.fillStyle = colors[i % colors.length];
			// تعبئة الشريحة باللون المحدد[cite: 2]
			ctx.fill();
			// تحديد لون سماكة الحد الفاصل بين الشرائح[cite: 2]
			ctx.strokeStyle = 'rgba(255,255,255,.18)';
			// تحديد عرض خط الحدود بـ 2 بكسل[cite: 2]
			ctx.lineWidth = 2;
			// رسم حدود الشريحة[cite: 2]
			ctx.stroke();
			// حفظ حالة السياق قبل تدويره لكتابة نص الشريحة[cite: 2]
			ctx.save();
			// تدوير السياق إلى منتصف زاوية الشريحة الحالية[cite: 2]
			ctx.rotate(i * slice + slice / 2);
			// تحديد لون النص بناءً على سطوع خلفية الشريحة[cite: 2]
			ctx.fillStyle = sliceTextColor(colors[i % colors.length]);
			// ضبط نوع وحجم ووزن خط النص[cite: 2]
			ctx.font = 'bold 22px "Be Vietnam Pro", Arial, sans-serif';
			// محاذاة النص أفقيًا في المنتصف[cite: 2]
			ctx.textAlign = 'center';
			// محاذاة النص رأسيًا في المنتصف[cite: 2]
			ctx.textBaseline = 'middle';
			// رسم نص النسبة المئوية للشريحة عند المسافة r * 0.62 من المركز[cite: 2]
			ctx.fillText(String(segments[i]) + '%', r * 0.62, 0);
			// استعادة حالة السياق إلى ما قبل تدوير النص[cite: 2]
			ctx.restore();
		// نهاية حلقة رسم الشرائح[cite: 2]
		}
		// استعادة حالة السياق الأصلية بعد الانتهاء من رسم العجلة[cite: 2]
		ctx.restore();
		// تحديث نسخة الشرائح المخزنة في الإعدادات[cite: 2]
		cfg.segments = segments.slice();
	// نهاية دالة drawWheel[cite: 2]
	}
	// دالة لإظهار نافذة العجلة ومنع تمرير الصفحة الخلفية[cite: 2]
	function showModal() {
		// الخروج إذا لم يكن عنصر التراكب overlay موجودًا[cite: 2]
		if (!overlay) return;
		// إضافة الفئة المظهرة لنافذة العجلة[cite: 2]
		overlay.classList.add('drop-cut-visible');
		// تحديث سمة إمكانية الوصول لإظهار أن النافذة مرئية[cite: 2]
		overlay.setAttribute('aria-hidden', 'false');
		// منع التمرير الرأسي/الأفقي لـ body أثناء فتح النافذة[cite: 2]
		document.body.style.overflow = 'hidden';
	// نهاية دالة showModal[cite: 2]
	}
	// دالة لإخفاء نافذة العجلة وإعادة تفعيل تمرير الصفحة[cite: 2]
	function hideModal() {
		// منع الإغلاق إذا كانت العجلة تدور حاليًا أو إذا لم يكن overlay موجودًا[cite: 2]
		if (spinning || !overlay) return;
		// إزالة الفئة المظهرة لإخفاء النافذة[cite: 2]
		overlay.classList.remove('drop-cut-visible');
		// تحديث سمة إمكانية الوصول لإظهار أن النافذة مخفية[cite: 2]
		overlay.setAttribute('aria-hidden', 'true');
		// إعادة ضبط overflow لـ body إلى القيمة الافتراضية[cite: 2]
		document.body.style.overflow = '';
	// نهاية دالة hideModal[cite: 2]
	}
	// دالة لتحديث عناصر أشرطة التقدم والمؤشرات وقيم الرهان المعروضة[cite: 2]
	function paintBars(res) {
		// قراءة نسبة progress_floor وتحويلها إلى عدد صحيح عشري أو 0 كافتراضي[cite: 2]
		var pct = parseInt(res.progress_floor, 10) || 0;
		// حصر النسبة المئوية بين 0 و100[cite: 2]
		pct = Math.max(0, Math.min(100, pct));
		// قراءة موضع المؤشر tip_left وتحويله إلى عدد صحيح عشري[cite: 2]
		var tip = parseInt(res.tip_left, 10);
		// إذا لم يكن tip رقمًا صالحًا يتم اشتقاقه وحصره بين 4 و96[cite: 2]
		if (isNaN(tip)) tip = Math.max(4, Math.min(96, pct));
		// جلب جميع عناصر تعبئة أشرطة التقدم[cite: 2]
		var fills = document.querySelectorAll('.drop-wp-fill');
		// تحديث عرض كل عنصر تعبئة بنسبة pct%[cite: 2]
		for (var i = 0; i < fills.length; i++) fills[i].style.width = pct + '%';
		// جلب جميع عناصر النصوص المئوية لأشرطة التقدم[cite: 2]
		var labels = document.querySelectorAll('.drop-wp-pct');
		// تحديث نص كل عنصر بنسبة pct%[cite: 2]
		for (var j = 0; j < labels.length; j++) labels[j].textContent = pct + '%';
		// جلب جميع عناصر مؤشرات الأشرطة[cite: 2]
		var tips = document.querySelectorAll('.drop-wp-tip');
		// تحديث الإزاحة اليسرى لكل مؤشر بنسبة tip%[cite: 2]
		for (var k = 0; k < tips.length; k++) tips[k].style.left = tip + '%';
		// التحقق من توفر قيمة wagered_display في الاستجابة[cite: 2]
		if (res.wagered_display != null) {
			// جلب جميع عناصر عرض إجمالي المراهن عليه[cite: 2]
			var totals = document.querySelectorAll('.drop-wp-wagered');
			// تحديث نص كل عنصر بقيمة wagered_display[cite: 2]
			for (var n = 0; n < totals.length; n++) totals[n].textContent = res.wagered_display;
		// نهاية شرط توفر wagered_display[cite: 2]
		}
	// نهاية دالة paintBars[cite: 2]
	}
	// دالة لتحريك العجلة بسلاسة نحو فهرس الشريحة الفائزة index[cite: 2]
	function spinToIndex(index, n, done) {
		// حساب زاوية كل شريحة بالدرجات[cite: 2]
		var slice = 360 / n;
		// حساب زاوية مركز الشريحة المستهدفة[cite: 2]
		var center = index * slice + slice / 2;
		// حساب الزاوية المستهدفة بإضافة 6 دورات كاملة ومحاذاة المركز[cite: 2]
		var target = (360 * 6) + (360 - center);
		// تحديث الزاوية التراكمية الحالية انطلاقًا من بقايا الدورة السابقة[cite: 2]
		currentDeg = currentDeg - (currentDeg % 360) + target;
		// ضبط منحنى وسرعة انتقال الدوران عبر CSS[cite: 2]
		canvas.style.transition = 'transform 4.6s cubic-bezier(0.12, 0.7, 0.08, 1)';
		// تطبيق تحويل الدوران بالدرجات على عنصر canvas[cite: 2]
		canvas.style.transform = 'rotate(' + currentDeg + 'deg)';
		// جدولة استدعاء دالة الإتمام done بعد انتهاء الحركة (4700 مللي ثانية)[cite: 2]
		setTimeout(done, 4700);
	// نهاية دالة spinToIndex[cite: 2]
	}
	// دالة لإرسال طلب المطالبة بمكافأة البوست ومعالجة الاستجابة[cite: 2]
	function claimBoost() {
		// منع التنفيذ إذا كان الطلب جاريًا بالفعل أو إذا لم يكن زر البوست موجودًا[cite: 2]
		if (claimingBoost || !boostBtn) return;
		// تعيين حالة المطالبة بالبوست إلى true[cite: 2]
		claimingBoost = true;
		// تعطيل زر البوست لمنع النقر المتكرر أثناء الطلب[cite: 2]
		boostBtn.disabled = true;
		// إرسال طلب AJAX من نوع POST إلى processUrl[cite: 2]
		$.ajax({
			// تحديد طريقة الإرسال POST[cite: 2]
			type: 'POST',
			// تحديد رابط الطلب[cite: 2]
			url: processUrl,
			// إرسال اسم الإجراء claim_cut2026_boost[cite: 2]
			data: 'action=claim_cut2026_boost',
			// توقع استجابة بصيغة JSON[cite: 2]
			dataType: 'json',
			// رد النداء عند نجاح طلب الشبكة[cite: 2]
			success: function(res) {
				// إعادة تعيين حالة تنفيذ البوست إلى false[cite: 2]
				claimingBoost = false;
				// التحقق من نجاح العملية الخلفية (res.ret === 1)[cite: 2]
				if (!res || res.ret !== 1) {
					// إعادة تفعيل زر البوست عند الفشل[cite: 2]
					boostBtn.disabled = false;
					// عرض إشعار خطأ بالرسالة القادمة من الخادم أو رسالة افتراضية[cite: 2]
					toast((res && res.mes) ? res.mes : 'Could not claim the gift.', 'error');
					// الخروج من دالة النجاح[cite: 2]
					return;
				// نهاية شرط فشل العملية الخلفية[cite: 2]
				}
				// تحديث نص رسالة نافذة البوست إن وجد العنصر[cite: 2]
				if (boostMes) boostMes.textContent = res.mes || '2× wager is active for 5 days.';
				// إظهار نافذة تأكيد البوست وتحديث سمة aria-hidden إن وجدت[cite: 2]
				if (boostOverlay) {
					// إضافة الفئة المظهرة لنافذة البوست[cite: 2]
					boostOverlay.classList.add('drop-cut-visible');
					// ضبط aria-hidden إلى false لإظهار النافذة لقارئات الشاشة[cite: 2]
					boostOverlay.setAttribute('aria-hidden', 'false');
				// نهاية شرط إظهار نافذة البوست[cite: 2]
				}
				// إزالة زر البوست من شجرة DOM بعد المطالبة الناجحة[cite: 2]
				if (boostBtn.parentNode) boostBtn.parentNode.removeChild(boostBtn);
			// نهاية دالة success لطلب البوست[cite: 2]
			},
			// رد النداء عند حدوث خطأ في الاتصال أو الشبكة[cite: 2]
			error: function() {
				// إعادة تعيين حالة تنفيذ البوست إلى false[cite: 2]
				claimingBoost = false;
				// إعادة تفعيل زر البوست[cite: 2]
				boostBtn.disabled = false;
				// عرض إشعار خطأ عام[cite: 2]
				toast('Could not claim the gift.', 'error');
			// نهاية دالة error لطلب البوست[cite: 2]
			}
		// نهاية استدعاء $.ajax لـ claimBoost[cite: 2]
		});
	// نهاية دالة claimBoost[cite: 2]
	}
	// دالة لإرسال طلب تدوير العجلة وعرض النتيجة وتحديث الواجهة[cite: 2]
	function claimSpin() {
		// الخروج إذا كانت العجلة تدور حاليًا أو إذا لم يكن زر الدوران موجودًا[cite: 2]
		if (spinning || !spinBtn) return;
		// تعيين حالة الدوران إلى true[cite: 2]
		spinning = true;
		// تعطيل زر الدوران أثناء المعالجة[cite: 2]
		spinBtn.disabled = true;
		// تغيير نص زر الدوران إلى '...' كإشارة تحميل[cite: 2]
		spinBtn.textContent = '...';
		// إخفاء صندوق النتيجة السابق إن كان ظاهرًا[cite: 2]
		if (resultBox) resultBox.classList.remove('drop-cut-show');
		// إخفاء زر الموافقة السابق إن كان ظاهرًا[cite: 2]
		if (okBtn) okBtn.classList.remove('drop-cut-show');
		// إرسال طلب AJAX من نوع POST إلى processUrl لتدوير العجلة[cite: 2]
		$.ajax({
			// تحديد طريقة الإرسال POST[cite: 2]
			type: 'POST',
			// تحديد رابط الطلب[cite: 2]
			url: processUrl,
			// إرسال اسم الإجراء claim_cut2026_spin[cite: 2]
			data: 'action=claim_cut2026_spin',
			// توقع استجابة بصيغة JSON[cite: 2]
			dataType: 'json',
			// رد النداء عند نجاح طلب الدوران[cite: 2]
			success: function(res) {
				// التحقق من نجاح العملية من الخادم[cite: 2]
				if (!res || res.ret !== 1) {
					// إعادة تعيين حالة الدوران إلى false[cite: 2]
					spinning = false;
					// إعادة تفعيل زر الدوران[cite: 2]
					spinBtn.disabled = false;
					// إعادة نص زر الدوران إلى 'SPIN'[cite: 2]
					spinBtn.textContent = 'SPIN';
					// عرض إشعار خطأ بالرسالة الواردة أو رسالة افتراضية[cite: 2]
					toast((res && res.mes) ? res.mes : 'Spin failed.', 'error');
					// الخروج من دالة النجاح[cite: 2]
					return;
				// نهاية شرط فشل عملية الدوران[cite: 2]
				}
				// اختيار شرائح العجلة من الاستجابة إن وُجدت، وإلا استخدام شرائح cfg الافتراضية[cite: 2]
				var segs = (res.segments && res.segments.length) ? res.segments : cfg.segments;
				// إعادة رسم العجلة بالشرائح المعتمدة[cite: 2]
				drawWheel(segs);
				// تعطيل الانتقال مؤقتًا لتثبيت العجلة على زاويتها الحالية ضمن الدورة[cite: 2]
				canvas.style.transition = 'none';
				// ضبط تحويل الدوران على بقايا الدورة الحالية[cite: 2]
				canvas.style.transform = 'rotate(' + (currentDeg % 360) + 'deg)';
				// إجبار المتصفح على إعادة حساب التنسيق (reflow) لتطبيق التغيير الفوري[cite: 2]
				void canvas.offsetWidth;
				// حفظ عدد الشرائح الكلي[cite: 2]
				var n = segs.length;
				// تحويل فهرس الشريحة الفائزة إلى عدد صحيح عشري[cite: 2]
				var idx = parseInt(res.segment_index, 10);
				// التحقق من صحة الفهرس وتطابق قيمة الشريحة مع نسبة res.percent الفائزة[cite: 2]
				var landed = !isNaN(idx) && idx >= 0 && idx < n && parseInt(segs[idx], 10) === parseInt(res.percent, 10);
				// دالة داخلية لإظهار الجائزة وتحديث الأشرطة وإزالة بانر الدوران[cite: 2]
				function showPrize() {
					// إنهاء حالة الدوران[cite: 2]
					spinning = false;
					// إبقاء زر الدوران معطّلًا بعد اكتمال الدوران[cite: 2]
					spinBtn.disabled = true;
					// تغيير نص زر الدوران إلى 'DONE'[cite: 2]
					spinBtn.textContent = 'DONE';
					// إظهار صندوق النتيجة إذا كان موجودًا[cite: 2]
					if (resultBox) resultBox.classList.add('drop-cut-show');
					// إظهار زر الموافقة إذا كان موجودًا[cite: 2]
					if (okBtn) okBtn.classList.add('drop-cut-show');
					// عرض النسبة المئوية الفائزة مسبوقة بعلامة '+'[cite: 2]
					if (resultPct) resultPct.textContent = '+' + res.percent + '%';
					// عرض رسالة الجائزة أو نص فارغ إذا لم تتوفر[cite: 2]
					if (resultAmt) resultAmt.textContent = res.mes || '';
					// تحديث أشرطة التقدم بناءً على بيانات الاستجابة[cite: 2]
					paintBars(res);
					// إزالة بانر الدوران من DOM بعد إتمام المطالبة[cite: 2]
					if (spinBanner && spinBanner.parentNode) spinBanner.parentNode.removeChild(spinBanner);
				// نهاية دالة showPrize الداخلية[cite: 2]
				}
				// إذا لم يكن الفهرس أو القيمة متطابقة للدوران الموجه، يتم عرض الجائزة مباشرة والخروج[cite: 2]
				if (!landed) {
					// استدعاء showPrize مباشرة[cite: 2]
					showPrize();
					// الخروج من دالة النجاح[cite: 2]
					return;
				// نهاية شرط عدم تطابق الفهرس[cite: 2]
				}
				// تحريك العجلة إلى الشريحة الفائزة idx ثم استدعاء showPrize عند الانتهاء[cite: 2]
				spinToIndex(idx, n, showPrize);
			// نهاية دالة success لطلب الدوران[cite: 2]
			},
			// رد النداء عند فشل طلب الشبكة الخاص بالدوران[cite: 2]
			error: function() {
				// إعادة تعيين حالة الدوران إلى false[cite: 2]
				spinning = false;
				// إعادة تفعيل زر الدوران[cite: 2]
				spinBtn.disabled = false;
				// إعادة نص زر الدوران إلى 'SPIN'[cite: 2]
				spinBtn.textContent = 'SPIN';
				// عرض إشعار خطأ الدوران[cite: 2]
				toast('Spin failed.', 'error');
			// نهاية دالة error لطلب الدوران[cite: 2]
			}
		// نهاية استدعاء $.ajax لـ claimSpin[cite: 2]
		});
	// نهاية دالة claimSpin[cite: 2]
	}
	// دالة لإنشاء عناصر الأضواء المحيطة بالعجلة داخل الحاوية #drop-cut-lights[cite: 2]
	function buildLights() {
		// البحث عن حاوية الأضواء في DOM[cite: 2]
		var box = document.getElementById('drop-cut-lights');
		// الخروج إذا لم تكن الحاوية موجودة أو إذا كانت تحتوي بالفعل على عناصر فرعية[cite: 2]
		if (!box || box.childNodes.length) return;
		// إنشاء 18 ضوءًا موزعة بزاوية 20 درجة لكل ضوء[cite: 2]
		for (var i = 0; i < 18; i++) {
			// إنشاء عنصر span لتمثيل ضوء واحد[cite: 2]
			var d = document.createElement('span');
			// إضافة الفئة CSS الخاصة بعنصر الضوء[cite: 2]
			d.className = 'drop-cut-light';
			// ضبط متغير CSS الخاص بالزاوية --a[cite: 2]
			d.style.setProperty('--a', (i * 20) + 'deg');
			// ضبط متغير CSS الخاص بتأخير الحركة --d[cite: 2]
			d.style.setProperty('--d', (i * 0.06) + 's');
			// إلحاق عنصر الضوء داخل الحاوية[cite: 2]
			box.appendChild(d);
		// نهاية حلقة إنشاء الأضواء[cite: 2]
		}
	// نهاية دالة buildLights[cite: 2]
	}
	// استدعاء buildLights لإنشاء أضواء العجلة عند التهيئة[cite: 2]
	buildLights();
	// رسم العجلة مبدئيًا إذا كان عنصر canvas موجودًا[cite: 2]
	if (canvas) drawWheel(cfg.segments || [0, 1, 5, 10, 15, 20, 30, 40, 50]);
	// دالة لإخفاء نافذة تأكيد البوست وتحديث سمة aria-hidden[cite: 2]
	function hideBoostModal() {
		// الخروج إذا لم تكن نافذة البوست موجودة[cite: 2]
		if (!boostOverlay) return;
		// إزالة الفئة المظهرة لنافذة البوست[cite: 2]
		boostOverlay.classList.remove('drop-cut-visible');
		// تعيين aria-hidden إلى true لإخفاء النافذة[cite: 2]
		boostOverlay.setAttribute('aria-hidden', 'true');
	// نهاية دالة hideBoostModal[cite: 2]
	}
	// ربط حدث النقر على زر البوست بدالة claimBoost إذا كان الزر موجودًا[cite: 2]
	if (boostBtn) boostBtn.addEventListener('click', claimBoost);
	// ربط حدث النقر على زر إغلاق نافذة البوست بدالة hideBoostModal إذا كان الزر موجودًا[cite: 2]
	if (boostClose) boostClose.addEventListener('click', hideBoostModal);
	// ربط حدث النقر على زر اللعب داخل نافذة البوست بدالة hideBoostModal إذا كان الزر موجودًا[cite: 2]
	if (boostPlay) boostPlay.addEventListener('click', hideBoostModal);
	// إغلاق نافذة البوست عند النقر مباشرة على الخلفية المظللة boostOverlay[cite: 2]
	if (boostOverlay) boostOverlay.addEventListener('click', function(e) { if (e.target === boostOverlay) hideBoostModal(); });
	// ربط حدث النقر على بانر الدوران بدالة showModal لفتح نافذة العجلة[cite: 2]
	if (spinBanner) spinBanner.addEventListener('click', showModal);
	// ربط حدث النقر على زر الدوران بدالة claimSpin لبدء عملية الدوران[cite: 2]
	if (spinBtn) spinBtn.addEventListener('click', claimSpin);
	// ربط حدث النقر على زر إغلاق نافذة العجلة بدالة hideModal[cite: 2]
	if (closeBtn) closeBtn.addEventListener('click', hideModal);
	// ربط حدث النقر على زر الموافقة داخل نافذة العجلة بدالة hideModal[cite: 2]
	if (okBtn) okBtn.addEventListener('click', hideModal);
	// إغلاق نافذة العجلة عند النقر مباشرة على الخلفية المظللة overlay[cite: 2]
	if (overlay) overlay.addEventListener('click', function(e) { if (e.target === overlay) hideModal(); });
// نهاية الدالة المجهولة وتنفيذها فورًا[cite: 2]
})();