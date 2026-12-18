
document.addEventListener('DOMContentLoaded', () => {
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileNav = document.getElementById('mobileNav');
    const navOverlay = document.getElementById('navOverlay');
    const hamburgerIcon = hamburgerBtn.querySelector('i');

    function toggleMenu() {
        const isOpen = mobileNav.classList.toggle('open');
        navOverlay.classList.toggle('active', isOpen);
        
        // Swap hamburger and close (X) icons
        if (isOpen) {
            hamburgerIcon.className = 'fa-solid fa-xmark';
        } else {
            hamburgerIcon.className = 'fa-solid fa-bars';
        }
    }

    hamburgerBtn.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', toggleMenu);

    // Auto-close menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (mobileNav.classList.contains('open')) {
                toggleMenu();
            }
        });
    });
});

function goTo(page) {
    window.location.href = page;
}

// <!-- Theme Toggle JavaScript -->
    const themeToggleBtn = document.getElementById('themeToggle');
        const themeIcon = themeToggleBtn.querySelector('i');

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                themeIcon.className = 'fa-solid fa-moon';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                themeIcon.className = 'fa-solid fa-sun';
            }
        });

        // ====== Sliding Reminder Card ======
// ====== Sliding Reminder Card ======
// Add your own cards here. Icons: any FontAwesome class.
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

(function () {
    const INTERVAL = 5000; // 10 seconds
    const track  = document.getElementById("reminderTrack");
    const dotsEl = document.getElementById("reminderDots");
    const bar    = document.getElementById("reminderBar");
    if (!track) return;

    const n = reminders.length;
    let index = 0, timer, busy = false;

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
        b.setAttribute("aria-label", "Card " + (i + 1));
        b.addEventListener("click", () => { goTo(i); restart(); });
        dotsEl.appendChild(b);
    });

    // "Next" buttons inside every slide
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

    function goTo(i) { index = i; move(); }

    function next() {
        if (busy) return;
        busy = true;
        index++;
        move();
    }

    // After sliding onto the clone, silently jump back to the real first slide
    track.addEventListener("transitionend", () => {
        if (index === n) {
            track.classList.add("no-anim");
            index = 0;
            track.style.transform = "translateX(0)";
            void track.offsetWidth;
            track.classList.remove("no-anim");
            setDots();
        }
        busy = false;
    });

    function restart() {
        clearInterval(timer);
        timer = setInterval(next, INTERVAL);
    }

    move();
    restart();
})();