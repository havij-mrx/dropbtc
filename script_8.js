jQuery(function($) {
		function closeMobileMenu() {
			$('#drop1').removeClass('open');
			$('#drop_mobile_menu_btn').attr('aria-expanded', 'false');
			$('.drop-app-topbar').removeClass('drop-menu-open');
		}
		function toggleMobileMenu(e) {
			if (e) e.preventDefault();
			$('.drop-wallet-menu').removeAttr('open');
			var $menu = $('#drop1');
			var open = !$menu.hasClass('open');
			$menu.toggleClass('open', open);
			$('#drop_mobile_menu_btn').attr('aria-expanded', open ? 'true' : 'false');
			$('.drop-app-topbar').toggleClass('drop-menu-open', open);
		}
		$('.new_dropdown').hover(
			function() { $(this).find('.dropdown-content').css('display', 'block'); },
			function() { $(this).find('.dropdown-content').css('display', 'none'); }
		);
		$('.new_dropdown').on('focusin', function() { $(this).find('.dropdown-content').show(); });
		$('.new_dropdown').on('focusout', function(e) { if (!this.contains(e.relatedTarget)) $(this).find('.dropdown-content').hide(); });
		$('.new_dropdown').on('keydown', function(e) {
			if (e.key === 'Escape') { e.preventDefault(); $(this).find('.dropdown-content').hide(); $(this).children('.dropbtn').focus(); $(this).find('.dropdown-content').hide(); }
		});
		$('.dropdown-content a').on('click', function() {
			$(this).closest('.dropdown-content').css('display', 'none');
		});
		$(document).on('click', '#drop_mobile_menu_btn', function(e) {
			e.preventDefault();
			e.stopPropagation();
			toggleMobileMenu();
		});
		$(document).on('click', '#drop1 a.hide_menu', function() {
			closeMobileMenu();
		});
		$(document).on('click', function(e) {
			if (!$(e.target).closest('.drop-wallet-menu').length || $(e.target).closest('.drop-wallet-actions').length) {
				$('.drop-wallet-menu').removeAttr('open');
			}
			if (!$(e.target).closest('#menu_drop, #drop1').length) {
				closeMobileMenu();
			}
		});
		$('.drop-wallet-menu summary').on('click', closeMobileMenu);
		$('.drop-wallet-actions button').on('click', function() {
			$(this).closest('.drop-wallet-menu').removeAttr('open');
		});
		$(document).on('keydown', function(e) {
			var $wallet = $('.drop-wallet-menu[open]').filter(':visible');
			if (e.key === 'Escape' && $wallet.length) {
				e.preventDefault();
				$wallet.removeAttr('open').find('summary').focus();
			}
		});
		$(document).on('keydown', function(e) {
			if (e.key === 'Escape' && $('#drop1').hasClass('open')) {
				e.preventDefault(); closeMobileMenu(); $('#drop_mobile_menu_btn').focus();
			}
		});
		$(window).on('resize', function() {
			if (window.innerWidth >= 940) closeMobileMenu();
		});
	});
