(function () { // بداية دالة تُنفّذ فوراً (IIFE) لعزل متغيرات شريط التمرير عن النطاق العام
	const root = document.getElementById('drop_page_banner_slider'); // جلب العنصر الجذري لشريط لافتات الصفحة (#drop_page_banner_slider)
	const cards = root.querySelectorAll('[data-slide-key]'); // جلب جميع بطاقات الشرائح التي تحمل السمة data-slide-key داخل الشريط
	if (cards.length < 2) return; // الخروج إذا كان عدد الشرائح أقل من شريحتين (لا حاجة للتبديل أو التنقل)
	const dots = root.querySelectorAll('.page-banner-slider__dot'); // جلب نقاط المؤشر السفلية المقابلة لكل شريحة
	const pause = root.querySelector('.drop-promo__pause'); // جلب زر الإيقاف المؤقت / التشغيل التلقائي
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)'); // مراقبة تفضيل نظام المستخدم لتقليل الحركة (Reduced Motion)
	let index = 0, timer, visible = true, paused = motion.matches, focusWithin = false, hovering = false; // تعريف متغيرات الحالة: الفهرس الحالي، المؤقت، الرؤية في الشاشة، الإيقاف المؤقت، التركيز بلوحة المفاتيح، وتحويم الماوس
	function schedule() { // دالة لجدولة الانتقال التلقائي للشريحة التالية فقط عند تحقق جميع شروط التشغيل الآمن
		clearTimeout(timer); // إلغاء أي مؤقت انتقال سابق لمنع التداخل
		if (pause && !paused && visible && !document.hidden && !hovering && !focusWithin) { // التحقق من وجود زر الإيقاف وعدم إيقافه يدوياً وظهور الشريط في الشاشة ونشاط التبويب وعدم تحويم الماوس أو وجود تركيز داخلي
			timer = setTimeout(() => select(index + 1), Number(root.dataset.autoplayMs)); // جدولة الانتقال للشريحة التالية بعد المدة المحددة في data-autoplay-ms
		} // نهاية شرط شروط التشغيل التلقائي
	} // نهاية دالة schedule
	function select(next) { // دالة لتحديد وعرض الشريحة ذات الفهرس next وتحديث سمات الوصولية
		index = (next + cards.length) % cards.length; // حساب الفهرس الدائري بحيث يعود للبداية بعد النهاية وللنهاية قبل البداية
		cards.forEach((card, i) => { // المرور على جميع بطاقات الشرائح
			const active = i === index; // تحديد هل هذه البطاقة هي النشطة حالياً
			card.classList.toggle('is-active', active); // إضافة الصنف is-active للبطاقة النشطة وإزالته من البقية
			card.toggleAttribute('inert', !active); // تفعيل سمة inert (تعطيل التفاعل والتركيز) للبطاقات المخفية فقط
			card.setAttribute('aria-hidden', String(!active)); // تحديث aria-hidden لقارئات الشاشة (false للنشطة وtrue للمخفية)
			dots[i].setAttribute('aria-current', String(active)); // تحديث سمة aria-current للنقطة الموافقة للشريحة
		}); // نهاية حلقة البطاقات
		schedule(); // إعادة جدولة المؤقت للشريحة التالية
	} // نهاية دالة select
	function updatePause() { // دالة لتحديث مظهر ووصف زر الإيقاف/التشغيل وإعادة ضبط الجدولة
		if (pause) { // إذا وُجد زر الإيقاف المؤقت
			pause.setAttribute('aria-label', paused ? 'Play rotation' : 'Pause rotation'); // تحديث الوصف الصوتي للزر حسب الحالة
			pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ'; // تغيير رمز الزر بين مثلث التشغيل (▶) وعلامة الإيقاف (Ⅱ)
		} // نهاية شرط وجود الزر
		schedule(); // تحديث جدولة التشغيل التلقائي بناءً على الحالة الجديدة
	} // نهاية دالة updatePause
	dots.forEach((dot, i) => dot.addEventListener('click', () => select(i))); // ربط النقر على كل نقطة مؤشر للانتقال مباشرة إلى شريحتها
	if (pause) pause.addEventListener('click', () => { paused = !paused; updatePause(); }); // عند النقر على زر الإيقاف: عكس حالة paused وتحديث الواجهة والجدولة
	root.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; schedule(); }); // عند دخول مؤشر الماوس للشريط: تفعيل hovering وإيقاف المؤقت مؤقتاً
	root.addEventListener('pointerleave', () => { hovering = false; schedule(); }); // عند خروج مؤشر الماوس: إلغاء hovering وإعادة الجدولة
	root.addEventListener('focusin', () => { focusWithin = true; schedule(); }); // عند انتقال التركيز (Tab) إلى عنصر داخل الشريط: إيقاف التبديل التلقائي
	root.addEventListener('focusout', e => { focusWithin = root.contains(e.relatedTarget); schedule(); }); // عند خروج التركيز: التحقق إن انتقل لعنصر خارج الشريط ثم إعادة الجدولة
	document.addEventListener('visibilitychange', schedule); // إعادة فحص الجدولة عند تبديل المستخدم لتبويب المتصفح أو تصغيره
	motion.addEventListener('change', () => { paused = motion.matches; updatePause(); }); // التجاوب الفوري إذا غيّر المستخدم إعداد تقليل الحركة في نظام التشغيل
	if ('IntersectionObserver' in window) new IntersectionObserver(entries => { // إذا دعم المتصفح IntersectionObserver، مراقبة ظهور الشريط داخل مجال الرؤية
		visible = entries[0].isIntersecting; // تحديث متغير visible حسب ظهور الشريط على الشاشة أم خروجه بالتمرير
		schedule(); // تحديث الجدولة بناءً على حالة الرؤية
	}).observe(root); // بدء مراقبة العنصر الجذري للشريط
	let start; // متغير لتخزين نقطة بداية اللمس عند السحب على الشاشات اللمسية
	root.addEventListener('touchstart', e => { // الاستماع لبداية لمس الشريط بالإصبع
		start = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null; // حفظ نقطة البداية إذا كان اللمس بإصبع واحد ولم يكن على رابط أو زر
	}, {passive:true}); // تفعيل passive لتحسين سلاسة التمرير على الجوال
	root.addEventListener('touchend', e => { // الاستماع لرفع الإصبع بعد اللمس
		if (!start) return; // الخروج إذا لم تُسجل نقطة بداية صالحة
		const dx = e.changedTouches[0].clientX - start.clientX; // حساب مسافة السحب الأفقية بالبكسل
		const dy = e.changedTouches[0].clientY - start.clientY; // حساب مسافة السحب الرأسية بالبكسل
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) select(index + (dx < 0 ? 1 : -1)); // إذا كان السحب أفقياً واضحاً (> 40 بكسل وأكبر من الرأسي)، الانتقال للشريحة التالية أو السابقة
		start = null; // تصفير نقطة البداية بعد انتهاء السحب
	}, {passive:true}); // تفعيل passive للأداء
	root.addEventListener('touchcancel', () => { start = null; }); // تصفير نقطة البداية إذا انقطع اللمس فجأة
	updatePause(); // تشغيل التحديث الأولي لزر الإيقاف وبدء جدولة التبديل التلقائي
})(); // نهاية الدالة ذاتية التنفيذ وتشغيلها مباشرة