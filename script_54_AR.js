(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	function closeGamesModal() { // دالة لإغلاق نافذة قائمة الألعاب (#games_modal)
		if (typeof window.DropCloseReveal === 'function') { // التحقق من توفر دالة إغلاق النوافذ العامة DropCloseReveal
			window.DropCloseReveal(); // استدعاء الدالة العامة لإغلاق النافذة بحركة الانزلاق المعتادة
			return; // الخروج من الدالة بعد الإغلاق
		} // نهاية شرط الدالة العامة
		$('#games_modal').removeClass('open drop-reveal-closing').hide().css({ display: '', opacity: '', top: '' }); // خطة بديلة: إزالة أصناف الفتح والإغلاق وإخفاء نافذة الألعاب وتنظيف أنماطها المضمنة
		$('.reveal-modal-bg').removeClass('open').hide(); // خطة بديلة: إزالة صنف open وإخفاء الخلفية المظللة للنافذة
	} // نهاية دالة closeGamesModal
	$(document).on('click', '#games_modal .drop-games-close', function(e) { // ربط حدث النقر على زر الإغلاق داخل نافذة الألعاب
		e.preventDefault(); // منع السلوك الافتراضي للزر أو الرابط
		e.stopPropagation(); // منع انتشار الحدث إلى العناصر الأب
		closeGamesModal(); // استدعاء دالة إغلاق نافذة الألعاب
	}); // نهاية مستمع النقر على زر الإغلاق
	$(document).on('click', '.drop_game_nav', function(e) { // ربط حدث النقر على أي عنصر لعبة داخل قائمة الألعاب (.drop_game_nav)
		e.preventDefault(); // منع الانتقال الافتراضي للرابط
		var tab = $(this).attr('data-game-tab'); // قراءة اسم تبويب اللعبة المستهدفة من سمة data-game-tab
		closeGamesModal(); // إغلاق نافذة قائمة الألعاب أولاً
		if (tab && typeof window.DropSwitchPageTabs === 'function') { // التحقق من وجود اسم التبويب وتوفر دالة التبديل DropSwitchPageTabs
			window.DropSwitchPageTabs(tab); // التبديل مباشرة إلى تبويب اللعبة المختارة بنظام SPA
		} else if (tab) { // خطة بديلة إذا لم تتوفر دالة التبديل ووجد اسم التبويب
			window.location.hash = '#' + tab; // تغيير الهاش في رابط المتصفح لفتح التبويب
		} // نهاية شرط طريقة الانتقال للعبة
	}); // نهاية مستمع النقر على عناصر الألعاب
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها