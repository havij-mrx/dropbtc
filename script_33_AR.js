(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	if (window.DropBoostCountdownInit) return; // الخروج فوراً إذا كان نظام العد التنازلي للمعززات قد تهيأ مسبقاً لمنع التكرار
	window.DropBoostCountdownInit = true; // وضع علامة عامة تدل على تهيئة عداد المعززات

	var BOOST_LABELS = { // قاموس يربط مفاتيح المعززات البرمجية بالتسميات المعروضة للمستخدم
		faucet_multiplier: 'FAUCET MULTI', // تسمية معزز مضاعفة أرباح الصنبور
		wagered_boost: 'WAGER BOOST', // تسمية معزز الرهان
		survey_boost: 'SURVEY BOOST', // تسمية معزز أرباح الاستطلاعات
		bonus_roll_multiplier: 'BONUS ROLL BOOST' // تسمية معزز مضاعفة لفات المكافأة
	}; // نهاية قاموس BOOST_LABELS

	function pad2(n) { return (n < 10 ? '0' : '') + n; } // دالة مساعدة تُرجع الرقم مكوناً من خانتين بإضافة صفر على اليسار للأرقام الأقل من 10

	function tickBoost($el) { // دالة لتحديث العد التنازلي لعنصر معزز واحد ($el)
		var expires = parseInt($el.attr('data-expires'), 10) || 0; // قراءة الطابع الزمني لانتهاء المعزز (بالثواني) من سمة data-expires
		if (expires <= 0) { // إذا لم يكن للمعزز وقت انتهاء محدد (قيمة <= 0)
			$el.find('.drop-boost-cd-h').text('--'); // وضع شرطتين في خانة الساعات
			$el.find('.drop-boost-cd-m').text('--'); // وضع شرطتين في خانة الدقائق
			$el.find('.drop-boost-cd-s').text('--'); // وضع شرطتين في خانة الثواني
			return; // الخروج من الدالة
		} // نهاية شرط عدم وجود وقت انتهاء
		var left = expires - Math.floor(Date.now() / 1000); // حساب الثواني المتبقية بطرح الوقت الحالي بالثواني من وقت الانتهاء
		if (left <= 0) { // إذا انتهت مدة صلاحية المعزز
			$el.remove(); // حذف شارة المعزز من الصفحة فوراً
			return; // الخروج من الدالة
		} // نهاية شرط انتهاء الصلاحية
		var h = Math.floor(left / 3600); // حساب عدد الساعات المتبقية
		var m = Math.floor((left % 3600) / 60); // حساب عدد الدقائق المتبقية بعد الساعات
		var s = left % 60; // حساب عدد الثواني المتبقية
		$el.find('.drop-boost-cd-h').text(pad2(h)); // تحديث عرض الساعات بصيغة خانتين
		$el.find('.drop-boost-cd-m').text(pad2(m)); // تحديث عرض الدقائق بصيغة خانتين
		$el.find('.drop-boost-cd-s').text(pad2(s)); // تحديث عرض الثواني بصيغة خانتين
	} // نهاية دالة tickBoost

	function buildChip(key, info) { // دالة لبناء عنصر شارة معزز (Chip) جديدة ككائن jQuery
		var pct = parseInt(info.pct, 10) || 0; // قراءة النسبة المئوية للزيادة من بيانات المعزز
		var expires = parseInt(info.expires_at, 10) || 0; // قراءة وقت انتهاء المعزز بالثواني
		var label = BOOST_LABELS[key] || key; // جلب التسمية المقروءة للمعزز أو استخدام المفتاح نفسه كاحتياط
		return $( // إنشاء وإرجاع عنصر jQuery مبني من HTML الشارة
			'<div class="drop-active-boost" data-boost-key="' + key + '" data-expires="' + expires + '">' + // حاوية شارة المعزز مع مفتاحه ووقت انتهائه
				'<span class="drop-active-boost__label">' + label + ' <strong>+' + pct + '%</strong></span>' + // تسمية المعزز والنسبة المئوية للزيادة
				'<span class="drop-active-boost__cd">' + // حاوية العد التنازلي للمعزز
					'<span class="drop-boost-cd-h">00</span>:<span class="drop-boost-cd-m">00</span>:<span class="drop-boost-cd-s">00</span>' + // خانات الساعات والدقائق والثواني الابتدائية
				'</span>' + // إغلاق حاوية العد التنازلي
			'</div>' // إغلاق حاوية الشارة
		); // نهاية بناء وإرجاع العنصر
	} // نهاية دالة buildChip

	function isActive(info) { // دالة تتحقق مما إذا كان المعزز نشطاً وله نسبة موجبة ولم تنتهِ صلاحيته بعد
		if (!info || !info.pct) return false; // إرجاع false إذا غابت بيانات المعزز أو نسبته
		var expires = parseInt(info.expires_at, 10) || 0; // قراءة وقت الانتهاء بالثواني
		if (expires > 0 && expires <= Math.floor(Date.now() / 1000)) return false; // إرجاع false إذا كان وقت الانتهاء قد مضى
		return parseInt(info.pct, 10) > 0; // إرجاع true فقط إذا كانت النسبة المئوية أكبر من صفر
	} // نهاية دالة isActive

	window.DropRenderBoostSlots = function(boosts) { // تعريف دالة عامة لرسم وتحديث جميع خانات عرض المعززات (.drop-boost-slot)
		boosts = boosts || {}; // استخدام كائن فارغ إذا لم تُمرر معززات
		$('.drop-boost-slot').each(function() { // المرور على كل خانة معززات في الصفحة
			var $slot = $(this); // تغليف الخانة الحالية بكائن jQuery
			var types = String($slot.attr('data-boost-types') || '').split(','); // قراءة أنواع المعززات المسموح بعرضها في هذه الخانة وتقسيمها بفاصلة
			var htmlChips = []; // مصفوفة لتجميع شارات المعززات النشطة لهذه الخانة
			for (var i = 0; i < types.length; i++) { // المرور على كل نوع معزز مدعوم في الخانة
				var key = $.trim(types[i]); // إزالة المسافات الزائدة حول اسم النوع
				if (!key || !isActive(boosts[key])) continue; // تخطيه إذا كان فارغاً أو غير نشط حالياً
				htmlChips.push(buildChip(key, boosts[key])); // بناء الشارة وإضافتها للمصفوفة
			} // نهاية حلقة الأنواع
			$slot.empty(); // تفريغ المحتوى القديم للخانة
			if (!htmlChips.length) { // إذا لم توجد أي معززات نشطة لهذه الخانة
				$slot.hide(); // إخفاء الخانة بالكامل
				return; // الخروج من دورة هذه الخانة
			} // نهاية شرط خلو الخانة
			for (var j = 0; j < htmlChips.length; j++) { // المرور على الشارات المبنية
				$slot.append(htmlChips[j]); // إلحاق الشارة داخل الخانة
				tickBoost(htmlChips[j]); // تحديث وقت العد التنازلي للشارة فوراً قبل عرضها
			} // نهاية حلقة إلحاق الشارات
			$slot.css('display', 'flex').show(); // ضبط العرض كـ flex وإظهار الخانة
		}); // نهاية المرور على الخانات
	}; // نهاية الدالة العامة DropRenderBoostSlots

	function tickAll() { // دالة لتحديث العد التنازلي لجميع المعززات النشطة وإخفاء الخانات التي أصبحت فارغة
		$('.drop-active-boost[data-expires]').each(function() { // المرور على كل شارة معزز نشطة في الصفحة
			tickBoost($(this)); // تحديث عدادها التنازلي (وحذفها تلقائياً إذا انتهت)
		}); // نهاية حلقة الشارات
		$('.drop-boost-slot').each(function() { // المرور على كل خانة معززات
			var $slot = $(this); // الخانة الحالية
			if (!$slot.find('.drop-active-boost').length) { // إذا لم تعد تحتوي على أي شارة معزز بداخلها
				$slot.hide(); // إخفاء الخانة الفارغة
			} // نهاية شرط فراغ الخانة
		}); // نهاية حلقة الخانات
	} // نهاية دالة tickAll

	$(function() { // دالة تُنفّذ عند اكتمال تحميل شجرة المستند (DOM Ready)
		tickAll(); // تشغيل التحديث الأول فوراً عند جاهزية الصفحة
		setInterval(tickAll, 1000); // تكرار استدعاء tickAll كل 1000 مللي ثانية (كل ثانية)
	}); // نهاية دالة جاهزية المستند
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها