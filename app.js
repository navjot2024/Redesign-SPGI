// ===== HERO-PRO BACKGROUND SLIDER =====
(function () {
	const slides = document.querySelectorAll('.hpro-slide');
	const dots   = document.querySelectorAll('#hproIndicators button');
	if (!slides.length) return;

	let current = 0;
	let timer;

	function goTo(idx) {
		slides[current].classList.remove('is-on');
		dots[current]?.classList.remove('is-on');
		current = (idx + slides.length) % slides.length;
		slides[current].classList.add('is-on');
		dots[current]?.classList.add('is-on');
	}

	function start() {
		clearInterval(timer);
		timer = setInterval(() => goTo(current + 1), 5500);
	}

	dots.forEach((btn) => {
		btn.addEventListener('click', () => {
			goTo(Number(btn.dataset.i));
			start();
		});
	});

	start();
})();

// ===== MAIN APP =====
const pageName = document.body.dataset.page;

// ---- Navbar scroll-shrink ----
(function () {
	const header = document.querySelector('.site-header');
	if (!header) return;
	const THRESHOLD = 60;
	function onScroll() {
		header.classList.toggle('scrolled', window.scrollY > THRESHOLD);
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll(); // run once on load
})();

document.querySelectorAll("[data-nav]").forEach((link) => {
	if (link.dataset.nav === pageName) {
		link.classList.add("active");
		link.setAttribute("aria-current", "page");
	}
});

const revealItems = [
	...document.querySelectorAll(".reveal"),
	...document.querySelectorAll(".stagger > *")
];

const revealObserver = new IntersectionObserver((entries) => {
	entries.forEach((entry) => {
		if (entry.isIntersecting) {
			entry.target.classList.add("is-visible");
			revealObserver.unobserve(entry.target);
		}
	});
}, { threshold: 0.16 });

revealItems.forEach((item, index) => {
	item.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
	revealObserver.observe(item);
});

const counterObserver = new IntersectionObserver((entries) => {
	entries.forEach((entry) => {
		if (!entry.isIntersecting) return;

		const counter = entry.target;
		const target = Number(counter.dataset.counter || 0);
		const duration = 1200;
		const start = performance.now();

		const tick = (now) => {
			const progress = Math.min((now - start) / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3);
			counter.textContent = `${Math.floor(target * eased)}+`;
			if (progress < 1) requestAnimationFrame(tick);
		};

		requestAnimationFrame(tick);
		counterObserver.unobserve(counter);
	});
}, { threshold: 0.5 });

document.querySelectorAll("[data-counter]").forEach((counter) => {
	counterObserver.observe(counter);
});

const parallaxTarget = document.querySelector("[data-parallax]");
if (parallaxTarget) {
	window.addEventListener("pointermove", (event) => {
		const x = (event.clientX / window.innerWidth - 0.5) * 18;
		const y = (event.clientY / window.innerHeight - 0.5) * 18;
		parallaxTarget.style.transform = `translate3d(${x}px, ${y}px, 0)`;
	});
}

document.querySelectorAll("[data-slider]").forEach((slider) => {
	const isBackgroundSlider = slider.hasAttribute("data-background-slider");
	const track = isBackgroundSlider ? slider.querySelector(":scope > [data-slider-track]") : slider.querySelector("[data-slider-track]");
	const slides = track ? [...track.querySelectorAll(".slider-slide")] : [];
	const dotsWrap = isBackgroundSlider ? null : slider.querySelector(".slider-dots");
	const progress = isBackgroundSlider ? null : slider.querySelector(".slider-progress span");
	let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
	let timer;

	if (!slides.length) return;

	const dots = slides.map((_, index) => {
		const dot = document.createElement("button");
		dot.type = "button";
		dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
		if (index === current) dot.classList.add("is-active");
		dot.addEventListener("click", () => {
			show(index);
			restart();
		});
		dotsWrap?.appendChild(dot);
		return dot;
	});

	const show = (next) => {
		current = (next + slides.length) % slides.length;
		slides.forEach((slide, index) => {
			const active = index === current;
			slide.classList.toggle("is-active", active);
			slide.setAttribute("aria-hidden", active ? "false" : "true");
		});
		dots.forEach((dot, index) => {
			const active = index === current;
			dot.classList.toggle("is-active", active);
			dot.setAttribute("aria-current", active ? "true" : "false");
		});
		if (progress) {
			progress.classList.remove("is-running");
			void progress.offsetWidth;
			progress.classList.add("is-running");
		}
	};

	show(current);

	const restart = () => {
		clearInterval(timer);
		timer = setInterval(() => show(current + 1), 4500);
		if (progress) {
			progress.classList.remove("is-running");
			void progress.offsetWidth;
			progress.classList.add("is-running");
		}
	};

	if (!isBackgroundSlider) {
		slider.querySelectorAll("[data-slide]").forEach((button) => {
			button.addEventListener("click", () => {
				show(current + (button.dataset.slide === "next" ? 1 : -1));
				restart();
			});
		});

		slider.addEventListener("mouseenter", () => clearInterval(timer));
		slider.addEventListener("mouseleave", restart);
		slider.addEventListener("keydown", (event) => {
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
			show(current + (event.key === "ArrowRight" ? 1 : -1));
			restart();
		});
		slider.tabIndex = slider.tabIndex < 0 ? 0 : slider.tabIndex;
	}
	restart();
});

document.querySelectorAll('a[href$=".html"]').forEach((link) => {
	link.addEventListener("click", (event) => {
		const url = new URL(link.href);
		if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

		event.preventDefault();
		document.querySelector(".page-transition")?.classList.add("leaving");
		setTimeout(() => {
			window.location.href = link.href;
		}, 180);
	});
});

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
	const status = contactForm.querySelector(".form-status");

	contactForm.addEventListener("submit", (event) => {
		event.preventDefault();
		let valid = true;

		contactForm.querySelectorAll(".field").forEach((field) => {
			const input = field.querySelector("input, textarea");
			const hasValue = input.value.trim().length > 0;
			const emailOk = input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
			const fieldValid = hasValue && emailOk;
			field.classList.toggle("is-error", !fieldValid);
			valid = valid && fieldValid;
		});

		if (!valid) {
			status.textContent = "Please complete all fields correctly.";
			status.style.color = "#c62828";
			return;
		}

		status.textContent = "Thank you. Your inquiry is ready to send.";
		status.style.color = "#2E7D32";
		contactForm.reset();
	});
}

