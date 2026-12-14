// تغليف الكود بدالة جاهزية jQuery وتمرير $ بأمان داخل النطاق المحلي[cite: 5]
jQuery(function($) {
		// دالة لإغلاق قائمة الجوال وتحديث حالة الوصول وفئة الشريط العلوي[cite: 5]
		function closeMobileMenu() {
			// إزالة الفئة open لإخفاء قائمة الجوال[cite: 5]
			$('#drop1').removeClass('open');
			// تحديث سمة aria-expanded على زر قائمة الجوال إلى false[cite: 5]
			$('#drop_mobile_menu_btn').attr('aria-expanded', 'false');
			// إزالة الفئة drop-menu-open من الشريط العلوي[cite: 5]
			$('.drop-app-topbar').removeClass('drop-menu-open');
		// نهاية دالة closeMobileMenu[cite: 5]
		}
		// دالة لتبديل فتح وإغلاق قائمة الجوال وإغلاق قوائم المحفظة المفتوحة[cite: 5]
		function toggleMobileMenu(e) {
			// منع السلوك الافتراضي للحدث إذا تم تمرير كائن الحدث e[cite: 5]
			if (e) e.preventDefault();
			// إزالة سمة open من جميع عناصر قوائم المحفظة[cite: 5]
			$('.drop-wallet-menu').removeAttr('open');
			// تخزين مرجع jQuery لقائمة الجوال في متغير محلي[cite: 5]
			var $menu = $('#drop1');
			// تحديد الحالة المطلوبة بعكس وجود الفئة open حاليًا[cite: 5]
			var open = !$menu.hasClass('open');
			// إضافة أو إزالة الفئة open على قائمة الجوال حسب قيمة open[cite: 5]
			$menu.toggleClass('open', open);
			// تحديث سمة aria-expanded على زر قائمة الجوال إلى 'true' أو 'false'[cite: 5]
			$('#drop_mobile_menu_btn').attr('aria-expanded', open ? 'true' : 'false');
			// تبديل الفئة drop-menu-open على الشريط العلوي حسب قيمة open[cite: 5]
			$('.drop-app-topbar').toggleClass('drop-menu-open', open);
		// نهاية دالة toggleMobileMenu[cite: 5]
		}
		// إظهار وإخفاء محتوى القائمة المنسدلة عند دخول وخروج مؤشر الفأرة عبر hover[cite: 5]
		$('.new_dropdown').hover(
			// دالة الدخول: إظهار .dropdown-content بتعيين display إلى block[cite: 5]
			function() { $(this).find('.dropdown-content').css('display', 'block'); },
			// دالة الخروج: إخفاء .dropdown-content بتعيين display إلى none[cite: 5]
			function() { $(this).find('.dropdown-content').css('display', 'none'); }
		// نهاية ربط حدث hover على .new_dropdown[cite: 5]
		);
		// إظهار محتوى القائمة المنسدلة عند انتقال التركيز إليها عبر focusin[cite: 5]
		$('.new_dropdown').on('focusin', function() { $(this).find('.dropdown-content').show(); });
		// إخفاء محتوى القائمة المنسدلة عند خروج التركيز إذا لم ينتقل إلى عنصر داخل القائمة نفسها[cite: 5]
		$('.new_dropdown').on('focusout', function(e) { if (!this.contains(e.relatedTarget)) $(this).find('.dropdown-content').hide(); });
		// التعامل مع ضغطات المفاتيح داخل .new_dropdown وإغلاقها وإعادة التركيز للزر عند الضغط على Escape[cite: 5]
		$('.new_dropdown').on('keydown', function(e) {
			// التحقق من أن المفتاح المضغوط هو Escape ومنع سلوكه الافتراضي وإخفاء المحتوى وإعادة التركيز على .dropbtn[cite: 5]
			if (e.key === 'Escape') { e.preventDefault(); $(this).find('.dropdown-content').hide(); $(this).children('.dropbtn').focus(); $(this).find('.dropdown-content').hide(); }
		// نهاية مستمع keydown لـ .new_dropdown[cite: 5]
		});
		// إخفاء القائمة المنسدلة عند النقر على أي رابط داخل .dropdown-content[cite: 5]
		$('.dropdown-content a').on('click', function() {
			// إخفاء أقرب حاوية .dropdown-content للرابط المنقور[cite: 5]
			$(this).closest('.dropdown-content').css('display', 'none');
		// نهاية مستمع النقر على روابط القائمة المنسدلة[cite: 5]
		});
		// ربط حدث النقر المفوض على #drop_mobile_menu_btn لمنع الانتشار وتبديل قائمة الجوال[cite: 5]
		$(document).on('click', '#drop_mobile_menu_btn', function(e) {
			// منع السلوك الافتراضي للزر[cite: 5]
			e.preventDefault();
			// منع انتشار حدث النقر إلى المستند كي لا يُغلق القائمة فور فتحها[cite: 5]
			e.stopPropagation();
			// استدعاء toggleMobileMenu لتبديل حالة القائمة[cite: 5]
			toggleMobileMenu();
		// نهاية مستمع النقر على زر قائمة الجوال[cite: 5]
		});
		// إغلاق قائمة الجوال عند النقر على أي رابط يحمل الفئة hide_menu داخل #drop1[cite: 5]
		$(document).on('click', '#drop1 a.hide_menu', function() {
			// استدعاء closeMobileMenu[cite: 5]
			closeMobileMenu();
		// نهاية مستمع النقر على روابط hide_menu[cite: 5]
		});
		// مستمع نقر عام على المستند لإغلاق قائمة المحفظة أو قائمة الجوال عند النقر خارجها أو على إجراءات المحفظة[cite: 5]
		$(document).on('click', function(e) {
			// إغلاق قوائم المحفظة إذا تم النقر خارج .drop-wallet-menu أو داخل .drop-wallet-actions[cite: 5]
			if (!$(e.target).closest('.drop-wallet-menu').length || $(e.target).closest('.drop-wallet-actions').length) {
				// إزالة سمة open من .drop-wallet-menu[cite: 5]
				$('.drop-wallet-menu').removeAttr('open');
			// نهاية شرط إغلاق قائمة المحفظة[cite: 5]
			}
			// إغلاق قائمة الجوال إذا تم النقر خارج كل من #menu_drop و#drop1[cite: 5]
			if (!$(e.target).closest('#menu_drop, #drop1').length) {
				// استدعاء closeMobileMenu[cite: 5]
				closeMobileMenu();
			// نهاية شرط إغلاق قائمة الجوال عند النقر خارجها[cite: 5]
			}
		// نهاية مستمع النقر العام على المستند[cite: 5]
		});
		// إغلاق قائمة الجوال تلقائيًا عند النقر على عنصر summary داخل قائمة المحفظة[cite: 5]
		$('.drop-wallet-menu summary').on('click', closeMobileMenu);
		// إغلاق قائمة المحفظة عند النقر على أي زر داخل .drop-wallet-actions[cite: 5]
		$('.drop-wallet-actions button').on('click', function() {
			// إزالة سمة open من أقرب .drop-wallet-menu[cite: 5]
			$(this).closest('.drop-wallet-menu').removeAttr('open');
		// نهاية مستمع النقر على أزرار إجراءات المحفظة[cite: 5]
		});
		// مستمع لوحة المفاتيح على المستند لإغلاق قائمة المحفظة المفتوحة والمرئية وإرجاع التركيز إلى summary عند الضغط على Escape[cite: 5]
		$(document).on('keydown', function(e) {
			// البحث عن قائمة المحفظة المفتوحة والمرئية حاليًا[cite: 5]
			var $wallet = $('.drop-wallet-menu[open]').filter(':visible');
			// التحقق من ضغط Escape ووجود قائمة محفظة مفتوحة، ثم منع الافتراضي وإغلاقها وإعادة التركيز[cite: 5]
			if (e.key === 'Escape' && $wallet.length) {
				// منع السلوك الافتراضي للزر[cite: 5]
				e.preventDefault();
				// إزالة سمة open وإعادة التركيز إلى عنصر summary[cite: 5]
				$wallet.removeAttr('open').find('summary').focus();
			// نهاية شرط Escape لقائمة المحفظة[cite: 5]
			}
		// نهاية مستمع Escape لقائمة المحفظة[cite: 5]
		});
		// مستمع لوحة المفاتيح على المستند لإغلاق قائمة الجوال وإرجاع التركيز إلى زر القائمة عند الضغط على Escape[cite: 5]
		$(document).on('keydown', function(e) {
			// التحقق من ضغط Escape وكون قائمة الجوال #drop1 مفتوحة[cite: 5]
			if (e.key === 'Escape' && $('#drop1').hasClass('open')) {
				// منع السلوك الافتراضي وإغلاق قائمة الجوال وإعادة التركيز إلى #drop_mobile_menu_btn[cite: 5]
				e.preventDefault(); closeMobileMenu(); $('#drop_mobile_menu_btn').focus();
			// نهاية شرط Escape لقائمة الجوال[cite: 5]
			}
		// نهاية مستمع Escape لقائمة الجوال[cite: 5]
		});
		// مستمع تغيير حجم النافذة لإغلاق قائمة الجوال تلقائيًا إذا أصبح عرض النافذة 940 بكسل أو أكثر[cite: 5]
		$(window).on('resize', function() {
			// التحقق من عرض النافذة واستدعاء closeMobileMenu عند الوصول إلى 940 بكسل فأكثر[cite: 5]
			if (window.innerWidth >= 940) closeMobileMenu();
		// نهاية مستمع حدث resize[cite: 5]
		});
	// نهاية دالة جاهزية jQuery[cite: 5]
	});