document.addEventListener("DOMContentLoaded", () => {

  /* ================= LOADING ================= */

  const loader = document.getElementById("loader");

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hidden");
    }, 900);
  });


  /* ================= NAVBAR ================= */

  const navbar = document.getElementById("navbar");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  });


  /* ================= MOBILE MENU ================= */

  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    document.body.classList.toggle("no-scroll");
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      document.body.classList.remove("no-scroll");
    });
  });


  /* ================= SCROLL REVEAL ================= */

  const revealElements = document.querySelectorAll(".reveal");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => revealObserver.observe(element));


  /* ================= STAT COUNTERS ================= */

  const counters = document.querySelectorAll("[data-target]");

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {

      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.target);
      const duration = 1800;
      const startTime = performance.now();

      function updateCounter(time) {
        const progress = Math.min((time - startTime) / duration, 1);
        const value = Math.floor(progress * target);

        element.textContent = value;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          element.textContent = target;
        }
      }

      requestAnimationFrame(updateCounter);
      counterObserver.unobserve(element);

    });
  }, { threshold: 0.6 });

  counters.forEach(counter => counterObserver.observe(counter));


  /* ================= PROJECT FILTERS ================= */

  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project-card");

  filters.forEach(filter => {
    filter.addEventListener("click", () => {

      filters.forEach(item => item.classList.remove("active"));
      filter.classList.add("active");

      const category = filter.dataset.filter;

      projects.forEach(project => {
        const shouldShow =
          category === "all" ||
          project.dataset.category === category;

        project.classList.toggle("hidden", !shouldShow);
      });

    });
  });


  /* ================= PROJECT MODAL ================= */

  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalClose = document.getElementById("modalClose");
  const modalBackdrop = document.getElementById("modalBackdrop");

  document.querySelectorAll(".project-open").forEach(button => {
    button.addEventListener("click", () => {

      modalTitle.textContent = button.dataset.title;
      modalDescription.textContent = button.dataset.description;

      modal.classList.add("show");
      document.body.classList.add("no-scroll");
    });
  });

  function closeModal() {
    modal.classList.remove("show");
    document.body.classList.remove("no-scroll");
  }

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);


  /* ================= SAVED PROJECTS ================= */

  const savedButtons = document.querySelectorAll(".save-project");
  const savedCount = document.getElementById("savedCount");
  const savedPanel = document.getElementById("savedPanel");
  const savedBtn = document.getElementById("savedBtn");
  const closeSaved = document.getElementById("closeSaved");
  const savedList = document.getElementById("savedList");

  let savedProjects = JSON.parse(localStorage.getItem("atelierSaved")) || [];

  function updateSavedUI() {
    savedCount.textContent = savedProjects.length;

    if (savedProjects.length === 0) {
      savedList.innerHTML = "<p>No projects saved yet.</p>";
    } else {
      savedList.innerHTML = savedProjects.map(project => `
        <div class="saved-item">
          <span>${project}</span>
          <button data-remove="${project}">Remove</button>
        </div>
      `).join("");

      document.querySelectorAll("[data-remove]").forEach(button => {
        button.addEventListener("click", () => {
          savedProjects = savedProjects.filter(
            project => project !== button.dataset.remove
          );

          localStorage.setItem(
            "atelierSaved",
            JSON.stringify(savedProjects)
          );

          updateSavedUI();
          updateHeartButtons();
        });
      });
    }
  }

  function updateHeartButtons() {
    savedButtons.forEach(button => {
      const isSaved = savedProjects.includes(button.dataset.project);

      button.classList.toggle("saved", isSaved);
      button.textContent = isSaved ? "♥" : "♡";
    });
  }

  savedButtons.forEach(button => {
    button.addEventListener("click", () => {

      const projectName = button.dataset.project;

      if (savedProjects.includes(projectName)) {
        savedProjects = savedProjects.filter(
          project => project !== projectName
        );
      } else {
        savedProjects.push(projectName);
      }

      localStorage.setItem(
        "atelierSaved",
        JSON.stringify(savedProjects)
      );

      updateSavedUI();
      updateHeartButtons();
    });
  });

  savedBtn.addEventListener("click", () => {
    savedPanel.classList.add("open");
  });

  closeSaved.addEventListener("click", () => {
    savedPanel.classList.remove("open");
  });

  updateSavedUI();
  updateHeartButtons();


  /* ================= BEFORE / AFTER ================= */

  const beforeAfter = document.getElementById("beforeAfter");
  const beforeWrap = document.getElementById("beforeWrap");
  const compareLine = document.getElementById("compareLine");

  function updateComparison(clientX) {
    const rect = beforeAfter.getBoundingClientRect();

    let position = clientX - rect.left;
    position = Math.max(0, Math.min(position, rect.width));

    const percentage = (position / rect.width) * 100;

    beforeWrap.style.width = `${percentage}%`;
    compareLine.style.left = `${percentage}%`;
  }

  let isDragging = false;

  beforeAfter.addEventListener("mousedown", (event) => {
    isDragging = true;
    updateComparison(event.clientX);
  });

  window.addEventListener("mousemove", (event) => {
    if (isDragging) {
      updateComparison(event.clientX);
    }
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  beforeAfter.addEventListener("touchstart", (event) => {
    updateComparison(event.touches[0].clientX);
  }, { passive: true });

  beforeAfter.addEventListener("touchmove", (event) => {
    updateComparison(event.touches[0].clientX);
  }, { passive: true });


  /* ================= STYLE QUIZ ================= */

  const quizContent = document.getElementById("quizContent");

  const quizQuestions = [
    {
      question: "How do you want your home to feel?",
      options: [
        ["Calm and minimal", "minimal"],
        ["Rich and expressive", "luxury"],
        ["Warm and natural", "organic"],
        ["Unexpected and creative", "creative"]
      ]
    },
    {
      question: "Choose a material that speaks to you.",
      options: [
        ["Natural stone", "minimal"],
        ["Velvet and brass", "luxury"],
        ["Wood and linen", "organic"],
        ["Mixed materials", "creative"]
      ]
    },
    {
      question: "Your ideal room is...",
      options: [
        ["Quiet and balanced", "minimal"],
        ["Dramatic and refined", "luxury"],
        ["Soft and connected to nature", "organic"],
        ["Full of personality", "creative"]
      ]
    }
  ];

  let questionIndex = 0;
  const scores = {
    minimal: 0,
    luxury: 0,
    organic: 0,
    creative: 0
  };

  function renderQuestion() {
    const question = quizQuestions[questionIndex];

    quizContent.innerHTML = `
      <span class="quiz-progress">
        QUESTION ${questionIndex + 1} OF ${quizQuestions.length}
      </span>

      <h3>${question.question}</h3>

      <div class="quiz-options">
        ${question.options.map(([text, value]) => `
          <button data-value="${value}">${text}</button>
        `).join("")}
      </div>
    `;

    quizContent.querySelectorAll(".quiz-options button").forEach(button => {
      button.addEventListener("click", () => {
        scores[button.dataset.value]++;
        questionIndex++;

        if (questionIndex < quizQuestions.length) {
          renderQuestion();
        } else {
          showQuizResult();
        }
      });
    });
  }

  function showQuizResult() {
    const result = Object.keys(scores).reduce((a, b) =>
      scores[a] >= scores[b] ? a : b
    );

    const results = {
      minimal: ["Modern Minimalist", "You appreciate clarity, balance and spaces where every object has a reason to exist."],
      luxury: ["Contemporary Luxury", "You are drawn to rich materials, strong details and spaces with a sense of occasion."],
      organic: ["Organic Modern", "Natural textures, warm tones and a connection to the outside world feel most like home to you."],
      creative: ["Creative Eclectic", "You like personality, unexpected combinations and interiors that tell an individual story."]
    };

    quizContent.innerHTML = `
      <span class="quiz-progress">YOUR DESIGN LANGUAGE</span>
      <div class="quiz-result">${results[result][0]}</div>
      <p style="line-height:1.8;color:#716e68;">
        ${results[result][1]}
      </p>
      <br>
      <button class="outline-btn" id="restartQuiz">
        Try Again →
      </button>
    `;

    document.getElementById("restartQuiz").addEventListener("click", () => {
      questionIndex = 0;

      Object.keys(scores).forEach(key => {
        scores[key] = 0;
      });

      renderQuestion();
    });
  }

  renderQuestion();


  /* ================= TESTIMONIAL SLIDER ================= */

  const testimonials = [
    {
      text: "They didn't just design a room. They created a completely different way of experiencing home.",
      name: "— Evelyn & Marcus"
    },
    {
      text: "Every detail felt intentional, but nothing felt forced. The final space simply felt like us.",
      name: "— Olivia R."
    },
    {
      text: "The entire concept turned an ordinary apartment into a place we genuinely look forward to coming home to.",
      name: "— Daniel K."
    }
  ];

  let testimonialIndex = 0;

  const testimonialText = document.getElementById("testimonialText");
  const testimonialName = document.getElementById("testimonialName");

  function renderTestimonial() {
    testimonialText.style.opacity = 0;
    testimonialName.style.opacity = 0;

    setTimeout(() => {
      testimonialText.textContent = testimonials[testimonialIndex].text;
      testimonialName.textContent = testimonials[testimonialIndex].name;

      testimonialText.style.opacity = 1;
      testimonialName.style.opacity = 1;
    }, 180);
  }

  document.getElementById("nextTestimonial").addEventListener("click", () => {
    testimonialIndex =
      (testimonialIndex + 1) % testimonials.length;

    renderTestimonial();
  });

  document.getElementById("prevTestimonial").addEventListener("click", () => {
    testimonialIndex =
      (testimonialIndex - 1 + testimonials.length) % testimonials.length;

    renderTestimonial();
  });


  /* ================= CONTACT FORM ================= */

  const contactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const name = document.getElementById("name").value.trim();

    formMessage.textContent =
      `Thank you, ${name}! This is a portfolio demonstration, so your message was not sent to a real company.`;

    formMessage.classList.add("show");

    contactForm.reset();

    setTimeout(() => {
      formMessage.classList.remove("show");
    }, 7000);
  });


  /* ================= ESCAPE KEY ================= */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      savedPanel.classList.remove("open");
    }
  });

});