// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات ودوال مبدّل اللغة عن النطاق العام[cite: 7]
(function(){
	// دالة لاستخراج رمز الحماية CSRF الحالي من المتغير العام أو الكوكي[cite: 7]
	function csrfToken(){
		// تعليق توضيحي في الكود الأصلي: قيمة CSRF_HASH في الصفحة هي المرجع المعتمد لتجنب تعارض الكوكي المكرر[cite: 7]
		if (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) return CSRF_HASH;
		// البحث عن قيمة csrf_cookie_name في سلسلة document.cookie باستخدام تعبير نمطي[cite: 7]
		var ck = document.cookie.match(/(?:^|;\s*)csrf_cookie_name=([a-zA-Z0-9]+)/);
		// إرجاع القيمة الملتقطة إن وُجدت وإلا إرجاع سلسلة نصية فارغة[cite: 7]
		return (ck && ck[1]) ? ck[1] : '';
	// نهاية دالة csrfToken[cite: 7]
	}
	// دالة لإرجاع اسم حقل/معامل CSRF المعتمد[cite: 7]
	function csrfName(){
		// استخدام CSRF_NAME إذا كان معرفًا وغير فارغ، وإلا استخدام 'csrf_test_name'[cite: 7]
		return (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
	// نهاية دالة csrfName[cite: 7]
	}
	// دالة لإغلاق جميع قوائم مبدّلات اللغة المفتوحة وتحديث سمة aria-expanded[cite: 7]
	function closeAll(){
		// تحديد جميع عناصر مبدّل اللغة التي تحمل الفئة is-open والمرور عليها[cite: 7]
		document.querySelectorAll('.drop-lang-switcher.is-open').forEach(function(el){
			// إزالة الفئة is-open لإخفاء القائمة[cite: 7]
			el.classList.remove('is-open');
			// جلب زر التبديل داخل العنصر[cite: 7]
			var b = el.querySelector('.drop-lang-switcher__btn');
			// ضبط aria-expanded إلى 'false' إذا كان الزر موجودًا[cite: 7]
			if (b) b.setAttribute('aria-expanded', 'false');
		// نهاية حلقة إغلاق القوائم[cite: 7]
		});
	// نهاية دالة closeAll[cite: 7]
	}
	// دالة لإرسال طلب تغيير اللغة إلى الخادم ومعالجة النتيجة[cite: 7]
	function setLanguage(lang){
		// تحديد رابط process.php عبر الدالة العامة dropProcessUrl إن وُجدت، وإلا بناؤه من origin الحالي[cite: 7]
		var processUrl = (typeof window.dropProcessUrl === 'function')
			? window.dropProcessUrl()
			: (window.location.origin.replace(/\/$/, '') + '/process.php');
		// تجهيز كائن البيانات الأساسي لإرسال الإجراء واللغة[cite: 7]
		var data = { action: 'set_language', lang: lang };
		// إضافة رمز CSRF إلى كائن البيانات باسم الحقل المعتمد[cite: 7]
		data[csrfName()] = csrfToken();

		// دالة معالجة الاستجابة الناجحة من الخادم[cite: 7]
		function onOk(res){
			// إذا كانت الاستجابة ناجحة (ret يساوي '1') يتم إعادة تحميل الصفحة لتطبيق اللغة الجديدة[cite: 7]
			if (res && String(res.ret) === '1') {
				// إعادة تحميل الصفحة الحالية[cite: 7]
				window.location.reload();
				// الخروج من الدالة بعد طلب إعادة التحميل[cite: 7]
				return;
			// نهاية شرط نجاح تغيير اللغة[cite: 7]
			}
			// تسجيل تحذير في وحدة التحكم إذا لم ينجح تغيير اللغة وكان console.warn متاحًا[cite: 7]
			if (window.console && console.warn) console.warn('set_language failed', res);
		// نهاية دالة onOk[cite: 7]
		}

		// استخدام jQuery.ajax لإرسال الطلب إذا كانت مكتبة jQuery متاحة[cite: 7]
		if (window.jQuery) {
			// إرسال طلب POST يتوقع JSON[cite: 7]
			jQuery.ajax({
				// رابط الإرسال[cite: 7]
				url: processUrl,
				// طريقة الإرسال POST[cite: 7]
				type: 'POST',
				// نوع البيانات المتوقع JSON[cite: 7]
				dataType: 'json',
				// البيانات المرسلة[cite: 7]
				data: data
			// معالجة النجاح عبر onOk ومعالجة الفشل للتحقق من خطأ 403 (Forbidden / CSRF)[cite: 7]
			}).done(onOk).fail(function(xhr){
				// إذا كانت حالة الاستجابة 403 يتم تحديث رمز CSRF وإعادة إرسال الطلب مرة واحدة[cite: 7]
				if (xhr && xhr.status === 403) {
					// تحديث قيمة رمز CSRF في كائن البيانات[cite: 7]
					data[csrfName()] = csrfToken();
					// إعادة إرسال طلب AJAX مع الرمز المحدث وربطه بـ onOk[cite: 7]
					jQuery.ajax({
						url: processUrl,
						type: 'POST',
						dataType: 'json',
						data: data
					}).done(onOk);
				// نهاية شرط الخطأ 403[cite: 7]
				}
			// نهاية معالج fail[cite: 7]
			});
			// الخروج لأن الطلب أُرسل عبر jQuery[cite: 7]
			return;
		// نهاية فرع jQuery[cite: 7]
		}

		// بناء نص الجسم بصيغة application/x-www-form-urlencoded عند عدم توفر jQuery[cite: 7]
		var body = 'action=set_language&lang=' + encodeURIComponent(lang)
			+ '&' + encodeURIComponent(csrfName()) + '=' + encodeURIComponent(csrfToken());
		// إرسال الطلب باستخدام Fetch API مع تضمين بيانات الاعتماد من نفس المصدر[cite: 7]
		fetch(processUrl, {
			// طريقة الإرسال POST[cite: 7]
			method: 'POST',
			// ترويسات المحتوى وتحديد طلب AJAX[cite: 7]
			headers: {'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest'},
			// جسم الطلب المشفر[cite: 7]
			body: body,
			// إرسال الكوكي لنفس الأصل[cite: 7]
			credentials: 'same-origin'
		// التحقق من حالة استجابة HTTP وتحويلها إلى JSON[cite: 7]
		}).then(function(r){
			// رمي خطأ إذا لم تكن الاستجابة ضمن نطاق النجاح HTTP 2xx[cite: 7]
			if (!r.ok) throw new Error('HTTP ' + r.status);
			// تحليل جسم الاستجابة كـ JSON[cite: 7]
			return r.json();
		// تمرير كائن JSON إلى onOk وتجاهل أخطاء الشبكة أو التحليل عبر catch[cite: 7]
		}).then(onOk).catch(function(){});
	// نهاية دالة setLanguage[cite: 7]
	}
	// دالة لربط الأحداث بعنصر مبدّل لغة واحد root[cite: 7]
	function bindSwitcher(root){
		// الخروج إذا لم يكن العنصر موجودًا أو إذا كان قد تم ربطه مسبقًا[cite: 7]
		if (!root || root.getAttribute('data-bound') === '1') return;
		// وضع علامة data-bound="1" لمنع الربط المكرر[cite: 7]
		root.setAttribute('data-bound', '1');
		// جلب زر فتح/إغلاق القائمة داخل المبدّل[cite: 7]
		var btn = root.querySelector('.drop-lang-switcher__btn');
		// جلب عنصر القائمة المنسدلة للغات داخل المبدّل[cite: 7]
		var menu = root.querySelector('.drop-lang-switcher__menu');
		// الخروج إذا كان الزر أو القائمة مفقودَين[cite: 7]
		if (!btn || !menu) return;

		// ربط حدث النقر على زر المبدّل لتبديل فتح وإغلاق القائمة[cite: 7]
		btn.addEventListener('click', function(e){
			// منع السلوك الافتراضي للنقر[cite: 7]
			e.preventDefault();
			// منع انتشار الحدث إلى المستند حتى لا يتم إغلاق القائمة فورًا[cite: 7]
			e.stopPropagation();
			// تحديد ما إذا كانت القائمة ستُفتح بعكس حالتها الحالية[cite: 7]
			var willOpen = !root.classList.contains('is-open');
			// إغلاق جميع المبدّلات الأخرى أولًا[cite: 7]
			closeAll();
			// فتح المبدّل الحالي وتحديث aria-expanded إلى 'true' إذا كان سيُفتح[cite: 7]
			if (willOpen) {
				// إضافة الفئة is-open للمبدّل الحالي[cite: 7]
				root.classList.add('is-open');
				// تحديث سمة aria-expanded على الزر إلى 'true'[cite: 7]
				btn.setAttribute('aria-expanded', 'true');
			// نهاية شرط الفتح[cite: 7]
			}
		// نهاية مستمع النقر على الزر[cite: 7]
		});

		// ربط حدث النقر على القائمة لاختيار اللغة المطلوبة[cite: 7]
		menu.addEventListener('click', function(e){
			// منع انتشار الحدث للأعلى[cite: 7]
			e.stopPropagation();
			// البحث عن أقرب عنصر li يحمل السمة data-lang من هدف النقر[cite: 7]
			var li = e.target.closest('li[data-lang]');
			// الخروج إذا لم يتم النقر على عنصر لغة صالح[cite: 7]
			if (!li) return;
			// قراءة رمز اللغة من السمة data-lang[cite: 7]
			var lang = li.getAttribute('data-lang');
			// إغلاق جميع قوائم اللغات بعد الاختيار[cite: 7]
			closeAll();
			// الخروج دون إرسال طلب إذا كانت اللغة فارغة أو مطابقة للغة الحالية المحددة في window.DROP_LANG[cite: 7]
			if (!lang || lang === (window.DROP_LANG || '')) return;
			// استدعاء setLanguage لتغيير اللغة إلى lang[cite: 7]
			setLanguage(lang);
		// نهاية مستمع النقر على القائمة[cite: 7]
		});
	// نهاية دالة bindSwitcher[cite: 7]
	}
	// دالة للبحث عن جميع مبدّلات اللغة في المستند وربطها[cite: 7]
	function bindAll(){
		// جلب كل عناصر .drop-lang-switcher وتمرير كل منها إلى bindSwitcher[cite: 7]
		document.querySelectorAll('.drop-lang-switcher').forEach(bindSwitcher);
	// نهاية دالة bindAll[cite: 7]
	}
	// تشغيل bindAll بعد اكتمال تحميل DOM إذا كان لا يزال قيد التحميل، أو تشغيله فورًا[cite: 7]
	if (document.readyState === 'loading') {
		// انتظار حدث DOMContentLoaded لاستدعاء bindAll[cite: 7]
		document.addEventListener('DOMContentLoaded', bindAll);
	// إذا كان DOM جاهزًا بالفعل يتم استدعاء bindAll مباشرة[cite: 7]
	} else {
		// استدعاء bindAll فورًا[cite: 7]
		bindAll();
	// نهاية شرط جاهزية المستند[cite: 7]
	}
	// ربط مستمع نقر على المستند لإغلاق جميع قوائم اللغات عند النقر خارج أي مبدّل لغة[cite: 7]
	document.addEventListener('click', function(e){
		// تجاهل الإغلاق إذا كان النقر داخل عنصر .drop-lang-switcher[cite: 7]
		if (e.target.closest && e.target.closest('.drop-lang-switcher')) return;
		// إغلاق جميع القوائم المفتوحة[cite: 7]
		closeAll();
	// نهاية مستمع النقر العام على المستند[cite: 7]
	});
// نهاية الدالة المجهولة وتنفيذها فورًا[cite: 7]
})();