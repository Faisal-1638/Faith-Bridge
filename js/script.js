/* Used by inline onclick="goTo('page.html')" in your HTML */
function goTo(page) {
    window.location.href = page;
}

document.addEventListener('DOMContentLoaded', () => {

    /* =====================================================
       MOBILE MENU
       ===================================================== */
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileNav    = document.getElementById('mobileNav');
    const navOverlay   = document.getElementById('navOverlay');

    if (hamburgerBtn && mobileNav && navOverlay) {
        const hamburgerIcon = hamburgerBtn.querySelector('i');

        function setMenu(open) {
            mobileNav.classList.toggle('open', open);
            navOverlay.classList.toggle('active', open);
            hamburgerBtn.setAttribute('aria-expanded', String(open));
            if (hamburgerIcon) {
                hamburgerIcon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
            }
        }

        function toggleMenu() {
            setMenu(!mobileNav.classList.contains('open'));
        }

        hamburgerBtn.setAttribute('aria-expanded', 'false');
        hamburgerBtn.addEventListener('click', toggleMenu);
        navOverlay.addEventListener('click', () => setMenu(false));

        // Close when a link is tapped
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => setMenu(false));
        });

        // Close with the Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setMenu(false);
        });

        // If the screen is resized to desktop while open, reset the menu
        window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
            if (e.matches) setMenu(false);
        });
    }

    /* =====================================================
       THEME TOGGLE (remembers the choice)
       ===================================================== */
    const themeToggleBtn = document.getElementById('themeToggle');

    if (themeToggleBtn) {
        const themeIcon = themeToggleBtn.querySelector('i');

        function applyTheme(theme) {
            if (theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
                if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
            } else {
                document.documentElement.removeAttribute('data-theme');
                if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
            }
        }

        let saved = null;
        try { saved = localStorage.getItem('theme'); } catch (e) {}
        applyTheme(saved);

        themeToggleBtn.addEventListener('click', () => {
            const next = document.documentElement.getAttribute('data-theme') === 'dark'
                ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) {}
        });
    }

    /* =====================================================
       SLIDING REMINDER CARD
       ===================================================== */
    const reminders = [
        {
            tag: "আজকের আয়াত",
            icon: "fa-book-quran",
            text: "নিশ্চয়ই কষ্টের সাথেই স্বস্তি রয়েছে।",
            source: "সূরা আশ-শারহ, ৯৪:৬"
        },
        {
            tag: "আজকের হাদিস",
            icon: "fa-scroll",
            text: "সকল কাজ নিয়তের উপর নির্ভরশীল।",
            source: "সহিহ বুখারি, ১"
        },
        {
            tag: "আজকের দোয়া",
            icon: "fa-hands-praying",
            text: "রব্বি যিদনী ‘ইলমা — হে আমার প্রতিপালক, আমার জ্ঞান বৃদ্ধি করে দিন।",
            source: "সূরা ত্বহা, ২০:১১৪"
        },
        {
            tag: "স্মরণ করুন",
            icon: "fa-star-and-crescent",
            text: "তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শেখে এবং শেখায়।",
            source: "সহিহ বুখারি, ৫০২৭"
        }
    ];

    const INTERVAL = 5000; // 5 seconds (keep in sync with reminderFill in the CSS)
    const track  = document.getElementById("reminderTrack");
    const dotsEl = document.getElementById("reminderDots");
    const bar    = document.getElementById("reminderBar");

    if (track && dotsEl && bar) {
        const n = reminders.length;
        let index = 0, timer = null, busy = false, busyTimer = null;

        const bn = (num) => String(num).padStart(2, "0")
            .replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);

        function slideHTML(r, i) {
            return `
            <div class="reminder-slide">
                <div class="reminder-left">
                    <i class="fa-solid ${r.icon} reminder-icon"></i>
                    <span class="reminder-tag">${r.tag}</span>
                </div>
                <div class="reminder-body">
                    <p class="reminder-text">${r.text}</p>
                    <span class="reminder-source">${r.source}</span>
                </div>
                <div class="reminder-right">
                    <div class="reminder-count">${bn(i + 1)} <small>/ ${bn(n)}</small></div>
                    <button class="reminder-next" type="button">পরবর্তী →</button>
                </div>
            </div>`;
        }

        // All slides + a clone of the first one at the end (seamless loop)
        track.innerHTML = reminders.map(slideHTML).join("") + slideHTML(reminders[0], 0);

        reminders.forEach((_, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.setAttribute("aria-label", "Card " + (i + 1));
            b.addEventListener("click", () => { showSlide(i); restart(); });
            dotsEl.appendChild(b);
        });

        track.querySelectorAll(".reminder-next").forEach(btn =>
            btn.addEventListener("click", () => { next(); restart(); })
        );

        function setDots() {
            [...dotsEl.children].forEach((d, i) => d.classList.toggle("active", i === index % n));
        }

        function move() {
            track.style.transform = `translateX(-${index * 100}%)`;
            setDots();
            bar.classList.remove("run");
            void bar.offsetWidth;
            bar.classList.add("run");
        }

        function unlock() {
            busy = false;
            clearTimeout(busyTimer);
        }

        function showSlide(i) {
            index = i;
            move();
        }

        function next() {
            if (busy) return;
            busy = true;
            // Safety: never stay locked if the transition event doesn't fire
            clearTimeout(busyTimer);
            busyTimer = setTimeout(unlock, 1000);
            index++;
            move();
        }

        // Only react to the track's own slide movement. Hover effects on
        // buttons inside the slides also fire "transitionend" and bubble up.
        track.addEventListener("transitionend", (e) => {
            if (e.target !== track || e.propertyName !== "transform") return;
            if (index === n) {
                // On the clone: silently jump back to the real first slide
                track.classList.add("no-anim");
                index = 0;
                track.style.transform = "translateX(0)";
                void track.offsetWidth;
                track.classList.remove("no-anim");
                setDots();
            }
            unlock();
        });

        function restart() {
            clearInterval(timer);
            timer = setInterval(next, INTERVAL);
        }

        // Pause when the tab is hidden (saves battery on phones)
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                clearInterval(timer);
            } else {
                move();
                restart();
            }
        });

        move();
        restart();
    }
});