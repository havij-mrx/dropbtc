(function() { // بداية دالة تُنفّذ فوراً (IIFE) لعزل الدوال والمتغيرات عن النطاق العام
		if (window.DropUpdateStatsWp) return; // الخروج فوراً إذا كانت دالة DropUpdateStatsWp معرّفة مسبقاً لمنع تكرار التهيئة
		function coin(units, dec) { // دالة لتحويل القيمة من وحدات صحيحة إلى رقم عشري مقروء بعدد الخانات dec
			var n = (Number(units) || 0) / Math.pow(10, dec); // قسمة الوحدات على 10 مرفوعة لقوة الخانات العشرية dec
			var s = n.toFixed(8).replace(/0+$/, '').replace(/\.$/, ''); // تقريب الرقم لـ 8 منازل عشرية مع حذف الأصفار والنقطة الزائدة في النهاية
			return s === '' ? '0' : s; // إرجاع '0' إذا أصبح النص فارغاً، وإلا إرجاع النص المنسق
		} // نهاية دالة coin
		function fmt(n) { // دالة لتنسيق الأعداد الصحيحة بفواصل الآلاف (مثل 1,000)
			return String(Math.max(0, parseInt(n, 10) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); // ضمان عدم السالبية ثم إدراج فاصلة كل ثلاث خانات
		} // نهاية دالة fmt
		window.DropUpdateStatsWp = function(s) { // تعريف دالة عامة لتحديث جميع بطاقات نقاط الرهان (.drop-stats-wp) في الصفحة بالبيانات s
			if (!s) return; // الخروج إذا لم تُمرر بيانات صالحة
			var nodes = document.querySelectorAll('.drop-stats-wp'); // جلب جميع عناصر عرض نقاط الرهان في المستند
			var i, el, dec, unit, into, pct, count, next, bar, intoEl, unitEl; // التصريح عن المتغيرات المستخدمة داخل الحلقة
			for (i = 0; i < nodes.length; i++) { // حلقة للمرور على كل بطاقة .drop-stats-wp
				el = nodes[i]; // العنصر الحالي في الحلقة
				dec = parseInt(el.getAttribute('data-decimals'), 10) || 0; // قراءة عدد الخانات العشرية للعملة من سمة data-decimals
				unit = Math.max(1, parseInt(s.wp_unit_units, 10) || parseInt(el.getAttribute('data-unit-units'), 10) || 1); // تحديد حجم الوحدة المطلوبة لنقطة رهان واحدة (بحد أدنى 1)
				into = Math.max(0, parseInt(s.wp_into_units, 10) || 0); // قراءة التقدم الحالي بالوحدات نحو النقطة التالية (بحد أدنى 0)
				pct = Math.max(0, Math.min(100, Math.floor(into / unit * 100))); // حساب النسبة المئوية للتقدم وحصرها بين 0 و 100
				el.setAttribute('data-into', String(into)); // حفظ التقدم الحالي في سمة data-into على العنصر
				el.setAttribute('data-unit-units', String(unit)); // حفظ حجم الوحدة في سمة data-unit-units على العنصر
				count = el.querySelector('.drop-stats-wp-count'); // البحث عن عنصر عرض إجمالي نقاط الرهان الحالية
				if (count) count.textContent = fmt(s.wp); // تحديث عدد النقاط الحالية منسقاً بفواصل الآلاف
				next = el.querySelector('.drop-stats-wp-next-num'); // البحث عن عنصر عرض رقم النقطة التالية
				if (next) next.textContent = fmt((parseInt(s.wp, 10) || 0) + 1); // تحديث رقم النقاط التالية (النقاط الحالية + 1)
				bar = el.querySelector('progress'); // البحث عن شريط التقدم <progress> داخل البطاقة
				if (bar) bar.value = pct; // تحديث قيمة شريط التقدم بالنسبة المئوية pct
				intoEl = el.querySelector('.drop-stats-wp-into'); // البحث عن عنصر عرض المبلغ المراهن به حالياً نحو النقطة التالية
				if (intoEl) intoEl.textContent = coin(into, dec); // تحديث المبلغ المراهن به منسقاً بعملة الموقع
				unitEl = el.querySelector('.drop-stats-wp-unit'); // البحث عن عنصر عرض المبلغ المطلوب لإكمال نقطة واحدة
				if (unitEl) unitEl.textContent = coin(unit, dec); // تحديث المبلغ المطلوب منسقاً بعملة الموقع
			} // نهاية حلقة المرور على البطاقات
		}; // نهاية الدالة العامة DropUpdateStatsWp
		window.DropBumpStatsWp = function(units) { // تعريف دالة عامة لزيادة تقدم نقاط الرهان محلياً وفورياً بمقدار units بعد كل رهان
			units = parseInt(units, 10) || 0; // تحويل الوحدات المضافة إلى عدد صحيح
			if (units <= 0) return; // الخروج إذا كانت القيمة صفراً أو سالبة
			var el = document.querySelector('.drop-stats-wp'); // جلب أول بطاقة .drop-stats-wp لقراءة حالتها الحالية
			if (!el) return; // الخروج إذا لم توجد بطاقة في الصفحة
			var unit = Math.max(1, parseInt(el.getAttribute('data-unit-units'), 10) || 1); // قراءة مقدار الوحدات اللازم لنقطة واحدة
			var into = parseInt(el.getAttribute('data-into'), 10) || 0; // قراءة التقدم المتراكم الحالي نحو النقطة التالية
			var count = el.querySelector('.drop-stats-wp-count'); // جلب عنصر عدد النقاط الحالي
			var wp = count ? (parseInt(String(count.textContent).replace(/,/g, ''), 10) || 0) : 0; // قراءة عدد النقاط الحالي بعد إزالة الفواصل
			into += units; // إضافة وحدات الرهان الجديدة إلى التقدم المتراكم
			while (into >= unit) { into -= unit; wp += 1; } // تحويل كل مكتمل من unit إلى نقطة رهان إضافية (+1) مع ترحيل الباقي
			window.DropUpdateStatsWp({ wp: wp, wp_into_units: into, wp_unit_units: unit }); // تحديث جميع البطاقات بالحالة الجديدة المحسوبة
		}; // نهاية الدالة العامة DropBumpStatsWp
		function pull(obj) { // دالة مساعدة لاستخراج كائن حالة نقاط الرهان wp_faucet من استجابة الخادم
			if (!obj || typeof obj !== 'object') return null; // إرجاع null إذا لم يكن المدخل كائناً صالحاً
			if (obj.wp_faucet) return obj.wp_faucet; // إرجاع wp_faucet إذا كان في المستوى الأول من الكائن
			if (obj.bet_data && obj.bet_data.wp_faucet) return obj.bet_data.wp_faucet; // إرجاعه إذا كان متداخلاً داخل bet_data
			return null; // إرجاع null إذا لم يُعثر عليه
		} // نهاية دالة pull
		if (window.jQuery) { // التحقق من وجود مكتبة jQuery في الصفحة
			window.jQuery(document).ajaxSuccess(function(e, xhr) { // الاستماع لنجاح أي طلب AJAX في المستند لتحديث النقاط تلقائياً
				var txt = xhr && xhr.responseText; // قراءة نص الاستجابة الخام من الخادم
				if (!txt || txt.indexOf('"wp_faucet"') === -1) return; // تخطي سريع إذا لم يحتوِ النص على المفتاح "wp_faucet"
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(txt) : null; // محاولة تحليل JSON عبر الدالة المخصصة dropParseJson
				if (!obj) { try { obj = JSON.parse(txt); } catch (err) { return; } } // أو تحليله عبر JSON.parse والخروج عند الفشل
				var state = pull(obj); // استخراج حالة wp_faucet من الكائن المحلل
				if (state) window.DropUpdateStatsWp(state); // تحديث واجهة نقاط الرهان فوراً إذا توفرت الحالة
			}); // نهاية مستمع ajaxSuccess
		} // نهاية شرط توفر jQuery
	})(); // نهاية الدالة ذاتية التنفيذ وتشغيلها مباشرة