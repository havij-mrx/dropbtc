(function() { // بداية دالة تُنفّذ فوراً (IIFE) لعزل المتغيرات عن النطاق العام
	var root = document.getElementById('surveys_tab'); // جلب العنصر الجذري لتبويب الاستطلاعات (#surveys_tab)
	if (!root || root.getAttribute('data-survey-bound') === '1') return; // الخروج إذا لم يوجد التبويب أو تم ربط أحداثه مسبقاً
	root.setAttribute('data-survey-bound', '1'); // وضع علامة data-survey-bound="1" لمنع تكرار ربط الأحداث
	function loadWall(name) { // دالة لتحميل إطار العرض (iframe) الخاص بمزود استطلاعات محدد كسولياً (عند الحاجة فقط)
		var wall = root.querySelector('[data-survey-wall="' + name + '"] iframe'); // البحث عن عنصر iframe داخل جدار الاستطلاعات المطابق للاسم name
		if (!wall) return; // الخروج إذا لم يُعثر على عنصر iframe
		var src = wall.getAttribute('data-src'); // قراءة رابط الاستطلاعات المؤجّل المخزن في السمة data-src
		if (src && !wall.getAttribute('src')) { // التحقق من وجود رابط data-src وأن السمة src لم تُعيّن بعد
			wall.setAttribute('src', src); // تعيين السمة src بالرابط لبدء تحميل صفحة المزود فعلياً
		} // نهاية شرط تعيين src
	} // نهاية دالة loadWall
	if (window.jQuery) { // التحقق من توفر مكتبة jQuery في الصفحة
		window.jQuery(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين تبويبات الموقع
			if (tab === 'surveys') { // إذا كان التبويب المفتوح الآن هو تبويب الاستطلاعات (surveys)
				var on = root.querySelector('.drop-survey-switch__btn.is-on'); // البحث عن زر المزود المفعّل حالياً (الذي يحمل الصنف is-on)
				loadWall(on ? on.getAttribute('data-survey-provider') : "cpx"); // تحميل إطار المزود المفعّل أو مزود "cpx" افتراضياً
			} // نهاية شرط تبويب الاستطلاعات
		}); // نهاية مستمع drop:tab-show
	} // نهاية شرط توفر jQuery
	root.addEventListener('click', function(e) { // ربط مستمع نقر أصيل (Vanilla JS) على حاوية تبويب الاستطلاعات للتبديل بين المزودين
		var btn = e.target.closest ? e.target.closest('[data-survey-provider]') : null; // البحث عن أقرب عنصر أب للهدف يحمل السمة data-survey-provider
		if (!btn || !root.contains(btn)) return; // الخروج إذا لم يكن النقر على زر مزود أو لم يكن داخل حاوية الاستطلاعات
		var name = btn.getAttribute('data-survey-provider'); // قراءة اسم مزود الاستطلاعات من الزر المضغوط
		var buttons = root.querySelectorAll('[data-survey-provider]'); // جلب جميع أزرار التبديل بين مزودي الاستطلاعات
		var walls = root.querySelectorAll('[data-survey-wall]'); // جلب جميع حاويات/جدران الاستطلاعات الخاصة بالمزودين
		for (var i = 0; i < buttons.length; i++) { // حلقة للمرور على كل أزرار المزودين
			var on = buttons[i] === btn; // التحقق مما إذا كان الزر الحالي هو الزر الذي تم النقر عليه
			buttons[i].classList.toggle('is-on', on); // إضافة الصنف is-on للزر المختار وإزالته من البقية
			buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false'); // تحديث سمة الوصولية aria-pressed لتعكس حالة التحديد
		} // نهاية حلقة الأزرار
		for (var j = 0; j < walls.length; j++) { // حلقة للمرور على جميع جدران المزودين
			walls[j].style.display = (walls[j].getAttribute('data-survey-wall') === name) ? '' : 'none'; // إظهار جدار المزود المختار فقط وإخفاء باقي الجدران
		} // نهاية حلقة الجدران
		loadWall(name); // تحميل iframe الخاص بالمزود المختار إذا لم يكن قد حُمّل مسبقاً
	}); // نهاية مستمع النقر على التبويب
})(); // نهاية الدالة ذاتية التنفيذ وتشغيلها مباشرة