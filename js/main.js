
// trocar cor do botão de filtro ao clicar
document.addEventListener('DOMContentLoaded', () => {
	const filters = document.querySelectorAll('.button-filter-default');
	if (!filters || filters.length === 0) return;

	filters.forEach((btn) => {
		btn.addEventListener('click', () => {
			filters.forEach((b) => b.classList.remove('button-filter-selected'));
			btn.classList.add('button-filter-selected');
		});

		btn.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				btn.click();
			}
		});
	});
	
	// --- Prevent page scroll when any dialog is open ---
	const body = document.body;
	let lockedScroll = false;
	let savedScrollY = 0;

	function lockBodyScroll() {
		if (lockedScroll) return;
		savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
		body.style.position = 'fixed';
		body.style.top = `-${savedScrollY}px`;
		body.style.left = '0';
		body.style.right = '0';
		body.classList.add('dialog-open');
		lockedScroll = true;
	}

	function unlockBodyScroll() {
		if (!lockedScroll) return;
		body.classList.remove('dialog-open');
		body.style.position = '';
		body.style.top = '';
		body.style.left = '';
		body.style.right = '';
		lockedScroll = false;
		window.scrollTo(0, savedScrollY);
	}

	function updateBodyDialogState() {
		const anyOpen = Array.from(document.querySelectorAll('dialog')).some(d => d.hasAttribute('open'));
		if (anyOpen) lockBodyScroll();
		else unlockBodyScroll();
	}
	
	// Initial check in case a dialog is already open
	updateBodyDialogState();
	
	// Observe changes to dialog 'open' attribute and DOM additions/removals
	const observer = new MutationObserver((mutations) => {
		let changed = false;
		for (const m of mutations) {
			if (m.type === 'attributes' && m.target.tagName === 'DIALOG' && m.attributeName === 'open') {
				changed = true;
				break;
			}
			if (m.type === 'childList') {
				changed = true;
				break;
			}
		}
		if (changed) updateBodyDialogState();
	});
	
	observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['open'], childList: true });
	
	// Listen for native dialog close to update state immediately
	document.addEventListener('close', (e) => {
		if (e.target && e.target.tagName === 'DIALOG') updateBodyDialogState();
	}, true);
});

