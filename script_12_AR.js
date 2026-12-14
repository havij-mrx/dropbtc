// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات نظام إغلاق البنرات عن النطاق العام[cite: 1]
(function () {
	// التحقق من عدم تعريف الكائن window.DropBannerDismiss مسبقًا لتجنب الكتابة فوقه[cite: 1]
	if (!window.DropBannerDismiss) {
		// إنشاء الكائن العام DropBannerDismiss لإدارة حالة إغلاق البنرات في التخزين المحلي[cite: 1]
		window.DropBannerDismiss = {
			// دالة توليد مفتاح localStorage بناءً على اسم البنر[cite: 1]
			storageKey: function (name) { return 'drop_banner_dismiss_' + String(name || ''); },
			// دالة التحقق مما إذا كان البنر مغلقًا لاسم ونسخة محددة[cite: 1]
			isDismissed: function (name, version) {
				// بدء كتلة try لالتقاط أي استثناءات قد تحدث أثناء الوصول إلى localStorage[cite: 1]
				try {
					// التحقق من توفر localStorage في كائن window وإرجاع false إذا لم يكن متاحًا[cite: 1]
					if (!window.localStorage) return false;
					// قراءة القيمة المخزنة في localStorage باستخدام المفتاح الناتج عن storageKey[cite: 1]
					var stored = localStorage.getItem(this.storageKey(name));
					// إذا كانت القيمة null أو undefined أو سلسلة نصية فارغة فالبنر غير مغلق[cite: 1]
					if (stored == null || stored === '') return false;
					// إذا تم تمرير رقم نسخة غير فارغ، يُشترط تطابق القيمة المخزنة مع النسخة كنص[cite: 1]
					if (version != null && String(version) !== '') return stored === String(version);
					// في حال عدم تحديد نسخة، يُعتبر مغلقًا إذا كانت القيمة '1' أو أي قيمة حقيقية غير فارغة[cite: 1]
					return stored === '1' || !!stored;
				// التقاط أي خطأ (مثل وضع التصفح الخاص أو تعطيل التخزين) وإرجاع false بأمان[cite: 1]
				} catch (e) { return false; }
			},
			// دالة تسجيل إغلاق البنر في localStorage مع رقم نسخة اختياري[cite: 1]
			dismiss: function (name, version) {
				// بدء كتلة try لحماية عملية الكتابة في localStorage من الأخطاء[cite: 1]
				try {
					// الخروج مبكرًا إذا لم يكن window.localStorage متاحًا[cite: 1]
					if (!window.localStorage) return;
					// حفظ رقم النسخة كنص إن وُجد وكان غير فارغ، وإلا حفظ القيمة الافتراضية '1'[cite: 1]
					localStorage.setItem(this.storageKey(name), (version != null && String(version) !== '') ? String(version) : '1');
				// تجاهل أي خطأ يحدث أثناء الكتابة في localStorage دون تعطيل باقي الكود[cite: 1]
				} catch (e2) {}
			}
		};
	// نهاية شرط التحقق من عدم وجود window.DropBannerDismiss[cite: 1]
	}
// نهاية الدالة الأولى وتنفيذها فورًا[cite: 1]
})();
// بداية الدالة الثانية المجهولة التي تُنفذ فورًا لإدارة شريط زيادة الرهان العام[cite: 1]
(function () {
	// جلب عنصر الشريط الترويجي من DOM عبر المعرف الخاص به[cite: 1]
	var bar = document.getElementById('drop_global_wager_boost_bar');
	// إنهاء تنفيذ الدالة مبكرًا إذا لم يكن الشريط موجودًا في الصفحة[cite: 1]
	if (!bar) return;
	// تعريف متغير لتخزين معرف المؤقت الزمني الخاص بالعدّاد التنازلي[cite: 1]
	var timer = null;
	// قراءة رابط التوجيه من السمة data-multiply-href أو استخدام '#double_your_btc' كقيمة افتراضية[cite: 1]
	var multiplyHref = bar.getAttribute('data-multiply-href') || '#double_your_btc';
	// دالة مساعدة لإضافة صفر بادئ للأرقام المكونة من خانة واحدة[cite: 1]
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	// دالة لإيقاف المؤقت الزمني الحالي وتصفير مرجعه[cite: 1]
	function stop() {
		// التحقق من وجود مؤقت نشط لإلغائه وتعيين timer إلى null[cite: 1]
		if (timer) { clearTimeout(timer); timer = null; }
	// نهاية دالة stop[cite: 1]
	}
	// دالة لتعقيم النصوص وتحويل الرموز الخاصة إلى كيانات HTML آمنة[cite: 1]
	function escHtml(s) {
		// تحويل المدخل إلى نص ثم استبدال علامات & و< و> و" تباعًا[cite: 1]
		return String(s)
			// استبدال علامة العطف & بـ &amp;[cite: 1]
			.replace(/&/g, '&amp;')
			// استبدال علامة الأصغر < بـ &lt;[cite: 1]
			.replace(/</g, '&lt;')
			// استبدال علامة الأكبر > بـ &gt;[cite: 1]
			.replace(/>/g, '&gt;')
			// استبدال علامة الاقتباس المزدوجة " بـ &quot;[cite: 1]
			.replace(/"/g, '&quot;');
	// نهاية دالة escHtml[cite: 1]
	}
	// دالة لجلب نص زر الدعوة للإجراء (CTA) الخاص بالعرض[cite: 1]
	function gwbCtaLabel() {
		// تهيئة متغير النص بقيمة ابتدائية فارغة[cite: 1]
		var t = '';
		// محاولة قراءة الترجمة من قاموس window.DROP_I18N إذا كان متوفرًا[cite: 1]
		if (window.DROP_I18N && window.DROP_I18N['promo.global_wager_boost.cta']) {
			// إسناد النص المترجم إلى المتغير t[cite: 1]
			t = window.DROP_I18N['promo.global_wager_boost.cta'];
		// في حال عدم توفر القاموس، التحقق مما إذا كانت window.dl دالة ترجمة متاحة[cite: 1]
		} else if (typeof window.dl === 'function') {
			// استدعاء window.dl لجلب النص مع تمرير 'Play now' كقيمة احتياطية[cite: 1]
			t = window.dl('promo.global_wager_boost.cta', 'Play now');
		// نهاية شرط جلب نص زر CTA[cite: 1]
		}
		// إذا كان النص فارغًا أو يساوي اسم المفتاح نفسه، يتم استخدام 'Play now' كقيمة افتراضية[cite: 1]
		if (!t || t === 'promo.global_wager_boost.cta') t = 'Play now';
		// إرجاع النص النهائي محوّلًا إلى سلسلة نصية[cite: 1]
		return String(t);
	// نهاية دالة gwbCtaLabel[cite: 1]
	}
	// دالة لبناء نص البنر الرئيسي واستبدال العنصر النائب {PCT} بالنسبة المئوية[cite: 1]
	function gwbBannerText(pct) {
		// ضبط النسبة المئوية كنص مع استخدام 50 كقيمة افتراضية إذا لم تُمرر قيمة[cite: 1]
		pct = String(pct || 50);
		// تهيئة متغير نص البنر بقيمة فارغة[cite: 1]
		var t = '';
		// محاولة قراءة نص البنر من window.DROP_I18N إن وُجد[cite: 1]
		if (window.DROP_I18N && window.DROP_I18N['promo.global_wager_boost.banner']) {
			// إسناد نص البنر المترجم إلى t[cite: 1]
			t = window.DROP_I18N['promo.global_wager_boost.banner'];
		// محاولة جلب النص عبر دالة window.dl إذا كانت متاحة[cite: 1]
		} else if (typeof window.dl === 'function') {
			// استدعاء window.dl لمفتاح نص البنر[cite: 1]
			t = window.dl('promo.global_wager_boost.banner');
		// نهاية شرط جلب نص البنر[cite: 1]
		}
		// إذا لم يُعثر على نص أو عاد اسم المفتاح كما هو، يُستخدم القالب الافتراضي الإنجليزي[cite: 1]
		if (!t || t === 'promo.global_wager_boost.banner') {
			// تكوين النص الافتراضي متضمنًا النسبة المئوية ورمز {CTA}[cite: 1]
			t = '+' + pct + '% WAGER BOOST ON · {CTA} — ends in';
		// نهاية شرط القالب الافتراضي[cite: 1]
		}
		// استبدال جميع تكرارات {PCT} في النص بقيمة pct وإرجاع النتيجة[cite: 1]
		return String(t).split('{PCT}').join(pct);
	// نهاية دالة gwbBannerText[cite: 1]
	}
	// دالة لتوليد شيفرة HTML الكاملة لنص البنر مدمجًا فيها رابط الدعوة للإجراء[cite: 1]
	function gwbBannerHtml(pct) {
		// الحصول على نص البنر بعد استبدال {PCT}[cite: 1]
		var t = gwbBannerText(pct);
		// بناء وسم الرابط <a> مع تعقيم الرابط ونص الزر وتحديد الفئة وسمة التبويب[cite: 1]
		var cta = '<a class="drop-gwb-play double_your_btc_link" href="'
			// إلحاق الرابط بعد تعقيمه ضد أكواد HTML[cite: 1]
			+ escHtml(multiplyHref)
			// إضافة سمة data-drop-tab وتسمية نص الزر بعد تعقيمه[cite: 1]
			+ '" data-drop-tab="double_your_btc">'
			+ escHtml(gwbCtaLabel())
			// إغلاق وسم الرابط[cite: 1]
			+ '</a>';
		// التحقق مما إذا كان النص يحتوي على العنصر النائب {CTA}[cite: 1]
		if (t.indexOf('{CTA}') !== -1) {
			// تقسيم النص إلى جزأين: ما قبل {CTA} وما بعدها[cite: 1]
			var parts = t.split('{CTA}');
			// إرجاع الجزء الأول معقّمًا متبوعًا برابط CTA ثم الجزء الثاني معقّمًا[cite: 1]
			return escHtml(parts[0] || '') + cta + escHtml(parts[1] || '');
		// نهاية شرط وجود {CTA}[cite: 1]
		}
		// إذا لم يوجد {CTA} في النص، يُلحق النص المعقّم متبوعًا بمسافة ثم رابط CTA[cite: 1]
		return escHtml(t) + ' ' + cta;
	// نهاية دالة gwbBannerHtml[cite: 1]
	}
	// دالة لتحديث محتوى عنصر النص داخل الشريط الترويجي[cite: 1]
	function renderBannerText(pct) {
		// البحث عن العنصر ذي الفئة .drop-gwb-text داخل الشريط[cite: 1]
		var txt = bar.querySelector('.drop-gwb-text');
		// تحديث المحتوى الداخلي للعنصر إذا كان موجودًا[cite: 1]
		if (txt) txt.innerHTML = gwbBannerHtml(pct);
	// نهاية دالة renderBannerText[cite: 1]
	}
	// دالة للتنقل إلى تبويب مضاعفة الرصيد عند النقر على رابط البنر[cite: 1]
	function goMultiply(e) {
		// إذا وُجد كائن الحدث e، يتم منع السلوك الافتراضي للرابط ومنع انتشار الحدث للأعلى[cite: 1]
		if (e) {
			// منع الانتقال الافتراضي عبر الرابط[cite: 1]
			e.preventDefault();
			// منع انتقال الحدث إلى العناصر الأب[cite: 1]
			e.stopPropagation();
		// نهاية شرط وجود الحدث e[cite: 1]
		}
		// إذا كانت دالة تبديل التبويبات العامة متاحة، يتم استدعاؤها لتفعيل تبويب double_your_btc[cite: 1]
		if (typeof window.DropSwitchPageTabs === 'function') {
			// استدعاء DropSwitchPageTabs وتمرير اسم التبويب[cite: 1]
			window.DropSwitchPageTabs('double_your_btc');
		// وإلا يتم تغيير الهاش في عنوان الصفحة مباشرة كخطة بديلة[cite: 1]
		} else {
			// تعيين location.hash إلى 'double_your_btc'[cite: 1]
			window.location.hash = 'double_your_btc';
		// نهاية شرط التنقل إلى التبويب[cite: 1]
		}
	// نهاية دالة goMultiply[cite: 1]
	}
	// إضافة مستمع لحدث النقر على الشريط بالكامل باستخدام تفويض الأحداث (Event Delegation)[cite: 1]
	bar.addEventListener('click', function (e) {
		// البحث عن أقرب عنصر رابط يحمل الفئة drop-gwb-play انطلاقًا من هدف النقر[cite: 1]
		var a = e.target && e.target.closest ? e.target.closest('a.drop-gwb-play') : null;
		// تجاهل النقر إذا لم يتم الضغط داخل رابط drop-gwb-play[cite: 1]
		if (!a) return;
		// تنفيذ دالة الانتقال إلى التبويب عند النقر على الرابط الصحيح[cite: 1]
		goMultiply(e);
	// نهاية مستمع حدث النقر[cite: 1]
	});
	// دالة مساعدة للتحقق من إغلاق بنر 'gwb' حسب وقت الانتهاء ends[cite: 1]
	function gwbDismissed(ends) {
		// إرجاع false إذا لم يكن كائن DropBannerDismiss متوفرًا[cite: 1]
		if (!window.DropBannerDismiss) return false;
		// الاستعلام من DropBannerDismiss عن حالة إغلاق 'gwb' للنسخة الممثلة بوقت الانتهاء[cite: 1]
		return window.DropBannerDismiss.isDismissed('gwb', String(ends || 0));
	// نهاية دالة gwbDismissed[cite: 1]
	}
	// دالة تحديث العدّاد التنازلي وحالة إظهار أو إخفاء الشريط كل ثانية[cite: 1]
	function tick() {
		// إيقاف أي مؤقت سابق قبل جدولة أو حساب التحديث الجديد[cite: 1]
		stop();
		// قراءة وقت الانتهاء بالثواني من السمة data-ends-at وتحويله إلى عدد صحيح عشري[cite: 1]
		var ends = parseInt(bar.getAttribute('data-ends-at'), 10) || 0;
		// حساب عدد الثواني المتبقية بطرح الوقت الحالي بالثواني من وقت الانتهاء[cite: 1]
		var left = ends - Math.floor(Date.now() / 1000);
		// تحديد عنصر عرض العدّاد التنازلي داخل الشريط[cite: 1]
		var cd = bar.querySelector('.drop-gwb-cd');
		// إذا انتهى الوقت (left <= 0) أو كان وقت الانتهاء غير صالح (ends <= 0) يتم إخفاء الشريط والخروج[cite: 1]
		if (left <= 0 || ends <= 0) {
			// إخفاء الشريط عبر CSS[cite: 1]
			bar.style.display = 'none';
			// الخروج دون جدولة مؤقت جديد[cite: 1]
			return;
		// نهاية شرط انتهاء الوقت[cite: 1]
		}
		// تحديث سمة data-drop-dismiss-version لتتوافق مع وقت الانتهاء الحالي للعرض[cite: 1]
		bar.setAttribute('data-drop-dismiss-version', String(ends));
		// التحقق مما إذا كان المستخدم قد أغلق هذه النسخة من البنر مسبقًا[cite: 1]
		if (gwbDismissed(ends)) {
			// إخفاء الشريط إذا كان مغلقًا والخروج من الدالة[cite: 1]
			bar.style.display = 'none';
			// إيقاف استمرار العدّاد لهذا البنر المغلق[cite: 1]
			return;
		// نهاية شرط التحقق من الإغلاق[cite: 1]
		}
		// إظهار الشريط بإزالة الإخفاء المباشر (إعادة display إلى القيمة الافتراضية لـ CSS)[cite: 1]
		bar.style.display = '';
		// حساب عدد الساعات الكاملة المتبقية[cite: 1]
		var h = Math.floor(left / 3600);
		// حساب عدد الدقائق المتبقية بعد استبعاد الساعات[cite: 1]
		var m = Math.floor((left % 3600) / 60);
		// حساب عدد الثواني المتبقية بعد استبعاد الدقائق[cite: 1]
		var s = left % 60;
		// تحديث نص العدّاد التنازلي بصيغة HH:MM:SS إذا وُجد عنصر .drop-gwb-cd[cite: 1]
		if (cd) cd.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
		// جدولة استدعاء الدالة tick مرة أخرى بعد 1000 مللي ثانية (ثانية واحدة)[cite: 1]
		timer = setTimeout(tick, 1000);
	// نهاية دالة tick[cite: 1]
	}
	// تعريف دالة عامة DropSyncGlobalWagerBoost لمزامنة بيانات العرض مع واجهة الشريط[cite: 1]
	window.DropSyncGlobalWagerBoost = function (st) {
		// التحقق من وجود كائن الحالة st وأن العرض نشط (active == 1) وله وقت انتهاء أكبر من الصفر[cite: 1]
		if (!st || parseInt(st.active, 10) !== 1 || !(parseInt(st.ends_at, 10) > 0)) {
			// تصفير سمة وقت الانتهاء في الشريط[cite: 1]
			bar.setAttribute('data-ends-at', '0');
			// تصفير سمة نسخة الإغلاق في الشريط[cite: 1]
			bar.setAttribute('data-drop-dismiss-version', '0');
			// إخفاء الشريط لأن العرض غير نشط أو منتهٍ[cite: 1]
			bar.style.display = 'none';
			// إيقاف المؤقت الزمني النشط[cite: 1]
			stop();
			// الخروج من دالة المزامنة[cite: 1]
			return;
		// نهاية شرط عدم نشاط العرض[cite: 1]
		}
		// استخراج نسبة الزيادة المئوية من الحالة أو استخدام 50 كقيمة افتراضية[cite: 1]
		var pct = parseInt(st.pct, 10) || 50;
		// استخراج طابع زمن الانتهاء بالثواني من الحالة[cite: 1]
		var endsAt = parseInt(st.ends_at, 10) || 0;
		// تحديث سمة data-ends-at في عنصر الشريط[cite: 1]
		bar.setAttribute('data-ends-at', String(endsAt));
		// تحديث سمة data-drop-dismiss-version بقيمة وقت الانتهاء[cite: 1]
		bar.setAttribute('data-drop-dismiss-version', String(endsAt));
		// تحديث سمة data-pct في عنصر الشريط بنسبة الزيادة الجديدة[cite: 1]
		bar.setAttribute('data-pct', String(pct));
		// إعادة رسم نص البنر ورابط الدعوة للإجراء بالنسبة الجديدة[cite: 1]
		renderBannerText(pct);
		// تشغيل أو تحديث العدّاد التنازلي فورًا[cite: 1]
		tick();
	// نهاية الدالة العامة DropSyncGlobalWagerBoost[cite: 1]
	};
	// تعليق توضيحي: ضمان عدم بقاء {PCT} خامًا عند الرسم الأول إذا غيّر DROP_I18N مسارات المزامنة اللاحقة[cite: 1]
	var initPct = parseInt(bar.getAttribute('data-pct'), 10) || 50;
	// جلب عنصر النص الأولي داخل الشريط للتحقق من سلامة محتواه[cite: 1]
	var initTxt = bar.querySelector('.drop-gwb-text');
	// التحقق من وجود عنصر النص وأنه لا يحتوي على {PCT} غير مستبدل أو يفتقد رابط الدعوة للإجراء[cite: 1]
	if (initTxt && (String(initTxt.textContent || '').indexOf('{PCT}') !== -1 || !initTxt.querySelector('.drop-gwb-play'))) {
		// إعادة توليد وعرض نص البنر الأولي باستخدام النسبة الابتدائية initPct[cite: 1]
		renderBannerText(initPct);
	// نهاية شرط التحقق الأولي للنص[cite: 1]
	}
	// بدء تشغيل العدّاد التنازلي الأولي عند تحميل السكربت[cite: 1]
	tick();
// نهاية الدالة الثانية وتنفيذها فورًا[cite: 1]
})();