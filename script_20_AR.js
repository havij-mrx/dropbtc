(function(window) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل المتغيرات وتمرير كائن window إليها
	if (window.DropCaptcha) return; // الخروج فوراً إذا كان مدير الكابتشا DropCaptcha معرّفاً مسبقاً لمنع إعادة التهيئة
	var TS_KEY = "0x4AAAAAACJZ7VkD52ObMB0g"; // مفتاح الموقع العام (Sitekey) الخاص بخدمة Cloudflare Turnstile
	var HC_KEY = "cfdab5dc-c684-4d4e-9866-1400dc1c8792"; // مفتاح الموقع العام (Sitekey) الخاص بخدمة hCaptcha
	var ICON_ENDPOINT = "https:\/\/dropbtc.io\/iconcaptcha.php"; // رابط نقطة النهاية (Endpoint) لخدمة IconCaptcha
	var widgets = {}; // slot -> { provider: widgetId|jQuery } // كائن لتخزين معرّفات أو عناصر ودجات الكابتشا لكل خانة ومزود

	function waitFor(fn, cb, tries) { // دالة مساعدة تنتظر تحقق شرط معين fn (مثل تحميل مكتبة خارجية) قبل استدعاء cb
		tries = tries || 0; // عدد المحاولات الحالية (يبدأ من 0)
		if (fn()) { cb(true); return; } // إذا تحقق الشرط fn() يُستدعى cb بقيمة true وتنتهي الدالة
		if (tries > 60) { cb(false); return; } // إذا تجاوزت المحاولات 60 مرة (6 ثوانٍ) يُستدعى cb بقيمة false وتنتهي الدالة
		setTimeout(function() { waitFor(fn, cb, tries + 1); }, 100); // إعادة المحاولة بعد 100 مللي ثانية مع زيادة العداد
	} // نهاية دالة waitFor

	function slotEl(slot) { // دالة تُرجع عنصر DOM الحاوي لخانة الكابتشا المطلوبة بالاسم slot
		return document.querySelector('.drop-captcha-slot[data-slot="' + slot + '"]'); // البحث عن العنصر الذي يحمل الصنف .drop-captcha-slot والسمة data-slot المطابقة
	} // نهاية دالة slotEl

	function getProvider(slot) { // دالة تقرأ اسم مزود الكابتشا المختار حالياً داخل خانة معينة
		var root = slotEl(slot); // جلب عنصر الخانة الجذري
		if (!root) return 'turnstile'; // إرجاع 'turnstile' كافتراضي إذا لم توجد الخانة
		var sel = root.querySelector('.drop-captcha-provider'); // البحث عن قائمة أو حقل اختيار المزود داخل الخانة
		if (!sel) return 'turnstile'; // إرجاع 'turnstile' كافتراضي إذا لم يوجد عنصر الاختيار
		return (sel.value || 'turnstile').toLowerCase(); // إرجاع قيمة المزود المختار بأحرف صغيرة أو 'turnstile' افتراضياً
	} // نهاية دالة getProvider

	function showProvider(slot, provider) { // دالة تُظهر حاوية المزود المختار وتخفي حاويات المزودين الآخرين داخل الخانة
		var root = slotEl(slot); // جلب عنصر الخانة الجذري
		if (!root) return; // الخروج إذا لم توجد الخانة
		var wraps = root.querySelectorAll('.drop-captcha-wrap'); // جلب جميع أغلفة مزودي الكابتشا داخل الخانة
		for (var i = 0; i < wraps.length; i++) { // المرور على كل غلاف مزود
			var on = wraps[i].getAttribute('data-provider') === provider; // التحقق هل هذا الغلاف يخص المزود المختار حالياً
			wraps[i].style.display = on ? 'flex' : 'none'; // إظهار الغلاف المطلوب بوضع flex وإخفاء البقية
			if (on) wraps[i].classList.add('is-active'); // إضافة الصنف is-active للغلاف النشط
			else wraps[i].classList.remove('is-active'); // إزالة الصنف is-active من الأغلفة غير النشطة
		} // نهاية حلقة الأغلفة
	} // نهاية دالة showProvider

	function getIconFields(slot) { // دالة لاستخراج قيم الحقول المخفية التي ينشئها IconCaptcha بعد حل التحدي
		var root = slotEl(slot); // جلب عنصر الخانة الجذري
		if (!root) return null; // إرجاع null إذا لم توجد الخانة
		var wrap = root.querySelector('.drop-captcha-wrap[data-provider="iconcaptcha"]') || root; // جلب غلاف IconCaptcha أو الخانة الجذرية كبديل
		var tokenEl = wrap.querySelector('input[name="_iconcaptcha-token"]'); // جلب حقل رمز _iconcaptcha-token
		var rqEl = wrap.querySelector('input[name="ic-rq"]'); // جلب حقل نتيجة التحقق ic-rq
		var widEl = wrap.querySelector('input[name="ic-wid"]'); // جلب حقل معرّف الودجت ic-wid
		var cidEl = wrap.querySelector('input[name="ic-cid"]'); // جلب حقل معرّف التحدي ic-cid
		var hpEl = wrap.querySelector('input[name="ic-hp"]'); // جلب حقل مصيدة البوتات (Honeypot) ic-hp
		return { // إرجاع كائن يحتوي على قيم الحقول الخمسة المستخرجة
			token: tokenEl ? (tokenEl.value || '') : '', // قيمة _iconcaptcha-token أو نص فارغ
			rq: rqEl ? (rqEl.value || '') : '', // قيمة ic-rq أو نص فارغ
			wid: widEl ? (widEl.value || '') : '', // قيمة ic-wid أو نص فارغ
			cid: cidEl ? (cidEl.value || '') : '', // قيمة ic-cid أو نص فارغ
			hp: hpEl ? (hpEl.value || '') : '' // قيمة ic-hp أو نص فارغ
		}; // نهاية الكائن المُرجع
	} // نهاية دالة getIconFields

	function ensureWidget(slot, provider, cb) { // دالة تضمن إنشاء ورسم ودجت الكابتشا للمزود المحدد داخل الخانة مرة واحدة
		if (!widgets[slot]) widgets[slot] = {}; // إنشاء كائن لتخزين ودجات هذه الخانة إن لم يكن موجوداً
		if (widgets[slot][provider] != null) { // إذا كان ودجت هذا المزود قد رُسم بالفعل في هذه الخانة
			cb(true); // استدعاء دالة رد النداء بالنجاح مباشرة
			return; // الخروج دون إعادة الرسم
		} // نهاية شرط الوجود المسبق
		var widgetElId = 'drop_captcha_' + slot + '_' + provider; // تكوين معرّف DOM المتوقع لعنصر الودجت
		var el = document.getElementById(widgetElId); // البحث عن العنصر في المستند
		if (!el) { cb(false); return; } // إذا لم يوجد العنصر تُستدعى cb(false) وتخرج الدالة

		if (provider === 'turnstile') { // في حالة مزود Cloudflare Turnstile
			waitFor(function() { return typeof turnstile !== 'undefined' && !!TS_KEY; }, function(ok) { // انتظار تحميل مكتبة turnstile وتوفر المفتاح
				if (!ok) { cb(false); return; } // الخروج بالفشل إذا انتهت مهلة الانتظار
				try { // محاولة رسم ودجت Turnstile بالحجم المرن
					/* flexible = fill slot width (matches dropdown); falls back to normal if unsupported */ // تعليق أصلي: الحجم المرن يملأ عرض الخانة؛ ويعود للحجم العادي إذا لم يُدعم
					widgets[slot][provider] = turnstile.render('#' + widgetElId, { // رسم ودجت Turnstile وحفظ معرّفه
						sitekey: TS_KEY, // تمرير مفتاح الموقع
						size: 'flexible' // طلب المقاس المرن المتجاوب
					}); // نهاية استدعاء render
					cb(true); // إبلاغ المتصل بنجاح الرسم
				} catch (e) { // في حال فشل الرسم بالمقاس المرن
					try { // محاولة ثانية بالرسم بالإعدادات القياسية
						widgets[slot][provider] = turnstile.render('#' + widgetElId, { sitekey: TS_KEY }); // رسم الودجت بالمفتاح فقط
						cb(true); // إبلاغ المتصل بالنجاح
					} catch (e2) { cb(false); } // إبلاغ المتصل بالفشل إذا تعذرت المحاولة الثانية أيضاً
				} // نهاية كتلة try/catch
			}); // نهاية انتظار turnstile
			return; // الخروج من الدالة بعد جدولة Turnstile
		} // نهاية حالة turnstile
		if (provider === 'hcaptcha') { // في حالة مزود hCaptcha
			waitFor(function() { return typeof hcaptcha !== 'undefined' && !!HC_KEY; }, function(ok) { // انتظار تحميل مكتبة hcaptcha وتوفر المفتاح
				if (!ok) { cb(false); return; } // الخروج بالفشل إذا لم تتحمل المكتبة
				try { // محاولة رسم ودجت hCaptcha
					widgets[slot][provider] = hcaptcha.render(widgetElId, { sitekey: HC_KEY }); // رسم الودجت وحفظ معرّفه
					cb(true); // إبلاغ المتصل بالنجاح
				} catch (e) { cb(false); } // إبلاغ المتصل بالفشل عند حدوث خطأ
			}); // نهاية انتظار hcaptcha
			return; // الخروج بعد جدولة hCaptcha
		} // نهاية حالة hcaptcha
		if (provider === 'iconcaptcha') { // في حالة مزود IconCaptcha
			waitFor(function() { // انتظار توفر jQuery وإضافة iconCaptcha الخاصة بها
				return typeof jQuery !== 'undefined' && jQuery.fn && typeof jQuery.fn.iconCaptcha === 'function'; // التحقق من تحميل إضافة iconCaptcha على jQuery
			}, function(ok) { // دالة تُنفّذ بعد تحقق الانتظار
				if (!ok) { cb(false); return; } // الخروج بالفشل إذا لم تتوفر الإضافة
				try { // محاولة تهيئة إضافة iconCaptcha
					var $w = jQuery('#' + widgetElId); // جلب عنصر الودجت عبر jQuery
					if (!$w.length) { cb(false); return; } // الخروج بالفشل إذا لم يوجد العنصر
					widgets[slot][provider] = $w.iconCaptcha({ // تهيئة IconCaptcha وحفظ مرجع jQuery في widgets
						general: { // الإعدادات العامة لـ IconCaptcha
							endpoint: ICON_ENDPOINT, // رابط الخادم لمعالجة تحديات IconCaptcha
							fontFamily: 'inherit' // وراثة نوع الخط من تصميم الموقع
						}, // نهاية الإعدادات العامة
						security: { // إعدادات الحماية والتوقيت
							interactionDelay: 1000, // تأخير التفاعل 1000 مللي ثانية
							hoverProtection: true, // تفعيل الحماية ضد النقر الآلي السريع
							displayInitialMessage: true, // عرض رسالة التهيئة الأولية
							initializationDelay: 500, // تأخير بدء التهيئة 500 مللي ثانية
							incorrectSelectionResetDelay: 1000, // مهلة إعادة التعيين بعد اختيار خاطئ (ثانية واحدة)
							loadingAnimationDuration: 1000 // مدة حركة التحميل
						}, // نهاية إعدادات الحماية
						locale: { // النصوص والرسائل المعروضة داخل ودجت IconCaptcha
							initialization: { // نصوص مرحلة التهيئة
								verify: 'Verify that you are human.', // نص زر/رسالة التحقق من أنك إنسان
								loading: 'Loading challenge...' // نص جاري تحميل التحدي
							}, // نهاية initialization
							header: 'Select the image displayed the <u>least</u> amount of times', // تعليمات التحدي: اختر الصورة المعروضة أقل عدد من المرات
							correct: 'Verification complete.', // رسالة نجاح التحقق
							incorrect: { // رسائل الاختيار الخاطئ
								title: 'Uh oh.', // عنوان الخطأ
								subtitle: "You've selected the wrong image." // وصف الخطأ: اخترت الصورة الخاطئة
							}, // نهاية incorrect
							timeout: { // رسائل انتهاء المحاولات
								title: 'Please wait.', // عنوان الانتظار
								subtitle: 'You made too many incorrect selections.' // وصف الخطأ: قمت بمحاولات خاطئة كثيرة جداً
							} // نهاية timeout
						} // نهاية كائن النصوص locale
					}); // نهاية تهيئة iconCaptcha
					cb(true); // إبلاغ المتصل بنجاح التهيئة
				} catch (e) { cb(false); } // إبلاغ المتصل بالفشل عند حدوث أي استثناء
			}); // نهاية انتظار iconCaptcha
			return; // الخروج بعد جدولة IconCaptcha
		} // نهاية حالة iconcaptcha
		cb(false); // إبلاغ المتصل بالفشل إذا كان اسم المزود غير معروف
	} // نهاية دالة ensureWidget

	function initSlot(slot) { // دالة لتهيئة خانة كابتشا محددة وعرض مزودها الافتراضي وربط تغيير القائمة
		var root = slotEl(slot); // جلب عنصر الخانة
		if (!root || root.getAttribute('data-drop-captcha-ready') === '1') return; // الخروج إذا لم توجد الخانة أو تمت تهيئتها مسبقاً
		root.setAttribute('data-drop-captcha-ready', '1'); // وضع علامة جاهزية الخانة لمنع التكرار
		var provider = getProvider(slot); // معرفة المزود المختار حالياً في الخانة
		showProvider(slot, provider); // إظهار غلاف المزود المختار وإخفاء البقية
		ensureWidget(slot, provider, function() {}); // رسم ودجت المزود المختار

		var sel = root.querySelector('select.drop-captcha-provider'); // جلب قائمة <select> لاختيار مزود الكابتشا
		if (sel && sel.getAttribute('data-drop-captcha-bound') !== '1') { // إذا وُجدت القائمة ولم يُربط حدث التغيير عليها بعد
			sel.setAttribute('data-drop-captcha-bound', '1'); // وضع علامة ربط القائمة
			sel.addEventListener('change', function() { // الاستماع لتغيير المستخدم لمزود الكابتشا من القائمة
				var p = getProvider(slot); // قراءة المزود الجديد المختار
				showProvider(slot, p); // إظهار حاوية المزود الجديد
				ensureWidget(slot, p, function() {}); // رسم ودجت المزود الجديد إن لم يكن مرسوماً
			}); // نهاية مستمع change
		} // نهاية شرط القائمة المنسدلة
	} // نهاية دالة initSlot

	/** Destroy + re-render (needed when slot was display:none during first init). */ // تعليق توثيقي: تدمير وإعادة رسم الكابتشا (مطلوب عندما تكون الخانة مخفية بـ display:none أثناء التهيئة الأولى)
	function remount(slot) { // دالة لإعادة تركيب ورسم ودجت الكابتشا من الصفر لخانة معينة
		var root = slotEl(slot); // جلب عنصر الخانة
		if (!root) return; // الخروج إذا لم توجد الخانة
		var provider = getProvider(slot); // قراءة المزود الحالي
		if (widgets[slot] && widgets[slot][provider] != null) { // إذا كان هناك ودجت مسجل مسبقاً لهذا المزود
			try { // محاولة إزالة الودجت القديم بأمان
				if (provider === 'turnstile' && typeof turnstile !== 'undefined' && typeof turnstile.remove === 'function') { // إذا كان المزود Turnstile وتوفرت دالة remove
					turnstile.remove(widgets[slot][provider]); // إزالة ودجت Turnstile القديم
				} // نهاية شرط Turnstile
			} catch (e) {} // تجاهل أي خطأ أثناء الإزالة
			widgets[slot][provider] = null; // مسح مرجع الودجت من الذاكرة
		} // نهاية شرط الودجت المسجل
		var el = document.getElementById('drop_captcha_' + slot + '_' + provider); // جلب عنصر حاوية الودجت
		if (el) el.innerHTML = ''; // تفريغ محتواه الداخلي
		root.removeAttribute('data-drop-captcha-ready'); // إزالة علامة الجاهزية للسماح بإعادة التهيئة
		initSlot(slot); // استدعاء initSlot لإعادة رسم الودجت من جديد
	} // نهاية دالة remount

	function reset(slot) { // دالة لإعادة تعيين تحدي الكابتشا للمزود الحالي داخل الخانة
		var provider = getProvider(slot); // معرفة المزود الحالي
		if (!widgets[slot] || widgets[slot][provider] == null) return; // الخروج إذا لم يكن هناك ودجت مرسوم بعد
		try { // محاولة إعادة التعيين بأمان حسب نوع المزود
			if (provider === 'turnstile' && typeof turnstile !== 'undefined') { // إذا كان Turnstile
				turnstile.reset(widgets[slot][provider]); // إعادة تعيين تحدي Turnstile
			} else if (provider === 'hcaptcha' && typeof hcaptcha !== 'undefined') { // إذا كان hCaptcha
				hcaptcha.reset(widgets[slot][provider]); // إعادة تعيين تحدي hCaptcha
			} else if (provider === 'iconcaptcha' && widgets[slot][provider] && widgets[slot][provider].iconCaptcha) { // إذا كان IconCaptcha
				widgets[slot][provider].iconCaptcha('reset'); // استدعاء أمر reset في إضافة IconCaptcha
			} // نهاية شروط المزودين
		} catch (e) {} // تجاهل أي استثناء غير متوقع
	} // نهاية دالة reset

	function getToken(slot) { // دالة لاسترجاع رمز الاستجابة (Token) الذي حصل عليه المستخدم بعد حل الكابتشا
		var provider = getProvider(slot); // معرفة المزود النشط للخانة
		if (provider === 'iconcaptcha') { // إذا كان المزود IconCaptcha
			var fields = getIconFields(slot); // جلب حقول IconCaptcha المخفية
			return fields && fields.rq ? fields.rq : ''; // إرجاع قيمة ic-rq إن وُجدت أو نصاً فارغاً
		} // نهاية شرط iconcaptcha
		if (!widgets[slot] || widgets[slot][provider] == null) return ''; // إرجاع نص فارغ إذا لم يكن الودجت مهيأ
		try { // محاولة قراءة الاستجابة من المكتبة
			if (provider === 'turnstile' && typeof turnstile !== 'undefined') { // إذا كان Turnstile
				return turnstile.getResponse(widgets[slot][provider]) || ''; // إرجاع استجابة Turnstile
			} // نهاية شرط turnstile
			if (provider === 'hcaptcha' && typeof hcaptcha !== 'undefined') { // إذا كان hCaptcha
				return hcaptcha.getResponse(widgets[slot][provider]) || ''; // إرجاع استجابة hCaptcha
			} // نهاية شرط hcaptcha
		} catch (e) {} // تجاهل أي خطأ
		return ''; // إرجاع نص فارغ عند عدم وجود استجابة
	} // نهاية دالة getToken

	function buildQuery(slot) { // دالة لبناء سلسلة الاستعلام (Query String) والتحقق من اكتمال حل الكابتشا
		var provider = getProvider(slot); // معرفة المزود المختار للخانة
		if (provider === 'iconcaptcha') { // إذا كان المزود هو IconCaptcha
			var fields = getIconFields(slot); // قراءة حقول IconCaptcha الخمسة
			if (!fields || !fields.rq) { // إذا لم يكتمل التحدي (حقل ic-rq فارغ)
				return { ok: false, qs: '', provider: provider }; // إرجاع فشل التحقق
			} // نهاية شرط التحقق
			var qs = '&captcha_provider=iconcaptcha' // بناء سلسلة الاستعلام لمعاملات IconCaptcha
				+ '&_iconcaptcha-token=' + encodeURIComponent(fields.token) // إرفاق _iconcaptcha-token
				+ '&ic-rq=' + encodeURIComponent(fields.rq) // إرفاق ic-rq
				+ '&ic-wid=' + encodeURIComponent(fields.wid) // إرفاق ic-wid
				+ '&ic-cid=' + encodeURIComponent(fields.cid) // إرفاق ic-cid
				+ '&ic-hp=' + encodeURIComponent(fields.hp); // إرفاق ic-hp
			return { ok: true, qs: qs, provider: provider, token: fields.rq }; // إرجاع نجاح التحقق مع سلسلة الاستعلام والرمز
		} // نهاية حالة iconcaptcha
		var token = getToken(slot); // جلب رمز الاستجابة للمزودين الآخرين (Turnstile / hCaptcha)
		if (!token) return { ok: false, qs: '', provider: provider }; // إرجاع فشل التحقق إذا لم يحل المستخدم الكابتشا بعد
		var qs2 = '&captcha_provider=' + encodeURIComponent(provider); // بدء بناء سلسلة الاستعلام باسم المزود
		if (provider === 'hcaptcha') { // إذا كان hCaptcha
			qs2 += '&h-captcha-response=' + encodeURIComponent(token); // إرفاق المعامل القياسي h-captcha-response
		} else if (provider === 'turnstile') { // إذا كان Turnstile
			qs2 += '&cf-turnstile-response=' + encodeURIComponent(token); // إرفاق المعامل القياسي cf-turnstile-response
		} // نهاية شرط نوع المزود
		return { ok: true, qs: qs2, provider: provider, token: token }; // إرجاع نجاح التحقق مع سلسلة الاستعلام الجاهزة
	} // نهاية دالة buildQuery

	function isEffectivelyVisible(el) { // دالة تتحقق مما إذا كان العنصر ظاهراً فعلياً على الشاشة (له أبعاد أو مستطيلات عرض)
		if (!el) return false; // إرجاع false إذا لم يوجد العنصر
		return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); // إرجاع true إذا كان له عرض أو ارتفاع أو ClientRects
	} // نهاية دالة isEffectivelyVisible

	function initAll() { // دالة لتهيئة جميع خانات الكابتشا الظاهرة في الصفحة دفعة واحدة
		var nodes = document.querySelectorAll('.drop-captcha-slot[data-slot]'); // جلب جميع عناصر خانات الكابتشا في المستند
		for (var i = 0; i < nodes.length; i++) { // المرور على كل خانة
			/* Skip hidden slots (e.g. login tab) — caller remounts when shown. */ // تعليق أصلي: تخطي الخانات المخفية (مثل تبويب تسجيل الدخول) — سيقوم المستدعي بإعادة تركيبها عند إظهارها
			if (!isEffectivelyVisible(nodes[i])) continue; // تخطي الخانة إذا كانت مخفية حالياً
			initSlot(nodes[i].getAttribute('data-slot')); // تهيئة الخانة الظاهرة
		} // نهاية حلقة الخانات
	} // نهاية دالة initAll

	window.DropCaptcha = { // تصدير واجهة برمجية عامة على window باسم DropCaptcha لتستخدمها باقي السكربتات
		initSlot: initSlot, // إتاحة دالة تهيئة خانة محددة
		initAll: initAll, // إتاحة دالة تهيئة كل الخانات الظاهرة
		remount: remount, // إتاحة دالة إعادة التركيب من الصفر
		reset: reset, // إتاحة دالة إعادة التعيين
		getToken: getToken, // إتاحة دالة جلب الرمز
		getProvider: getProvider, // إتاحة دالة معرفة المزود الحالي
		buildQuery: buildQuery // إتاحة دالة بناء استعلام الكابتشا والتحقق منه
	}; // نهاية كائن DropCaptcha

	if (document.readyState === 'loading') { // إذا كان المستند ما زال قيد التحميل
		document.addEventListener('DOMContentLoaded', initAll); // تأجيل استدعاء initAll حتى اكتمال تحليل DOM
	} else { // إذا كان DOM قد اكتمل بالفعل
		setTimeout(initAll, 0); // استدعاء initAll فوراً في الدورة التالية للحدث
	} // نهاية شرط حالة المستند
})(window); // نهاية الدالة ذاتية التنفيذ وتمرير كائن window إليها