const miniQuoteForm = document.querySelector("[data-mini-form]");
if (miniQuoteForm) {
	const status = miniQuoteForm.querySelector(".mini-status");

	miniQuoteForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const fields = [...miniQuoteForm.querySelectorAll("input, select")];
		const valid = fields.every((field) => {
			const isValid = field.value.trim() && (field.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
			field.classList.toggle("is-error", !isValid);
			return isValid;
		});

		if (!valid) {
			status.textContent = "Please complete the quote form.";
			return;
		}

		status.textContent = "Thank you. Your inquiry is ready to send.";
		miniQuoteForm.reset();
	});
}

// ===== CAREERS APPLICATION MODAL =====
window.openApplicationModal = function(jobTitle) {
	const modal = document.getElementById('applicationModal');
	const titleInput = document.getElementById('jobTitleInput');
	const modalTitle = document.getElementById('modalTitle');
	if (modal && titleInput && modalTitle) {
		titleInput.value = jobTitle;
		modalTitle.textContent = `Apply for ${jobTitle}`;
		modal.showModal();
		document.body.style.overflow = 'hidden'; // Prevent scrolling behind modal
	}
};

window.closeApplicationModal = function() {
	const modal = document.getElementById('applicationModal');
	if (modal) {
		modal.close();
		document.body.style.overflow = '';
	}
};

// Close modal when clicking on the backdrop
const appModal = document.getElementById('applicationModal');
if (appModal) {
	appModal.addEventListener('click', (e) => {
		if (e.target === appModal) {
			window.closeApplicationModal();
		}
	});
}

window.submitApplication = function(event) {
	event.preventDefault();
	const form = event.target;
	const submitBtn = form.querySelector('.submit-btn');
	
	if (!form.checkValidity()) {
		form.reportValidity();
		return;
	}

	submitBtn.textContent = 'Submitting...';
	submitBtn.disabled = true;

	setTimeout(() => {
		alert('Thank you for applying! We will review your application soon.');
		window.closeApplicationModal();
		form.reset();
		submitBtn.textContent = 'Submit Application';
		submitBtn.disabled = false;
	}, 1500);
};
