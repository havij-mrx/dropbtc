// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات ودوال مبدّل اللغة عن النطاق العام[cite: 6]
(function(){
	// دالة لاستخراج رمز الحماية CSRF الحالي من المتغير العام أو الكوكي[cite: 6]
	function csrfToken(){
		// تعليق توضيحي في الكود الأصلي: قيمة CSRF_HASH في الصفحة هي المرجع المعتمد لتجنب تعارض الكوكي المكرر[cite: 6]
		if (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) return CSRF_HASH;
		// البحث عن قيمة csrf_cookie_name في سلسلة document.cookie باستخدام تعبير نمطي[cite: 6]
		var ck = document.cookie.match(/(?:^|;\s*)csrf_cookie_name=([a-zA-Z0-9]+)/);
		// إرجاع القيمة الملتقطة إن وُجدت وإلا إرجاع سلسلة نصية فارغة[cite: 6]
		return (ck && ck[1]) ? ck[1] : '';
	// نهاية دالة csrfToken[cite: 6]
	}
	// دالة لإرجاع اسم حقل/معامل CSRF المعتمد[cite: 6]
	function csrfName(){
		// استخدام CSRF_NAME إذا كان معرفًا وغير فارغ، وإلا استخدام 'csrf_test_name'[cite: 6]
		return (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
	// نهاية دالة csrfName[cite: 6]
	}
	// دالة لإغلاق جميع قوائم مبدّلات اللغة المفتوحة وتحديث سمة aria-expanded[cite: 6]
	function closeAll(){
		// تحديد جميع عناصر مبدّل اللغة التي تحمل الفئة is-open والمرور عليها[cite: 6]
		document.querySelectorAll('.drop-lang-switcher.is-open').forEach(function(el){
			// إزالة الفئة is-open لإخفاء القائمة[cite: 6]
			el.classList.remove('is-open');
			// جلب زر التبديل داخل العنصر[cite: 6]
			var b = el.querySelector('.drop-lang-switcher__btn');
			// ضبط aria-expanded إلى 'false' إذا كان الزر موجودًا[cite: 6]
			if (b) b.setAttribute('aria-expanded', 'false');
		// نهاية حلقة إغلاق القوائم[cite: 6]
		});
	// نهاية دالة closeAll[cite: 6]
	}
	// دالة لإرسال طلب تغيير اللغة إلى الخادم ومعالجة النتيجة[cite: 6]
	function setLanguage(lang){
		// تحديد رابط process.php عبر الدالة العامة dropProcessUrl إن وُجدت، وإلا بناؤه من origin الحالي[cite: 6]
		var processUrl = (typeof window.dropProcessUrl === 'function')
			? window.dropProcessUrl()
			: (window.location.origin.replace(/\/$/, '') + '/process.php');
		// تجهيز كائن البيانات الأساسي لإرسال الإجراء واللغة[cite: 6]
		var data = { action: 'set_language', lang: lang };
		// إضافة رمز CSRF إلى كائن البيانات باسم الحقل المعتمد[cite: 6]
		data[csrfName()] = csrfToken();

		// دالة معالجة الاستجابة الناجحة من الخادم[cite: 6]
		function onOk(res){
			// إذا كانت الاستجابة ناجحة (ret يساوي '1') يتم إعادة تحميل الصفحة لتطبيق اللغة الجديدة[cite: 6]
			if (res && String(res.ret) === '1') {
				// إعادة تحميل الصفحة الحالية[cite: 6]
				window.location.reload();
				// الخروج من الدالة بعد طلب إعادة التحميل[cite: 6]
				return;
			// نهاية شرط نجاح تغيير اللغة[cite: 6]
			}
			// تسجيل تحذير في وحدة التحكم إذا لم ينجح تغيير اللغة وكان console.warn متاحًا[cite: 6]
			if (window.console && console.warn) console.warn('set_language failed', res);
		// نهاية دالة onOk[cite: 6]
		}

		// استخدام jQuery.ajax لإرسال الطلب إذا كانت مكتبة jQuery متاحة[cite: 6]
		if (window.jQuery) {
			// إرسال طلب POST يتوقع JSON[cite: 6]
			jQuery.ajax({
				// رابط الإرسال[cite: 6]
				url: processUrl,
				// طريقة الإرسال POST[cite: 6]
				type: 'POST',
				// نوع البيانات المتوقع JSON[cite: 6]
				dataType: 'json',
				// البيانات المرسلة[cite: 6]
				data: data
			// معالجة النجاح عبر onOk ومعالجة الفشل للتحقق من خطأ 403 (Forbidden / CSRF)[cite: 6]
			}).done(onOk).fail(function(xhr){
				// إذا كانت حالة الاستجابة 403 يتم تحديث رمز CSRF وإعادة إرسال الطلب مرة واحدة[cite: 6]
				if (xhr && xhr.status === 403) {
					// تحديث قيمة رمز CSRF في كائن البيانات[cite: 6]
					data[csrfName()] = csrfToken();
					// إعادة إرسال طلب AJAX مع الرمز المحدث وربطه بـ onOk[cite: 6]
					jQuery.ajax({
						url: processUrl,
						type: 'POST',
						dataType: 'json',
						data: data
					}).done(onOk);
				// نهاية شرط الخطأ 403[cite: 6]
				}
			// نهاية معالج fail[cite: 6]
			});
			// الخروج لأن الطلب أُرسل عبر jQuery[cite: 6]
			return;
		// نهاية فرع jQuery[cite: 6]
		}

		// بناء نص الجسم بصيغة application/x-www-form-urlencoded عند عدم توفر jQuery[cite: 6]
		var body = 'action=set_language&lang=' + encodeURIComponent(lang)
			+ '&' + encodeURIComponent(csrfName()) + '=' + encodeURIComponent(csrfToken());
		// إرسال الطلب باستخدام Fetch API مع تضمين بيانات الاعتماد من نفس المصدر[cite: 6]
		fetch(processUrl, {
			// طريقة الإرسال POST[cite: 6]
			method: 'POST',
			// ترويسات المحتوى وتحديد طلب AJAX[cite: 6]
			headers: {'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest'},
			// جسم الطلب المشفر[cite: 6]
			body: body,
			// إرسال الكوكي لنفس الأصل[cite: 6]
			credentials: 'same-origin'
		// التحقق من حالة استجابة HTTP وتحويلها إلى JSON[cite: 6]
		}).then(function(r){
			// رمي خطأ إذا لم تكن الاستجابة ضمن نطاق النجاح HTTP 2xx[cite: 6]
			if (!r.ok) throw new Error('HTTP ' + r.status);
			// تحليل جسم الاستجابة كـ JSON[cite: 6]
			return r.json();
		// تمرير كائن JSON إلى onOk وتجاهل أخطاء الشبكة أو التحليل عبر catch[cite: 6]
		}).then(onOk).catch(function(){});
	// نهاية دالة setLanguage[cite: 6]
	}
	// دالة لربط الأحداث بعنصر مبدّل لغة واحد root[cite: 6]
	function bindSwitcher(root){
		// الخروج إذا لم يكن العنصر موجودًا أو إذا كان قد تم ربطه مسبقًا[cite: 6]
		if (!root || root.getAttribute('data-bound') === '1') return;
		// وضع علامة data-bound="1" لمنع الربط المكرر[cite: 6]
		root.setAttribute('data-bound', '1');
		// جلب زر فتح/إغلاق القائمة داخل المبدّل[cite: 6]
		var btn = root.querySelector('.drop-lang-switcher__btn');
		// جلب عنصر القائمة المنسدلة للغات داخل المبدّل[cite: 6]
		var menu = root.querySelector('.drop-lang-switcher__menu');
		// الخروج إذا كان الزر أو القائمة مفقودَين[cite: 6]
		if (!btn || !menu) return;

		// ربط حدث النقر على زر المبدّل لتبديل فتح وإغلاق القائمة[cite: 6]
		btn.addEventListener('click', function(e){
			// منع السلوك الافتراضي للنقر[cite: 6]
			e.preventDefault();
			// منع انتشار الحدث إلى المستند حتى لا يتم إغلاق القائمة فورًا[cite: 6]
			e.stopPropagation();
			// تحديد ما إذا كانت القائمة ستُفتح بعكس حالتها الحالية[cite: 6]
			var willOpen = !root.classList.contains('is-open');
			// إغلاق جميع المبدّلات الأخرى أولًا[cite: 6]
			closeAll();
			// فتح المبدّل الحالي وتحديث aria-expanded إلى 'true' إذا كان سيُفتح[cite: 6]
			if (willOpen) {
				// إضافة الفئة is-open للمبدّل الحالي[cite: 6]
				root.classList.add('is-open');
				// تحديث سمة aria-expanded على الزر إلى 'true'[cite: 6]
				btn.setAttribute('aria-expanded', 'true');
			// نهاية شرط الفتح[cite: 6]
			}
		// نهاية مستمع النقر على الزر[cite: 6]
		});

		// ربط حدث النقر على القائمة لاختيار اللغة المطلوبة[cite: 6]
		menu.addEventListener('click', function(e){
			// منع انتشار الحدث للأعلى[cite: 6]
			e.stopPropagation();
			// البحث عن أقرب عنصر li يحمل السمة data-lang من هدف النقر[cite: 6]
			var li = e.target.closest('li[data-lang]');
			// الخروج إذا لم يتم النقر على عنصر لغة صالح[cite: 6]
			if (!li) return;
			// قراءة رمز اللغة من السمة data-lang[cite: 6]
			var lang = li.getAttribute('data-lang');
			// إغلاق جميع قوائم اللغات بعد الاختيار[cite: 6]
			closeAll();
			// الخروج دون إرسال طلب إذا كانت اللغة فارغة أو مطابقة للغة الحالية المحددة في window.DROP_LANG[cite: 6]
			if (!lang || lang === (window.DROP_LANG || '')) return;
			// استدعاء setLanguage لتغيير اللغة إلى lang[cite: 6]
			setLanguage(lang);
		// نهاية مستمع النقر على القائمة[cite: 6]
		});
	// نهاية دالة bindSwitcher[cite: 6]
	}
	// دالة للبحث عن جميع مبدّلات اللغة في المستند وربطها[cite: 6]
	function bindAll(){
		// جلب كل عناصر .drop-lang-switcher وتمرير كل منها إلى bindSwitcher[cite: 6]
		document.querySelectorAll('.drop-lang-switcher').forEach(bindSwitcher);
	// نهاية دالة bindAll[cite: 6]
	}
	// تشغيل bindAll بعد اكتمال تحميل DOM إذا كان لا يزال قيد التحميل، أو تشغيله فورًا[cite: 6]
	if (document.readyState === 'loading') {
		// انتظار حدث DOMContentLoaded لاستدعاء bindAll[cite: 6]
		document.addEventListener('DOMContentLoaded', bindAll);
	// إذا كان DOM جاهزًا بالفعل يتم استدعاء bindAll مباشرة[cite: 6]
	} else {
		// استدعاء bindAll فورًا[cite: 6]
		bindAll();
	// نهاية شرط جاهزية المستند[cite: 6]
	}
	// ربط مستمع نقر على المستند لإغلاق جميع قوائم اللغات عند النقر خارج أي مبدّل لغة[cite: 6]
	document.addEventListener('click', function(e){
		// تجاهل الإغلاق إذا كان النقر داخل عنصر .drop-lang-switcher[cite: 6]
		if (e.target.closest && e.target.closest('.drop-lang-switcher')) return;
		// إغلاق جميع القوائم المفتوحة[cite: 6]
		closeAll();
	// نهاية مستمع النقر العام على المستند[cite: 6]
	});
// نهاية الدالة المجهولة وتنفيذها فورًا[cite: 6]
})();