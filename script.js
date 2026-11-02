const links = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

function showPage(id) {
	const target = id ? document.getElementById(id) : null;
	if (!target || !target.classList.contains("page")) return false;

	pages.forEach((page) => page.classList.toggle("active", page === target));
	links.forEach((link) => {
		link.classList.toggle("active", link.dataset.target === target.id);
	});

	return true;
}

function syncFromHash() {
	if (!showPage(window.location.hash.slice(1))) {
		showPage("page-home");
	}
}

window.addEventListener("hashchange", syncFromHash);
window.addEventListener("popstate", syncFromHash);

syncFromHash();
