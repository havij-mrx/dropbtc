// التحقق من توفر مكتبة jQuery في النطاق العام قبل تعريف دوال AJAX وضبط الإعدادات العامة[cite: 8]
if (window.jQuery) {
			// تعليق توضيحي في الكود الأصلي: تفضيل CSRF_HASH في الصفحة لأنه يطابق عرض PHP بينما قد يكون الكوكي قديمًا أو مكررًا بعد تغيير النطاق[cite: 8]
			window.dropCsrfToken = function() {
				// إرجاع CSRF_HASH إذا كان معرّفًا وغير فارغ وإلا إرجاع نص فارغ[cite: 8]
				return (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) ? CSRF_HASH : '';
			// نهاية دالة dropCsrfToken[cite: 8]
			};
			// تعليق توضيحي في الكود الأصلي: إبقاء كوكي Domain=.dropbnb.io متوافقًا مع تجزئة الصفحة لتجنب بقايا نطاق المضيف فقط التي تسبب 403[cite: 8]
			window.dropSyncCsrfCookie = function() {
				// الحصول على رمز CSRF الحالي[cite: 8]
				var token = window.dropCsrfToken();
				// الخروج إذا لم يتوفر رمز أو لم يكن المضيف الحالي منتهيًا بـ .dropbnb.io[cite: 8]
				if (!token || !/\.dropbnb\.io$/i.test(location.hostname)) return;
				// إضافة سمة Secure إذا كان الاتصال عبر HTTPS[cite: 8]
				var secure = (location.protocol === 'https:') ? '; Secure' : '';
				// حذف أي كوكي سابق باسم csrf_cookie_name على المسار الجذري[cite: 8]
				document.cookie = 'csrf_cookie_name=; Max-Age=0; path=/' + secure + '; SameSite=Lax';
				// تعيين الكوكي المحدث على النطاق .dropbnb.io لمدة ساعتين (7200 ثانية)[cite: 8]
				document.cookie = 'csrf_cookie_name=' + encodeURIComponent(token)
					+ '; Max-Age=7200; path=/; domain=.dropbnb.io' + secure + '; SameSite=Lax';
			// نهاية دالة dropSyncCsrfCookie[cite: 8]
			};
			// تعليق توضيحي في الكود الأصلي: نقاط نهاية من نفس الأصل لتجنب عدم تطابق BASE_URL بين www والنطاق الأساسي[cite: 8]
			window.dropProcessUrl = function() {
				// إرجاع الأصل الحالي بدون شرطة مائلة أخيرة متبوعًا بـ /process.php[cite: 8]
				return window.location.origin.replace(/\/$/, '') + '/process.php';
			// نهاية دالة dropProcessUrl[cite: 8]
			};
			// دالة لإرجاع رابط load.php من نفس الأصل الحالي[cite: 8]
			window.dropLoadUrl = function() {
				// إرجاع الأصل الحالي بدون شرطة مائلة أخيرة متبوعًا بـ /load.php[cite: 8]
				return window.location.origin.replace(/\/$/, '') + '/load.php';
			// نهاية دالة dropLoadUrl[cite: 8]
			};
			// تعليق توضيحي في الكود الأصلي: إعادة كتابة أي رابط process.php أو load.php إلى الأصل الحالي مع الحفاظ على ?query[cite: 8]
			window.dropNormalizeEndpointUrl = function(url) {
				// إرجاع القيمة كما هي إذا كانت فارغة أو null أو undefined[cite: 8]
				if (!url) return url;
				// تحويل الرابط إلى نص[cite: 8]
				var s = String(url);
				// متغير لحفظ جزء الاستعلام ?query إن وُجد[cite: 8]
				var q = '';
				// البحث عن موضع علامة الاستفهام '?'[cite: 8]
				var qi = s.indexOf('?');
				// فصل جزء الاستعلام عن المسار الأساسي إذا وُجدت '?'[cite: 8]
				if (qi >= 0) {
					// حفظ الاستعلام متضمنًا '?'[cite: 8]
					q = s.slice(qi);
					// الإبقاء على الجزء السابق لـ '?'[cite: 8]
					s = s.slice(0, qi);
				// نهاية شرط وجود علامة الاستفهام[cite: 8]
				}
				// استبدال المسار برابط process.php الموحد مع إلحاق الاستعلام إذا انتهى بـ process.php[cite: 8]
				if (/process\.php$/i.test(s)) return window.dropProcessUrl() + q;
				// استبدال المسار برابط load.php الموحد مع إلحاق الاستعلام إذا انتهى بـ load.php[cite: 8]
				if (/load\.php$/i.test(s)) return window.dropLoadUrl() + q;
				// إرجاع الرابط الأصلي إذا لم يطابق أيًا من نقاط النهاية المستهدفة[cite: 8]
				return url;
			// نهاية دالة dropNormalizeEndpointUrl[cite: 8]
			};
			// دالة لإلحاق أو تحديث معامل رمز CSRF داخل سلسلة استعلام qs[cite: 8]
			window.dropWithCsrfQuery = function(qs) {
				// مزامنة كوكي CSRF قبل بناء السلسلة إذا كانت الدالة متوفرة[cite: 8]
				if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
				// تحديد اسم حقل CSRF من CSRF_NAME أو استخدام 'csrf_test_name'[cite: 8]
				var name = (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
				// قراءة رمز CSRF الحالي أو نص فارغ[cite: 8]
				var token = window.dropCsrfToken() || '';
				// ضمان كون qs سلسلة نصية[cite: 8]
				qs = String(qs || '');
				// بناء تعبير نمطي للبحث عن معامل CSRF الحالي في السلسلة[cite: 8]
				var re = new RegExp('(^|&)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=[^&]*');
				// استبدال قيمة المعامل إذا كان موجودًا مسبقًا[cite: 8]
				if (re.test(qs)) {
					// إرجاع السلسلة بعد استبدال قيمة الرمز المشفرة[cite: 8]
					return qs.replace(re, '$1' + name + '=' + encodeURIComponent(token));
				// نهاية شرط وجود معامل CSRF مسبقًا[cite: 8]
				}
				// إلحاق معامل CSRF في نهاية السلسلة مع إضافة '&' إذا لم تكن فارغة[cite: 8]
				return qs + (qs.length ? '&' : '') + name + '=' + encodeURIComponent(token);
			// نهاية دالة dropWithCsrfQuery[cite: 8]
			};
			// دالة لإرفاق أو تحديث رمز CSRF في بيانات طلب settings[cite: 8]
			window.dropAttachCsrf = function(settings) {
				// مزامنة كوكي CSRF إذا كانت الدالة متاحة[cite: 8]
				if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
				// جلب رمز CSRF واسم الحقل[cite: 8]
				var token = window.dropCsrfToken();
				var name = (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
				// الخروج إذا لم يتوفر رمز أو لم يُمرَّر كائن settings[cite: 8]
				if (!token || !settings) return;
				// معالجة البيانات إذا كانت سلسلة نصية مشفرة كاستعلام[cite: 8]
				if (typeof settings.data === 'string') {
					// تعبير نمطي للبحث عن حقل CSRF في النص[cite: 8]
					var re = new RegExp('(^|&)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=[^&]*');
					// استبدال القيمة إن وُجد الحقل، وإلا إلحاقه في نهاية السلسلة[cite: 8]
					if (re.test(settings.data)) {
						// استبدال قيمة الحقل في السلسلة النصية[cite: 8]
						settings.data = settings.data.replace(re, '$1' + name + '=' + encodeURIComponent(token));
					} else {
						// إلحاق الحقل الجديد إلى السلسلة النصية[cite: 8]
						settings.data += (settings.data.length ? '&' : '') + name + '=' + encodeURIComponent(token);
					}
				// معالجة البيانات إذا كانت من نوع FormData[cite: 8]
				} else if (typeof FormData !== 'undefined' && settings.data instanceof FormData) {
					// استخدام set لتحديث القيمة إن وُجدت أو append كخطة بديلة[cite: 8]
					if (typeof settings.data.set === 'function') settings.data.set(name, token);
					else settings.data.append(name, token);
				// معالجة البيانات إذا كانت كائنًا عاديًا[cite: 8]
				} else if (settings.data && typeof settings.data === 'object') {
					// تعيين خاصية الرمز في الكائن[cite: 8]
					settings.data[name] = token;
				// إذا كانت data تساوي null أو undefined يتم إنشاء كائن جديد وتعيين الرمز فيه[cite: 8]
				} else if (settings.data == null) {
					// إنشاء كائن بيانات جديد[cite: 8]
					settings.data = {};
					// إسناد رمز CSRF إلى الكائن الجديد[cite: 8]
					settings.data[name] = token;
				// نهاية شروط أنواع settings.data[cite: 8]
				}
			// نهاية دالة dropAttachCsrf[cite: 8]
			};
			// مزامنة كوكي CSRF فور تهيئة هذه الكتلة إذا كانت الدالة معرفة[cite: 8]
			if (typeof window.dropSyncCsrfCookie === 'function') window.dropSyncCsrfCookie();
			// ضبط الإعدادات الافتراضية لجميع طلبات jQuery.ajax[cite: 8]
			jQuery.ajaxSetup({
				// دالة تُنفذ قبل إرسال كل طلب AJAX[cite: 8]
				beforeSend: function(xhr, settings) {
					// تعليق توضيحي في الكود الأصلي: في جميع طلبات POST لـ Drop SPA يُفرض نفس الأصل لـ process/load مع رمز CSRF[cite: 8]
					if (settings && settings.url && typeof window.dropNormalizeEndpointUrl === 'function') {
						// توحيد رابط الطلب قبل الإرسال[cite: 8]
						settings.url = window.dropNormalizeEndpointUrl(settings.url);
					}
					// إرفاق رمز CSRF إذا كان نوع الطلب POST[cite: 8]
					if (settings.type && settings.type.toUpperCase() === 'POST') {
						// استدعاء dropAttachCsrf على إعدادات الطلب[cite: 8]
						window.dropAttachCsrf(settings);
					}
				// نهاية دالة beforeSend[cite: 8]
				},
				// دالة لتصفية وتنظيف البيانات المستلمة قبل معالجتها أو تحليلها[cite: 8]
				dataFilter: function(data, type) {
					// التحقق من أن البيانات نص غير فارغ ومن نوع JSON أو يبدأ بـ BOM/مسافات متبوعة بـ { أو [[cite: 8]
					if (typeof data === 'string' && data.length && (type === 'json' || /^\s*\uFEFF?\s*[\{\[]/.test(data))) {
						// إزالة BOM والمسافات البادئة[cite: 8]
						var cleaned = String(data).replace(/^\uFEFF/, '').replace(/^\s+/, '');
						// تحديد موضع أول قوس معقوف '{' وأول قوس مربع '['[cite: 8]
						var brace = cleaned.indexOf('{');
						var bracket = cleaned.indexOf('[');
						// تحديد بداية بنية JSON الفعلية[cite: 8]
						var start = -1;
						if (brace >= 0 && (bracket < 0 || brace < bracket)) start = brace;
						else if (bracket >= 0) start = bracket;
						// قص أي نصوص أو تحذيرات سابقة لبداية JSON[cite: 8]
						if (start > 0) cleaned = cleaned.slice(start);
						// إرجاع النص المنظف[cite: 8]
						return cleaned;
					}
					// إرجاع البيانات كما هي في الحالات الأخرى[cite: 8]
					return data;
				// نهاية دالة dataFilter[cite: 8]
				}
			// نهاية كائن إعدادات jQuery.ajaxSetup[cite: 8]
			});
		// نهاية كتلة التحقق من وجود window.jQuery[cite: 8]
		}
		// دالة لتحويل قيمة الوحدات إلى مبلغ منسق بالعملة حسب UNIT_FACTOR وDECIMALS[cite: 8]
		function formatTokenAmount(units) {
			// قسمة القيمة العشرية على معامل الوحدة UNIT_FACTOR[cite: 8]
			var n = parseFloat(units) / UNIT_FACTOR;
			// ضبط النتيجة إلى 0 إذا كانت غير رقمية NaN[cite: 8]
			if (isNaN(n)) n = 0;
			// إرجاع الرقم منسقًا بعدد الخانات العشرية DECIMALS[cite: 8]
			return n.toFixed(DECIMALS);
		// نهاية دالة formatTokenAmount[cite: 8]
		}
		// دالة لتحليل بيانات JSON بأمان بعد تنظيف المحارف التمهيدية أو النصوص الزائدة قبلها[cite: 8]
		function dropParseJson(out) {
			// إرجاع null إذا كانت القيمة null أو undefined[cite: 8]
			if (out == null) return null;
			// إرجاع الكائن مباشرة إذا كان قد تم تحليله مسبقًا إلى object[cite: 8]
			if (typeof out === 'object') return out;
			// إزالة BOM والمسافات البادئة من النص[cite: 8]
			var s = String(out).replace(/^\uFEFF/, '').replace(/^\s+/, '');
			// البحث عن بداية كائن '{' أو مصفوفة '['[cite: 8]
			var brace = s.indexOf('{');
			var bracket = s.indexOf('[');
			var start = -1;
			if (brace >= 0 && (bracket < 0 || brace < bracket)) start = brace;
			else if (bracket >= 0) start = bracket;
			// اقتطاع النص من أول '{' أو '[' لتجاوز أي مخرجات سابقة[cite: 8]
			if (start > 0) s = s.slice(start);
			// محاولة تحليل النص كـ JSON وإرجاع null عند حدوث خطأ تحليل[cite: 8]
			try { return JSON.parse(s); } catch (e) { return null; }
		// نهاية دالة dropParseJson[cite: 8]
		}
		// إتاحة الدالة dropParseJson بشكل عام على كائن window[cite: 8]
		window.dropParseJson = dropParseJson;
		// دالة لتحديث الرصيد العام وعناصر عرض الرصيد في الواجهة[cite: 8]
		function dropUpdateBalance(unitsOrDisplay) {
			// متغير لتخزين نص العرض النهائي للرصيد[cite: 8]
			var display;
			// التحقق مما إذا كانت القيمة رقمًا أو سلسلة أرقام صحيحة لاعتبارها وحدات خامة[cite: 8]
			if (typeof unitsOrDisplay === 'number' || (typeof unitsOrDisplay === 'string' && /^\d+$/.test(String(unitsOrDisplay)))) {
				// تحويل الوحدات إلى عدد صحيح عشري وتحديث المتغير العام balance_units[cite: 8]
				balance_units = parseInt(unitsOrDisplay, 10);
				// ضبط balance_units إلى 0 إذا كان NaN[cite: 8]
				if (isNaN(balance_units)) balance_units = 0;
				// تنسيق الوحدات للعرض[cite: 8]
				display = formatTokenAmount(balance_units);
			// في غير ذلك يتم استخدام القيمة مباشرة كنص عرض[cite: 8]
			} else {
				// تحويل القيمة إلى نص مع استخدام '0' إذا كانت null أو undefined[cite: 8]
				display = String(unitsOrDisplay == null ? '0' : unitsOrDisplay);
			}
			// تحديث المتغير العام balance بقيمة العرض[cite: 8]
			balance = display;
			// تحديث عناصر الرصيد في DOM عبر jQuery إذا كانت متوفرة[cite: 8]
			if (window.jQuery) {
				// تحديث نص عناصر الرصيد المحددة[cite: 8]
				jQuery('#balance, #balance_small, #topbar_balance, .drop-balance-value').text(display);
			}
		// نهاية دالة dropUpdateBalance[cite: 8]
		}
		// إتاحة الدالة dropUpdateBalance بشكل عام على كائن window[cite: 8]
		window.dropUpdateBalance = dropUpdateBalance;
		// دالة لتحديث عرض نقاط المكافآت (Reward Points) للمستخدم[cite: 8]
		function dropUpdateRewardPoints(points) {
			// تحويل النقاط إلى عدد صحيح عشري[cite: 8]
			var n = parseInt(points, 10);
			// ضبط العدد إلى 0 إذا كان NaN[cite: 8]
			if (isNaN(n)) n = 0;
			// تحديث عناصر .user_reward_points منسقة باللغة الإنجليزية إذا توفرت jQuery[cite: 8]
			if (window.jQuery) {
				// تنسيق الرقم بفواصل الآلاف وتعيينه كنص[cite: 8]
				jQuery('.user_reward_points').text(n.toLocaleString('en-US'));
			}
		// نهاية دالة dropUpdateRewardPoints[cite: 8]
		}
		// إتاحة الدالة dropUpdateRewardPoints بشكل عام على كائن window[cite: 8]
		window.dropUpdateRewardPoints = dropUpdateRewardPoints;
		// تعليق توضيحي في الكود الأصلي: فتح صفحة الإثبات العادل مع عرض اللعبة لرهان مكتمل[cite: 8]
		function show_bet_info(game_id) {
			// تحويل معرف اللعبة إلى عدد صحيح عشري أو 0[cite: 8]
			game_id = parseInt(game_id, 10) || 0;
			// الخروج إذا كان المعرف صفرًا أو إذا لم يكن BASE_URL معرّفًا[cite: 8]
			if (!game_id || typeof BASE_URL === 'undefined') return;
			// فتح صفحة provably_fair.php في نافذة/تبويب جديد بأمان مع noopener[cite: 8]
			window.open(BASE_URL + 'provably_fair.php?game_id=' + game_id, '_blank', 'noopener');
		// نهاية دالة show_bet_info[cite: 8]
		}
		// إتاحة الدالة show_bet_info بشكل عام على كائن window[cite: 8]
		window.show_bet_info = show_bet_info;
		// دالة موحدة لعرض التنبيهات أو تحويل رسائل انخفاض الرصيد إلى نافذة مخصصة[cite: 8]
		function dropShowAlert(msg, type) {
			// تحويل الرسالة إلى نص وضمان عدم كونها null أو undefined[cite: 8]
			msg = String(msg == null ? '' : msg);
			// الخروج إذا كانت الرسالة فارغة[cite: 8]
			if (!msg) return;
			// التحقق من صحة نوع التنبيه وتعيين 'error' كقيمة افتراضية عند عدم التطابق[cite: 8]
			if (type !== 'success' && type !== 'warning' && type !== 'info') type = 'error';
			// تعليق توضيحي في الكود الأصلي: انخفاض الرصيد يفتح نافذة بدل إشعار toast[cite: 8]
			if (type === 'error' && window.DropLowBalance && typeof window.DropLowBalance.maybeFromError === 'function') {
				// إذا تعاملت DropLowBalance مع الخطأ وأعادت قيمة حقيقية يتم الخروج دون عرض toast[cite: 8]
				if (window.DropLowBalance.maybeFromError(msg)) return;
			}
			// استدعاء الدالة العامة لعرض إشعار toast بالرسالة والنوع[cite: 8]
			window.DropShowToast(msg, type);
		// نهاية دالة dropShowAlert[cite: 8]
		}
		// إتاحة الدالة dropShowAlert بشكل عام على كائن window[cite: 8]
		window.dropShowAlert = dropShowAlert;
		// تعليق توضيحي في الكود الأصلي: تأثير ومضة ضغط سريعة على أزرار الرهان والسحب والرهان التلقائي[cite: 8]
		if (window.jQuery) {
			// ربط مستمع مفوض على المستند لأحداث pointerdown وclick على أزرار الألعاب المحددة[cite: 8]
			jQuery(document).on(
				// أسماء الأحداث المستهدفة[cite: 8]
				'pointerdown click',
				// محددات أزرار الرهان والسحب والرهان التلقائي عبر مختلف الألعاب[cite: 8]
				'#double_your_btc_bet_hi_button, #double_your_btc_bet_lo_button,' +
				'#limbo_bet_button, #mines_bet_button, #tower_bet_button,' +
				'#keno_bet_button, #sicbo_bet_button, #plinko_bet_button, #slots_bet_button,' +
				'#chicken_bet_btn, #chicken_cashout_btn,' +
				'.game_content .auto_bet_start_stop_button',
				// دالة رد النداء عند وقوع الحدث على أحد الأزرار[cite: 8]
				function(e) {
					// حفظ مرجع العنصر الحالي[cite: 8]
					var el = this;
					// تجاهل التأثير إذا كان الزر معطّلًا[cite: 8]
					if (el.disabled || jQuery(el).prop('disabled')) return;
					// إضافة فئة الوميض البصري drop-bet-flash[cite: 8]
					jQuery(el).addClass('drop-bet-flash');
					// إلغاء أي مؤقت سابق لإزالة الوميض على هذا العنصر[cite: 8]
					clearTimeout(el._dropBetFlashTimer);
					// جدولة إزالة فئة الوميض بعد 160 مللي ثانية[cite: 8]
					el._dropBetFlashTimer = setTimeout(function() {
						// إزالة الفئة drop-bet-flash من العنصر[cite: 8]
						jQuery(el).removeClass('drop-bet-flash');
					// نهاية مؤقت الوميض[cite: 8]
					}, 160);
				// نهاية دالة رد النداء[cite: 8]
				}
			// نهاية استدعاء jQuery(document).on[cite: 8]
			);
		// نهاية شرط وجود window.jQuery لأزرار الألعاب[cite: 8]
		}