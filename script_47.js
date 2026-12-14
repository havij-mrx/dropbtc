(function($) {
	var refreshTimer = null;
	var tickTimer = null;
	var msg = {
		start: "START",
		claim: "CLAIM",
		done: "Done",
		cooldown: "On cooldown",
		onLogin: "On login",
		verifying: "Verifying…",
		verifyingWait: "Verifying… {SEC}s",
		usernamePh: "Your username",
		spin: "spin",
		spins: "spins",
		reward: "+{N} {SPIN_LABEL}",
		empty: "No tasks available right now.",
		opening: "Opening…",
		startFail: "Start failed.",
		claimFail: "Claim failed.",
		claimed: "Claimed!",
		requestFail: "Request failed. Try again.",
		usernameInvalid: "Enter your username."	};

	function escapeHtml(s) {
		return String(s == null ? '' : s)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;')
			.replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	function rewardText(spins) {
		var label = spins === 1 ? msg.spin : msg.spins;
		return String(msg.reward).replace('{N}', String(spins)).replace('{SPIN_LABEL}', label);
	}

	function syncFreeSpins(n) {
		n = parseInt(n, 10) || 0;
		$('#drop_tasks_spin_balance').text(n);
		$('#freespin_balance').text(n);
		$('#drop_subtab_bonus_spins').text(n);
		var $roll = $('#freespin_roll_btn');
		if ($roll.length) {
			$roll.prop('disabled', n <= 0);
			if (n <= 0) $roll.css('opacity', '0.5');
			else $roll.css('opacity', '');
		}
	}

	function scheduleRefresh(delayMs) {
		if (refreshTimer) clearTimeout(refreshTimer);
		refreshTimer = setTimeout(function() {
			refreshTimer = null;
			if (typeof window.DropRefreshTasksPanel === 'function') {
				window.DropRefreshTasksPanel();
			}
		}, Math.max(1000, delayMs || 31000));
	}

	function stopWaitTick() {
		if (tickTimer) {
			clearInterval(tickTimer);
			tickTimer = null;
		}
	}

	/** Live per-second countdown for soft-verify "Verifying… Ns" (no F5 needed). */
	function startWaitTick() {
		stopWaitTick();
		var $rows = $('#drop_tasks_list .drop-task-row[data-status="started"]');
		if (!$rows.length) return;
		$rows.each(function() {
			var $r = $(this);
			var rem = parseInt($r.attr('data-wait-remaining'), 10) || 0;
			if (rem > 0) {
				$r.attr('data-wait-end', String(Date.now() + rem * 1000));
			} else {
				$r.removeAttr('data-wait-end');
			}
		});
		tickTimer = setInterval(function() {
			var needRefresh = false;
			var anyActive = false;
			$('#drop_tasks_list .drop-task-row[data-status="started"]').each(function() {
				var $r = $(this);
				var end = parseInt($r.attr('data-wait-end'), 10) || 0;
				if (!end) {
					var rem0 = parseInt($r.attr('data-wait-remaining'), 10) || 0;
					if (rem0 <= 0) return;
					end = Date.now() + rem0 * 1000;
					$r.attr('data-wait-end', String(end));
				}
				anyActive = true;
				var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
				$r.attr('data-wait-remaining', String(left));
				var $btn = $r.find('.drop-task-verifying');
				if ($btn.length) {
					var label = left > 0
						? String(msg.verifyingWait).replace('{SEC}', String(left))
						: msg.verifying;
					$btn.text(label);
				}
				if (left <= 0) needRefresh = true;
			});
			if (needRefresh) {
				stopWaitTick();
				if (typeof window.DropRefreshTasksPanel === 'function') {
					window.DropRefreshTasksPanel();
				}
			} else if (!anyActive) {
				stopWaitTick();
			}
		}, 1000);
	}

	function buildActions(t) {
		var status = t.status || 'available';
		var claimable = !!parseInt(t.claimable, 10);
		var daily = !!parseInt(t.daily, 10);
		var waitSec = parseInt(t.wait_seconds, 10) || 0;
		var needUser = !!parseInt(t.requires_username, 10) || (!daily && waitSec > 0);
		var startUrl = t.start_url || '';
		var hasStart = !!startUrl && !daily;
		var waitRemaining = Math.max(0, parseInt(t.wait_remaining, 10) || 0);
		var actions = '';
		var proof = '';

		if (status === 'completed_today') {
			actions = '';
		} else if (status === 'completed') {
			actions = '<span class="drop-task-done-label">' + escapeHtml(msg.done) + '</span>';
		} else if (status === 'cooldown') {
			actions = '<span class="drop-task-done-label drop-task-cooldown-label"><i class="fa fa-clock-o"></i> ' + escapeHtml(msg.cooldown) + '</span>';
		} else if (daily) {
			actions = '<span class="drop-task-done-label" style="color:#666;background:#f0f0f0;">' + escapeHtml(msg.onLogin) + '</span>';
		} else if (status === 'started') {
			var label = waitRemaining > 0
				? String(msg.verifyingWait).replace('{SEC}', String(waitRemaining))
				: msg.verifying;
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-verifying" disabled>' + escapeHtml(label) + '</button>';
		} else if (status === 'claimable' || (claimable && status !== 'available')) {
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-claim">' + escapeHtml(msg.claim) + '</button>';
			if (needUser) {
				proof = '<div class="drop-task-proof"><input type="text" class="drop-task-username" placeholder="' + escapeHtml(msg.usernamePh) + '" maxlength="64" autocomplete="off"></div>';
			}
		} else if (hasStart) {
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-start" data-start-url="' + escapeHtml(startUrl) + '">' + escapeHtml(msg.start) + '</button>';
		} else if (claimable) {
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-claim">' + escapeHtml(msg.claim) + '</button>';
			if (needUser) {
				proof = '<div class="drop-task-proof"><input type="text" class="drop-task-username" placeholder="' + escapeHtml(msg.usernamePh) + '" maxlength="64" autocomplete="off"></div>';
			}
		}

		return {
			actions: actions,
			proof: proof,
			needUser: needUser,
			waitRemaining: waitRemaining,
			dailyClaimed: status === 'completed_today',
			done: (status === 'completed' || status === 'cooldown')
		};
	}

	function renderTasks(list) {
		var $box = $('#drop_tasks_list');
		if (!$box.length) return;
		if (!list || !list.length) {
			$box.html('<div class="drop-card drop-tasks-empty">' + escapeHtml(msg.empty) + '</div>');
			return;
		}
		var html = '';
		var minWait = 0;
		for (var i = 0; i < list.length; i++) {
			var t = list[i];
			var code = escapeHtml(t.task_code || '');
			var name = escapeHtml(t.task_name || '');
			var desc = escapeHtml(t.task_description || '');
			var icon = escapeHtml(t.category_icon || 'fa fa-star');
			var spins = Math.max(1, parseInt(t.bonus_amount, 10) || 1);
			var daily = !!parseInt(t.daily, 10);
			var status = t.status || 'available';
			var built = buildActions(t);
			if (status === 'started' && built.waitRemaining > 0) {
				if (!minWait || built.waitRemaining < minWait) minWait = built.waitRemaining;
			}
			var rowClass = built.dailyClaimed ? ' is-daily-claimed' : (built.done ? ' is-done' : '');
			html += '<div class="drop-card drop-task-row' + rowClass + '" data-task-code="' + code + '" data-requires-username="' + (built.needUser ? '1' : '0') + '" data-daily="' + (daily ? '1' : '0') + '" data-status="' + escapeHtml(status) + '" data-wait-remaining="' + built.waitRemaining + '">';
			html += '<div class="drop-task-main">';
			html += '<span class="drop-task-icon" aria-hidden="true"><i class="' + icon + '"></i></span>';
			html += '<div class="drop-task-meta"><div class="drop-task-name">' + name + '</div>';
			if (desc) html += '<div class="drop-task-desc">' + desc + '</div>';
			html += '</div>';
			html += '<span class="drop-task-reward' + (built.dailyClaimed ? ' is-dimmed' : '') + '">' + escapeHtml(rewardText(spins)) + '</span>';
			if (built.actions) {
				html += '<div class="drop-task-actions">' + built.actions + '</div>';
			}
			html += '</div>';
			html += built.proof;
			html += '</div>';
		}
		$box.html(html);
		if (minWait > 0) {
			startWaitTick();
			scheduleRefresh((minWait + 1) * 1000);
		} else {
			stopWaitTick();
		}
	}

	function startTask($row) {
		if (!$row.length || $row.data('starting')) return;
		var code = $row.attr('data-task-code');
		var $btn = $row.find('.drop-task-start');
		$row.data('starting', 1);
		$btn.prop('disabled', true).text(msg.opening);
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php',
			type: 'POST',
			data: 'action=start_task&task_code=' + encodeURIComponent(code),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { obj = null; }
				$row.data('starting', 0);
				if (!obj || obj.ret != 1) {
					$btn.prop('disabled', false).text(msg.start);
					var mes = (obj && obj.mes) ? obj.mes : msg.startFail;
					if (typeof dropShowAlert === 'function') dropShowAlert(mes, 'error');
					else alert(mes);
					return;
				}
				if (obj.url) {
					window.open(obj.url, '_blank', 'noopener,noreferrer');
				}
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins);
				if (obj.tasks) {
					renderTasks(obj.tasks);
				} else {
					var wait = parseInt(obj.wait_seconds, 10) || 30;
					scheduleRefresh((wait + 1) * 1000);
					startWaitTick();
				}
			},
			error: function() {
				$row.data('starting', 0);
				$btn.prop('disabled', false).text(msg.start);
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.requestFail, 'error');
			}
		});
	}

	function claimTask($row) {
		if (!$row.length || $row.hasClass('is-done') || $row.data('claiming')) return;
		var code = $row.attr('data-task-code');
		var needUser = $row.attr('data-requires-username') === '1';
		var proof = '';
		if (needUser) {
			proof = $.trim($row.find('.drop-task-username').val() || '');
			if (proof.charAt(0) === '@') proof = $.trim(proof.slice(1));
			if (!proof || proof.length > 64 || /[\u0000-\u001F'"\\;`#]|--|\/\*|\*\//.test(proof)) {
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.usernameInvalid, 'error');
				else alert(msg.usernameInvalid);
				return;
			}
		}
		$row.data('claiming', 1);
		$row.find('.drop-task-claim').prop('disabled', true).text('…');
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php',
			type: 'POST',
			data: 'action=claim_task&task_code=' + encodeURIComponent(code) + '&proof_data=' + encodeURIComponent(proof),
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { obj = null; }
				$row.data('claiming', 0);
				if (!obj || obj.ret != 1) {
					$row.find('.drop-task-claim').prop('disabled', false).text(msg.claim);
					var mes = (obj && obj.mes) ? obj.mes : msg.claimFail;
					if (typeof dropShowAlert === 'function') dropShowAlert(mes, 'error');
					else alert(mes);
					if (obj && obj.tasks) renderTasks(obj.tasks);
					return;
				}
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins);
				if (obj.tasks) renderTasks(obj.tasks);
				if (typeof dropShowAlert === 'function') dropShowAlert(obj.mes || msg.claimed, 'success');
			},
			error: function() {
				$row.data('claiming', 0);
				$row.find('.drop-task-claim').prop('disabled', false).text(msg.claim);
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.requestFail, 'error');
			}
		});
	}

	$(document).on('click', '#drop_tasks_list .drop-task-start', function(e) {
		e.preventDefault();
		startTask($(this).closest('.drop-task-row'));
	});

	$(document).on('click', '#drop_tasks_list .drop-task-claim', function(e) {
		e.preventDefault();
		claimTask($(this).closest('.drop-task-row'));
	});

	window.DropRefreshTasksPanel = function() {
		$.ajax({
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php',
			type: 'POST',
			data: 'action=task_list',
			success: function(out) {
				var obj;
				try { obj = JSON.parse(out); } catch (e) { obj = null; }
				if (!obj || obj.ret != 1) return;
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins);
				if (obj.tasks) renderTasks(obj.tasks);
			}
		});
	};

	(function initWaitTimers() {
		var minWait = 0;
		$('#drop_tasks_list .drop-task-row[data-status="started"]').each(function() {
			var w = parseInt($(this).attr('data-wait-remaining'), 10) || 0;
			if (w > 0 && (!minWait || w < minWait)) minWait = w;
		});
		if (minWait > 0) {
			startWaitTick();
			scheduleRefresh((minWait + 1) * 1000);
		}
	})();
})(jQuery);
