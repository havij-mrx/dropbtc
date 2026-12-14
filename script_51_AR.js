(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	function faqT(key, fb) { // دالة مساعدة للترجمة تجلب النص المترجم لمفتاح معين أو تعيد النص البديل fb
		if (typeof window.dl === 'function') { // التحقق من توفر دالة الترجمة العامة window.dl
			var t = window.dl(key, fb); // استدعاء دالة الترجمة بالمفتاح والنص البديل
			if (t && t !== key) return t; // إرجاع النص المترجم إذا كان موجوداً ومختلفاً عن اسم المفتاح
		} // نهاية شرط توفر window.dl
		return fb || key; // إرجاع النص البديل fb أو المفتاح نفسه كحل أخير
	} // نهاية دالة faqT
	function bindFaqAccordion() { // دالة لربط أحداث تبويب الأسئلة الشائعة ونموذج التواصل بداخله
		var $tab = $('#faq_tab'); // جلب عنصر حاوية تبويب الأسئلة الشائعة
		if (!$tab.length || $tab.data('drop-faq-bound')) return; // الخروج إذا لم يوجد التبويب أو تم ربط أحداثه مسبقاً
		$tab.data('drop-faq-bound', 1); // وضع علامة على التبويب لمنع ربط الأحداث أكثر من مرة

		$tab.on('submit', '#contact_form', function(e) { // ربط حدث إرسال نموذج التواصل #contact_form داخل التبويب
			e.preventDefault(); // منع إعادة تحميل الصفحة عند إرسال النموذج
			var $btn = $('#contact_form_button'); // جلب زر إرسال النموذج
			var name = $.trim($('#contact_form_name').val() || ''); // قراءة حقل الاسم وإزالة المسافات الزائدة من الطرفين
			var email = $.trim($('#contact_form_email').val() || ''); // قراءة حقل البريد الإلكتروني وإزالة المسافات الزائدة
			var message = $.trim($('#contact_form_message').val() || ''); // قراءة حقل نص الرسالة وإزالة المسافات الزائدة
			var $err = $('#contact_form_error'); // جلب عنصر عرض رسائل الخطأ
			var $ok = $('#contact_form_success'); // جلب عنصر عرض رسالة النجاح
			var sendLabel = faqT('faq.contact_send', 'SEND'); // جلب نص الزر في الحالة العادية ('SEND' أو ترجمتها)
			var sendingLabel = faqT('faq.contact_sending', 'SENDING…'); // جلب نص الزر أثناء الإرسال ('SENDING…' أو ترجمتها)

			$err.hide().html(''); // إخفاء وتفريغ رسالة الخطأ السابقة
			$ok.hide().html(''); // إخفاء وتفريغ رسالة النجاح السابقة
			$('#contact_form_name, #contact_form_email, #contact_form_message').removeClass('input-error'); // إزالة صنف الخطأ الأحمر عن جميع حقول الإدخال

			if (!name) { // التحقق من أن حقل الاسم غير فارغ
				$err.show().html(faqT('faq.err_name', 'Please enter your name')); // عرض رسالة خطأ تطلب إدخال الاسم
				$('#contact_form_name').addClass('input-error'); // تمييز حقل الاسم بصنف الخطأ
				return; // إيقاف الإرسال
			} // نهاية شرط التحقق من الاسم
			if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { // التحقق من وجود البريد الإلكتروني وصحة صيغته بتعبير نمطي
				$err.show().html(faqT('faq.err_email', 'Invalid email address entered')); // عرض رسالة خطأ تفيد بعدم صحة البريد الإلكتروني
				$('#contact_form_email').addClass('input-error'); // تمييز حقل البريد الإلكتروني بصنف الخطأ
				return; // إيقاف الإرسال
			} // نهاية شرط التحقق من البريد الإلكتروني
			if (message.length < 10) { // التحقق من أن طول الرسالة لا يقل عن 10 أحرف
				$err.show().html(faqT('faq.err_message_min', 'Message must be atleast 10 characters')); // عرض رسالة خطأ بضرورة كتابة 10 أحرف على الأقل
				$('#contact_form_message').addClass('input-error'); // تمييز حقل الرسالة بصنف الخطأ
				return; // إيقاف الإرسال
			} // نهاية شرط الحد الأدنى لطول الرسالة
			if (message.length > 400) { // التحقق من أن طول الرسالة لا يتجاوز 400 حرف
				$err.show().html(faqT('faq.err_message_max', 'Message cannot exceed 400 characters')); // عرض رسالة خطأ بتجاوز الحد الأقصى المسموح (400 حرف)
				$('#contact_form_message').addClass('input-error'); // تمييز حقل الرسالة بصنف الخطأ
				return; // إيقاف الإرسال
			} // نهاية شرط الحد الأقصى لطول الرسالة

			var subject = faqT('faq.subject_prefix', 'FAQ Contact: ') + name; // تكوين عنوان الرسالة بدمج البادئة مع اسم المرسل
			var body = faqT('faq.message_name_prefix', 'Name: ') + name + '\n\n' + message; // تكوين محتوى الرسالة بدمج اسم المرسل ثم سطرين فارغين ثم نص الرسالة
			var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/'); // تحديد المسار الأساسي للموقع أو '/' كافتراضي

			$btn.attr('disabled', true).text(sendingLabel); // تعطيل زر الإرسال وتغيير نصه إلى "جاري الإرسال..." لمنع التكرار
			$.ajax({ // إرسال طلب AJAX إلى الخادم
				url: base + 'process.php', // عنوان ملف المعالجة process.php
				type: 'POST', // نوع الطلب POST
				data: { // البيانات المرسلة في الطلب
					action: 'send_message', // اسم الإجراء: إرسال رسالة
					email: email, // البريد الإلكتروني للمرسل
					subject: subject, // موضوع الرسالة
					message: body // نص الرسالة الكامل
				} // نهاية كائن البيانات
			}).done(function(out) { // دالة تُنفّذ عند استلام الرد بنجاح من الخادم
				var obj = null; // متغير لتخزين كائن JSON المحلل
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (err) {} // محاولة استخدام الرد ككائن أو تحليله من JSON وتجاهل أخطاء التحليل
				if (obj && String(obj.ret) === '1') { // إذا أعاد الخادم رمز النجاح (ret === '1')
					$ok.show().html(obj.mes || faqT('faq.ok_sent', 'Message sent successfully!')); // إظهار رسالة نجاح الإرسال
					$('#contact_form_message').val(''); // تفريغ حقل نص الرسالة بعد نجاح الإرسال
				} else { // إذا أعاد الخادم فشلاً أو رداً غير صالح
					$err.show().html((obj && obj.mes) ? obj.mes : faqT('faq.err_send_fail', 'Failed to send message.')); // إظهار رسالة الخطأ القادمة من الخادم أو الرسالة البديلة
				} // نهاية شرط نتيجة الإرسال
			}).fail(function() { // دالة تُنفّذ عند فشل الاتصال بالشبكة أو الخادم
				$err.show().html(faqT('faq.err_network', 'Network error. Please try again.')); // إظهار رسالة خطأ في الشبكة
			}).always(function() { // دالة تُنفّذ دائماً بعد انتهاء الطلب (نجاحاً أو فشلاً)
				$btn.attr('disabled', false).text(sendLabel); // إعادة تفعيل زر الإرسال واستعادة نصه الأصلي
			}); // نهاية سلسلة وعود AJAX
		}); // نهاية مستمع إرسال النموذج
	} // نهاية دالة bindFaqAccordion
	$(bindFaqAccordion); // استدعاء الدالة عند جاهزية المستند (اختصار لـ $(document).ready(bindFaqAccordion))
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها