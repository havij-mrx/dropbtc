(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
		if (window.DropHistoryBound) return; // الخروج فوراً إذا كان سكربت سجل المعاملات قد تم ربطه مسبقاً لمنع التكرار
		window.DropHistoryBound = true; // تعيين علم عام يشير إلى أن سجل المعاملات تم تهيئته وربط أحداثه

		var state = { type: 'All', page: 1, totalPages: 1, loading: false }; // كائن لحفظ حالة الجدول: نوع التصفية (All)، الصفحة الحالية، إجمالي الصفحات، وحالة التحميل
		var i18n = { // كائن يحتوي على النصوص القابلة للترجمة داخل لوحة السجل
			deposit: "Deposit", // تسمية عملية الإيداع
			withdraw: "Withdrawal", // تسمية عملية السحب
			pageOf: "Page {PAGE} \/ {TOTAL}", // قالب عرض رقم الصفحة الحالية من إجمالي الصفحات
			dash: '—' // شرطة طويلة تُعرض عند غياب قيمة في أي خانة
		}; // نهاية كائن النصوص i18n
		var tokenIcon = "https:\/\/dropbtc.io\/assets\/web_assets\/img\/btc.svg"; // رابط أيقونة العملة (BTC) المعروضة بجانب المبلغ
		var tokenSymbol = "BTC"; // رمز العملة الافتراضي المعروض عند غياب نص المبلغ

		function escHtml(s) { // دالة مساعدة لتشفير المحارف الخاصة في HTML لمنع حقن الأكواد (XSS)
			return String(s == null ? '' : s) // تحويل القيمة إلى نص أو نص فارغ إذا كانت null أو undefined
				.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') // استبدال الرموز & و < و > بكيانات HTML الآمنة
				.replace(/"/g, '&quot;').replace(/'/g, '&#39;'); // استبدال علامات التنصيص المزدوجة والمفردة بكيانات HTML الآمنة
		} // نهاية دالة escHtml

		function statusClass(raw) { // دالة تُرجع اسم صنف CSS المناسب للون وشكل حالة المعاملة
			var s = String(raw || '').toLowerCase(); // تحويل نص الحالة إلى أحرف صغيرة للمقارنة
			if (s === 'completed') return 'is-completed'; // إذا كانت مكتملة ترجع الصنف is-completed
			if (s === 'pending' || s === 'processing' || s === 'unconfirmed') return 'is-' + s; // إذا كانت معلقة أو قيد المعالجة أو غير مؤكدة ترجع الصنف المطابق لها
			if (s === 'canceled' || s === 'cancelled') return 'is-canceled'; // إذا كانت ملغاة (بأي من التهجئتين) ترجع الصنف is-canceled
			return ''; // إرجاع نص فارغ لأي حالة غير معروفة
		} // نهاية دالة statusClass

		function renderRows(rows) { // دالة لبناء وعرض صفوف جدول سجل المعاملات داخل tbody
			var html = ''; // متغير لتجميع كود HTML لجميع الصفوف
			for (var i = 0; i < rows.length; i++) { // حلقة تكرارية للمرور على كل معاملة في المصفوفة rows
				var r = rows[i] || {}; // كائن بيانات المعاملة الحالية أو كائن فارغ احتياطاً
				var isDep = String(r.type) === 'Deposit'; // التحقق مما إذا كان نوع المعاملة إيداعاً (Deposit)
				var typeCls = isDep ? 'is-deposit' : 'is-withdraw'; // اختيار صنف CSS للنوع (إيداع أو سحب)
				var typeLabel = isDep ? i18n.deposit : i18n.withdraw; // اختيار التسمية النصية للنوع من كائن i18n
				var amtCls = typeCls; // استخدام نفس صنف النوع لتلوين المبلغ (أخضر للإيداع أو أحمر للسحب مثلاً)
				var addrHtml = r.address_url && r.short_address // التحقق من توفر رابط المستكشف والعنوان المختصر
					? '<a class="drop-history-addr" href="' + escHtml(r.address_url) + '" target="_blank" rel="noopener noreferrer">' + escHtml(r.short_address) + '</a>' // إنشاء رابط خارجي آمن للعنوان إذا توفر رابطه
					: escHtml(r.short_address || i18n.dash); // وإلا عرض العنوان المختصر كنص عادي أو شرطة
				var txHtml = r.tx_url && r.short_txid // التحقق من توفر رابط المعاملة ومعرّف TxID المختصر
					? '<a class="drop-history-tx" href="' + escHtml(r.tx_url) + '" target="_blank" rel="noopener noreferrer">' + escHtml(r.short_txid) + '</a>' // إنشاء رابط خارجي آمن للمعاملة على البلوكتشين
					: escHtml(i18n.dash); // وإلا عرض شرطة لعدم توفر معرّف المعاملة
				var icon = tokenIcon // التحقق من توفر رابط أيقونة العملة
					? '<img src="' + escHtml(tokenIcon) + '" alt="">' // بناء وسم صورة الأيقونة
					: ''; // أو نص فارغ إذا لم تتوفر أيقونة
				html += '<tr>' // فتح صف جدول جديد
					+ '<td><span class="drop-history-type ' + typeCls + '">' + escHtml(typeLabel) + '</span></td>' // عمود نوع المعاملة (إيداع / سحب)
					+ '<td><span class="drop-history-amount ' + amtCls + '">' + icon + escHtml(r.amount || ('0 ' + tokenSymbol)) + '</span></td>' // عمود المبلغ مع الأيقونة والعملة
					+ '<td><span class="drop-history-status ' + statusClass(r.status_raw || r.status) + '">' + escHtml(r.status || i18n.dash) + '</span></td>' // عمود حالة المعاملة مع لونها المناسب
					+ '<td>' + escHtml(r.datetime || r.time || i18n.dash) + '</td>' // عمود التاريخ والوقت
					+ '<td>' + addrHtml + '</td>' // عمود عنوان المحفظة
					+ '<td>' + txHtml + '</td>' // عمود معرّف المعاملة TxID
					+ '</tr>'; // إغلاق صف الجدول
			} // نهاية الحلقة التكرارية للصفوف
			$('#drop_history_tbody').html(html); // حقن الصفوف المبنية داخل جسم الجدول #drop_history_tbody
		} // نهاية دالة renderRows

		function updatePager() { // دالة لتحديث أزرار ومعلومات التنقل بين الصفحات (Pagination)
			var info = String(i18n.pageOf) // أخذ قالب نص رقم الصفحة
				.replace('{PAGE}', String(state.page)) // استبدال {PAGE} برقم الصفحة الحالية
				.replace('{TOTAL}', String(Math.max(1, state.totalPages))); // استبدال {TOTAL} بإجمالي الصفحات (على الأقل 1)
			$('#drop_history_page_info').text(info); // عرض نص معلومات الصفحة في العنصر المخصص
			$('#drop_history_prev').prop('disabled', state.page <= 1 || state.loading); // تعطيل زر "السابق" في الصفحة الأولى أو أثناء التحميل
			$('#drop_history_next').prop('disabled', state.page >= state.totalPages || state.loading); // تعطيل زر "التالي" في الصفحة الأخيرة أو أثناء التحميل
			$('#drop_history_pager').toggle(state.totalPages > 1); // إظهار شريط الترقيم فقط إذا كان هناك أكثر من صفحة واحدة
		} // نهاية دالة updatePager

		function loadHistory(force) { // دالة لجلب سجل المعاملات من الخادم وعرضه
			if (state.loading && !force) return; // التوقف إذا كان التحميل جارياً بالفعل ولم يُطلب الإجبار (force)
			state.loading = true; // تعيين حالة التحميل إلى true
			$('#drop_history_loading').show(); // إظهار مؤشر التحميل
			$('#drop_history_empty').hide(); // إخفاء رسالة عدم وجود معاملات
			$('#drop_history_table_wrap').hide(); // إخفاء حاوية الجدول مؤقتاً أثناء الجلب
			updatePager(); // تحديث حالة أزرار الترقيم لتعطيلها أثناء التحميل

			$.ajax({ // إرسال طلب AJAX لجلب المعاملات
				url: (typeof window.dropLoadUrl === 'function') // تحديد رابط الجلب باستخدام dropLoadUrl إن وُجدت
					? window.dropLoadUrl() // استدعاء dropLoadUrl
					: (window.location.origin.replace(/\/$/, '') + '/load.php'), // أو استخدام أصل الموقع متبوعاً بـ /load.php
				type: 'GET', // نوع الطلب GET
				data: { // معاملات الاستعلام المرسلة في الرابط
					data: 'user_transactions', // اسم البيانات المطلوبة: معاملات المستخدم
					type: state.type, // نوع الفلتر المختار (All / Deposit / Withdrawal)
					page_id: state.page // رقم الصفحة المطلوبة
				}, // نهاية كائن البيانات
				success: function(out) { // دالة تُنفّذ عند استلام الرد من الخادم
					var obj; // متغير لتخزين كائن JSON المحلل
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; } // تحليل الرد إلى كائن JSON بأمان
					state.loading = false; // إنهاء حالة التحميل
					$('#drop_history_loading').hide(); // إخفاء مؤشر التحميل
					if (!obj || obj.ret != 1) { // إذا فشل الرد أو لم يرجع رمز النجاح ret == 1
						$('#drop_history_empty').show(); // إظهار رسالة القائمة الفارغة
						updatePager(); // تحديث شريط الترقيم
						return; // الخروج
					} // نهاية شرط التحقق من صحة الرد
					state.totalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1); // حفظ إجمالي عدد الصفحات (على الأقل 1)
					if (state.page > state.totalPages) state.page = state.totalPages; // تصحيح رقم الصفحة الحالية إذا تجاوز الإجمالي
					var rows = Array.isArray(obj.data) ? obj.data : []; // التأكد من أن obj.data مصفوفة صالحة
					if (!rows.length) { // إذا لم تكن هناك أي صفوف/معاملات
						$('#drop_history_empty').show(); // إظهار رسالة عدم وجود معاملات
						$('#drop_history_pager').hide(); // إخفاء شريط الترقيم
						return; // الخروج
					} // نهاية شرط فراغ الصفوف
					renderRows(rows); // رسم صفوف الجدول بالبيانات المستلمة
					$('#drop_history_table_wrap').show(); // إظهار الجدول بعد امتلائه
					updatePager(); // تحديث شريط الترقيم والأزرار
				}, // نهاية دالة success
				error: function() { // دالة تُنفّذ عند فشل الاتصال بالخادم
					state.loading = false; // إنهاء حالة التحميل
					$('#drop_history_loading').hide(); // إخفاء مؤشر التحميل
					$('#drop_history_empty').show(); // إظهار رسالة القائمة الفارغة
					updatePager(); // تحديث شريط الترقيم
				} // نهاية دالة error
			}); // نهاية $.ajax
		} // نهاية دالة loadHistory

		window.DropRefreshHistoryPanel = function() { // دالة عامة لإعادة تحديث سجل المعاملات من الصفحة الأولى
			state.page = 1; // إعادة الصفحة إلى 1
			loadHistory(true); // إعادة تحميل البيانات مع الإجبار
		}; // نهاية دالة DropRefreshHistoryPanel

		$(document).on('click', '#history_tab .drop-history-filter', function() { // عند النقر على أحد أزرار التصفية (الكل / إيداع / سحب)
			var type = $(this).attr('data-type') || 'All'; // قراءة نوع الفلتر من سمة data-type أو اعتماد 'All'
			if (type === state.type) return; // الخروج إذا كان نفس الفلتر مفعلاً بالفعل
			state.type = type; // تحديث نوع الفلتر في الحالة
			state.page = 1; // العودة إلى الصفحة الأولى عند تغيير الفلتر
			$('#history_tab .drop-history-filter').removeClass('is-active'); // إزالة التمييز النشط من جميع أزرار التصفية
			$(this).addClass('is-active'); // تمييز الزر المضغوط كـ نشط
			loadHistory(true); // جلب البيانات وفق الفلتر الجديد
		}); // نهاية مستمع أزرار التصفية
		$(document).on('click', '#drop_history_prev', function() { // عند النقر على زر الصفحة السابقة
			if (state.page <= 1 || state.loading) return; // الخروج إذا كنا في الصفحة الأولى أو أثناء التحميل
			state.page -= 1; // إنقاص رقم الصفحة بمقدار 1
			loadHistory(true); // تحميل بيانات الصفحة السابقة
		}); // نهاية مستمع زر السابق
		$(document).on('click', '#drop_history_next', function() { // عند النقر على زر الصفحة التالية
			if (state.page >= state.totalPages || state.loading) return; // الخروج إذا كنا في الصفحة الأخيرة أو أثناء التحميل
			state.page += 1; // زيادة رقم الصفحة بمقدار 1
			loadHistory(true); // تحميل بيانات الصفحة التالية
		}); // نهاية مستمع زر التالي
		$(document).on('drop:tab-show', function(_e, tab) { // الاستماع لحدث التبديل بين التبويبات في نظام SPA
			if (tab === 'history') { // إذا كان التبويب الذي تم فتحه هو تبويب السجل (history)
				loadHistory(true); // تحديث وجلب سجل المعاملات تلقائياً
			} // نهاية شرط تبويب السجل
		}); // نهاية مستمع drop:tab-show
	})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها