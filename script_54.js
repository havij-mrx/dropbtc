(function($) {
	function closeGamesModal() {
		if (typeof window.DropCloseReveal === 'function') {
			window.DropCloseReveal();
			return;
		}
		$('#games_modal').removeClass('open drop-reveal-closing').hide().css({ display: '', opacity: '', top: '' });
		$('.reveal-modal-bg').removeClass('open').hide();
	}
	$(document).on('click', '#games_modal .drop-games-close', function(e) {
		e.preventDefault();
		e.stopPropagation();
		closeGamesModal();
	});
	$(document).on('click', '.drop_game_nav', function(e) {
		e.preventDefault();
		var tab = $(this).attr('data-game-tab');
		closeGamesModal();
		if (tab && typeof window.DropSwitchPageTabs === 'function') {
			window.DropSwitchPageTabs(tab);
		} else if (tab) {
			window.location.hash = '#' + tab;
		}
	});
})(jQuery);
