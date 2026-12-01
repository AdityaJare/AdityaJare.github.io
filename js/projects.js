/**
 * Projects engine: loads data/projects.json, renders Home showcase & Projects grid,
 * powers category filters, the FYP screenshot carousel, and accessible detail modal.
 */
(function () {
  'use strict';

  let allProjects = [];
  let currentFilter = 'All';
  let lastFocusedElement = null;

  let fypSliderInterval = null;
  let fypCurrentSlide = 0;
  const FYP_SLIDE_INTERVAL_MS = 4000;

  async function loadProjects() {
    try {
      const response = await fetch('data/projects.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      allProjects = await response.json();

      const featuredLead = document.getElementById('featured-lead-project');
      const featuredContainer = document.getElementById('featured-projects-grid');
      const allProjectsContainer = document.getElementById('all-projects-grid');

      if (featuredLead && featuredContainer) {
        renderHomeProjects(featuredLead, featuredContainer);
      }

      if (allProjectsContainer) {
        initProjectFilters();
        renderFilteredProjects(allProjectsContainer, currentFilter);
      }

      initFYPSlider();
      initProjectModal();

      const fypShowcase = document.getElementById('final-year-project');
      if (fypShowcase) {
        bindCardEvents(fypShowcase);
      }
    } catch (error) {
      console.error('Error loading projects data:', error);
      showErrorMessage();
    }
  }

  function showErrorMessage() {
    const containers = [
      document.getElementById('featured-projects-grid'),
      document.getElementById('all-projects-grid')
    ];
    containers.forEach((container) => {
      if (container) {
        container.innerHTML = `
          <div class="empty-state-card">
            <p><strong>Unable to load projects right now.</strong></p>
            <p>Please check local file permissions or serve via a web server.</p>
          </div>
        `;
      }
    });
  }

  function getStatusBadgeClass(status) {
    const lower = (status || '').toLowerCase();
    if (lower.includes('deployed')) return 'badge--deployed';
    if (lower.includes('progress')) return 'badge--progress';
    return 'badge--notebook';
  }

  function renderHomeProjects(leadContainer, gridContainer) {
    const flagship = allProjects.find((p) => p.id === 'jury-ai') || allProjects[0];
    const curatedIds = [
      'finpulse',
      'intent-detection-distilbert',
      'crop-recommendation',
      'diabetes-risk-prediction'
    ];
    const curated = curatedIds
      .map((id) => allProjects.find((p) => p.id === id))
      .filter(Boolean);

    if (flagship) {
      leadContainer.innerHTML = createHomeLeadHTML(flagship);
      bindCardEvents(leadContainer);
    }

    gridContainer.innerHTML = curated.map((p) => createProjectCardHTML(p)).join('');
    bindCardEvents(gridContainer);
  }

  function createHomeLeadHTML(project) {
    const statusClass = getStatusBadgeClass(project.status);
    const thumbSrc = project.image || (project.gallery && project.gallery[0] ? project.gallery[0].image : '');
    const tagsHTML = (project.categoryTags || [])
      .map((t) => `<span class="badge ${t === 'Final Year Project' ? 'badge--capstone' : 'badge--tag'}">${escapeHtml(t)}</span>`)
      .join('');

    const demoHTML = project.hasDemo && project.liveDemoUrl && project.liveDemoUrl !== '[Add URL]'
      ? `<a href="${escapeHtml(project.liveDemoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          Live App
        </a>`
      : '';

    const repoHTML = project.githubUrl && project.githubUrl !== '[Add URL]'
      ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">GitHub</a>`
      : '';

    return `
      <article class="featured-lead" data-project-id="${escapeHtml(project.id)}">
        <div class="featured-lead__media">
          <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(project.title)} interface screenshot" width="1280" height="608" loading="lazy">
        </div>
        <div class="featured-lead__body">
          <div>
            <div class="featured-lead__meta">
              <span class="badge ${statusClass}">${escapeHtml(project.status)}</span>
              ${tagsHTML}
            </div>
            <h3 class="featured-lead__title">${escapeHtml(project.title)}</h3>
            <p class="project-card__summary">${escapeHtml(project.summary)}</p>
          </div>
          <div class="featured-lead__results">
            <strong>Measured outcome:</strong> ${escapeHtml(project.keyResults)}
          </div>
          <div class="project-card__footer">
            ${demoHTML}
            ${repoHTML}
            <button type="button" class="btn btn--ghost btn--sm view-details-trigger" data-project-id="${escapeHtml(project.id)}">
              Case Study
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function createProjectCardHTML(project) {
    const statusClass = getStatusBadgeClass(project.status);
    const thumbSrc = project.image || (project.gallery && project.gallery[0] && project.gallery[0].image ? project.gallery[0].image : '');
    const tagsHTML = (project.categoryTags || [])
      .map((t) => `<span class="badge ${t === 'Final Year Project' ? 'badge--capstone' : 'badge--tag'}">${escapeHtml(t)}</span>`)
      .join('');

    const demoHTML = (project.hasDemo && project.liveDemoUrl && project.liveDemoUrl !== '[Add URL]')
      ? `<a href="${escapeHtml(project.liveDemoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm" aria-label="Live demo for ${escapeHtml(project.title)}">Live Demo</a>`
      : `<span class="badge badge--tag">Demo coming soon</span>`;

    const repoHTML = (project.githubUrl && project.githubUrl !== '[Add URL]')
      ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm" aria-label="GitHub repository for ${escapeHtml(project.title)}">GitHub</a>`
      : '';

    return `
      <article class="project-card" data-project-id="${escapeHtml(project.id)}">
        <div>
          ${thumbSrc ? `
            <div class="project-card__thumb">
              <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(project.title)} screenshot" width="960" height="600" loading="lazy">
            </div>
          ` : ''}
          <div class="project-card__top">
            <span class="badge ${statusClass}">${escapeHtml(project.status)}</span>
            <button type="button" class="btn btn--ghost btn--sm view-details-trigger" data-project-id="${escapeHtml(project.id)}" aria-label="View details for ${escapeHtml(project.title)}">
              Details
            </button>
          </div>
          <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
          <div class="project-card__tags">${tagsHTML}</div>
          <p class="project-card__summary">${escapeHtml(project.summary)}</p>
        </div>
        <div class="project-card__footer">
          ${demoHTML}
          ${repoHTML}
        </div>
      </article>
    `;
  }

  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const container = document.getElementById('all-projects-grid');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        currentFilter = btn.getAttribute('data-filter') || 'All';
        renderFilteredProjects(container, currentFilter);
      });
    });
  }

  function renderFilteredProjects(container, filter) {
    let filtered = allProjects;
    if (filter !== 'All') {
      filtered = allProjects.filter((p) => p.categoryTags && p.categoryTags.includes(filter));
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card">
          <h3>No projects found</h3>
          <p>There are no projects currently tagged under "${escapeHtml(filter)}".</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map((p) => createProjectCardHTML(p)).join('');
    bindCardEvents(container);
  }

  function bindCardEvents(container) {
    container.querySelectorAll('.view-details-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProjectModal(btn.getAttribute('data-project-id'), btn);
      });
    });
  }

  // =========================================================================
  // FYP AUTO-SLIDER
  // =========================================================================
  function initFYPSlider() {
    const track = document.getElementById('fyp-slides-track');
    const dotsContainer = document.getElementById('fyp-slider-dots');
    const counter = document.getElementById('fyp-slide-counter');
    const prevBtn = document.getElementById('fyp-prev-btn');
    const nextBtn = document.getElementById('fyp-next-btn');
    const sliderWrapper = document.getElementById('fyp-slider');

    if (!track || !dotsContainer) return;

    const juryAiProject = allProjects.find((p) => p.id === 'jury-ai');
    if (!juryAiProject || !juryAiProject.gallery || juryAiProject.gallery.length === 0) return;

    const slides = juryAiProject.gallery;

    track.innerHTML = slides.map((slide, idx) => `
      <div class="fyp-slide${idx === 0 ? ' active' : ''}" data-slide-index="${idx}">
        <img src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.caption)}" class="fyp-slide-img" width="1280" height="720" loading="${idx === 0 ? 'eager' : 'lazy'}">
        <div class="fyp-slide-caption">
          <p class="fyp-slide-title">${escapeHtml(slide.caption)}</p>
        </div>
      </div>
    `).join('');

    dotsContainer.innerHTML = slides.map((_, idx) => `
      <button type="button" class="fyp-dot${idx === 0 ? ' active' : ''}" data-dot-index="${idx}" aria-label="Go to slide ${idx + 1}" role="tab" aria-selected="${idx === 0}"></button>
    `).join('');

    function updateCounter() {
      if (counter) {
        const current = String(fypCurrentSlide + 1).padStart(2, '0');
        const total = String(slides.length).padStart(2, '0');
        counter.textContent = `${current} / ${total}`;
      }
    }

    function goToSlide(index) {
      const allSlides = track.querySelectorAll('.fyp-slide');
      const allDots = dotsContainer.querySelectorAll('.fyp-dot');

      allSlides.forEach((s) => s.classList.remove('active'));
      allDots.forEach((d) => {
        d.classList.remove('active');
        d.setAttribute('aria-selected', 'false');
      });

      fypCurrentSlide = ((index % slides.length) + slides.length) % slides.length;
      allSlides[fypCurrentSlide].classList.add('active');
      allDots[fypCurrentSlide].classList.add('active');
      allDots[fypCurrentSlide].setAttribute('aria-selected', 'true');
      updateCounter();
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function startAutoSlide() {
      stopAutoSlide();
      if (reducedMotion.matches) return;
      fypSliderInterval = setInterval(() => {
        goToSlide(fypCurrentSlide + 1);
      }, FYP_SLIDE_INTERVAL_MS);
    }

    function stopAutoSlide() {
      if (fypSliderInterval) {
        clearInterval(fypSliderInterval);
        fypSliderInterval = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(fypCurrentSlide - 1);
        startAutoSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(fypCurrentSlide + 1);
        startAutoSlide();
      });
    }

    dotsContainer.querySelectorAll('.fyp-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-dot-index'), 10);
        goToSlide(idx);
        startAutoSlide();
      });
    });

    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', stopAutoSlide);
      sliderWrapper.addEventListener('mouseleave', startAutoSlide);
      sliderWrapper.addEventListener('focusin', stopAutoSlide);
      sliderWrapper.addEventListener('focusout', startAutoSlide);

      sliderWrapper.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(fypCurrentSlide - 1);
          startAutoSlide();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(fypCurrentSlide + 1);
          startAutoSlide();
        }
      });

      let touchStartX = 0;
      sliderWrapper.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoSlide();
      }, { passive: true });

      sliderWrapper.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) {
          goToSlide(diff > 0 ? fypCurrentSlide + 1 : fypCurrentSlide - 1);
        }
        startAutoSlide();
      }, { passive: true });
    }

    startAutoSlide();
    reducedMotion.addEventListener('change', (e) => {
      if (e.matches) {
        stopAutoSlide();
      } else {
        startAutoSlide();
      }
    });

    updateCounter();
  }

  // =========================================================================
  // MODAL ENGINE
  // =========================================================================
  function initProjectModal() {
    let modalOverlay = document.getElementById('project-detail-modal');
    if (modalOverlay) return;

    modalOverlay = document.createElement('div');
    modalOverlay.id = 'project-detail-modal';
    modalOverlay.className = 'modal-overlay';
    modalOverlay.setAttribute('role', 'dialog');
    modalOverlay.setAttribute('aria-modal', 'true');
    modalOverlay.setAttribute('aria-hidden', 'true');
    modalOverlay.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <span id="modal-status-badge" class="badge badge--deployed">Deployed</span>
            <h3 id="modal-project-title">Project Title</h3>
            <div id="modal-project-tags" class="project-card__tags"></div>
          </div>
          <button type="button" id="modal-close-btn" class="modal-close-btn" aria-label="Close project details modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body" id="modal-body-content"></div>
        <div class="modal-footer" id="modal-footer-actions"></div>
      </div>
    `;
    document.body.appendChild(modalOverlay);

    modalOverlay.querySelector('#modal-close-btn').addEventListener('click', closeProjectModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeProjectModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modalOverlay.classList.contains('active')) return;
      if (e.key === 'Escape') {
        closeProjectModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = modalOverlay.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  function openProjectModal(projectId, triggerElem) {
    const project = allProjects.find((p) => p.id === projectId);
    if (!project) return;

    lastFocusedElement = triggerElem;
    const modalOverlay = document.getElementById('project-detail-modal');
    if (!modalOverlay) return;

    modalOverlay.setAttribute('aria-labelledby', 'modal-project-title');
    document.getElementById('modal-project-title').textContent = project.title;

    const statusBadge = document.getElementById('modal-status-badge');
    statusBadge.textContent = project.status;
    statusBadge.className = 'badge ' + getStatusBadgeClass(project.status);

    document.getElementById('modal-project-tags').innerHTML = (project.categoryTags || [])
      .map((t) => `<span class="badge badge--tag">${escapeHtml(t)}</span>`)
      .join('');

    const techPills = (project.technologies || [])
      .map((tech) => `<span class="badge badge--tag">${escapeHtml(tech)}</span>`)
      .join(' ');

    let galleryContent = '';
    if (project.gallery && project.gallery.length > 0) {
      const hasRealImages = project.gallery.some((g) => g.image);
      if (hasRealImages) {
        const items = project.gallery.slice(0, 4).map((g) => {
          if (g.image) {
            return `
              <div class="modal-gallery-item">
                <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.caption)}" class="modal-gallery-img" loading="lazy">
                <p class="modal-gallery-caption">${escapeHtml(g.caption)}</p>
              </div>
            `;
          }
          return `
            <div class="modal-gallery-box">
              <p><strong>${escapeHtml(g.caption)}</strong></p>
              <p class="text-muted">${escapeHtml(g.placeholderText || '')}</p>
            </div>
          `;
        }).join('');
        const remaining = project.gallery.length - 4;
        galleryContent = items + (remaining > 0 ? `<p class="text-muted">+ ${remaining} more screenshot${remaining > 1 ? 's' : ''} in project showcase.</p>` : '');
      } else {
        galleryContent = project.gallery.map((g) => `
          <div class="modal-gallery-box">
            <p><strong>${escapeHtml(g.caption)}</strong></p>
            <p class="text-muted">${escapeHtml(g.placeholderText || '')}</p>
          </div>
        `).join('');
      }
    }

    document.getElementById('modal-body-content').innerHTML = `
      <div class="modal-section">
        <h4 class="modal-section-title">Executive Summary &amp; Objective</h4>
        <p>${escapeHtml(project.summary)}</p>
        <p><strong>Problem:</strong> ${escapeHtml(project.problem)}</p>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">Dataset &amp; Methodology</h4>
        <p><strong>Dataset:</strong> ${escapeHtml(project.dataset)}</p>
        <p><strong>Methodology:</strong> ${escapeHtml(project.methodology)}</p>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">Key Results &amp; Quantitative Metrics</h4>
        <div class="modal-results-box">${escapeHtml(project.keyResults)}</div>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">Technologies &amp; Architecture</h4>
        <div class="modal-tech-list">${techPills}</div>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">My Role &amp; Contributions</h4>
        <p>${escapeHtml(project.role)}</p>
      </div>
      <div class="modal-section">
        <h4 class="modal-section-title">Key Challenges, Debugging Insights &amp; Limitations</h4>
        <p><strong>Challenges &amp; Learnings:</strong> ${escapeHtml(project.challengesLearnings)}</p>
        <p><strong>Limitations:</strong> ${escapeHtml(project.limitations)}</p>
      </div>
      ${galleryContent ? `<div class="modal-section"><h4 class="modal-section-title">Architecture &amp; Screenshot Gallery</h4>${galleryContent}</div>` : ''}
    `;

    const demoBtn = (project.hasDemo && project.liveDemoUrl && project.liveDemoUrl !== '[Add URL]')
      ? `<a href="${escapeHtml(project.liveDemoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">Launch Live Demo</a>`
      : `<span class="badge badge--tag">Demo coming soon</span>`;

    const githubBtn = (project.githubUrl && project.githubUrl !== '[Add URL]')
      ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">View GitHub Repo</a>`
      : '';

    const huggingFaceBtn = project.huggingFaceUrl
      ? `<a href="${escapeHtml(project.huggingFaceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Hugging Face</a>`
      : '';

    const kaggleBtn = project.kaggleUrl
      ? `<a href="${escapeHtml(project.kaggleUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Kaggle Notebook</a>`
      : '';

    const extraLinkBtn = (
      project.additionalLinks &&
      project.additionalLinks !== '[Add optional YouTube/blog/report link]' &&
      project.additionalLinks !== project.liveDemoUrl &&
      project.additionalLinks !== project.huggingFaceUrl
    )
      ? `<a href="${escapeHtml(project.additionalLinks)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Project Report</a>`
      : '';

    const publicationBtn = project.publicationUrl
      ? `<a href="${escapeHtml(project.publicationUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">Research Paper</a>`
      : '';

    const footerContainer = document.getElementById('modal-footer-actions');
    footerContainer.innerHTML = `
      <div class="modal-footer__actions">
        ${demoBtn}
        ${githubBtn}
        ${huggingFaceBtn}
        ${kaggleBtn}
        ${publicationBtn}
        ${extraLinkBtn}
      </div>
      <button type="button" class="btn btn--ghost btn--sm" id="modal-footer-close-btn">Close</button>
    `;

    document.getElementById('modal-footer-close-btn').addEventListener('click', closeProjectModal);

    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function closeProjectModal() {
    const modalOverlay = document.getElementById('project-detail-modal');
    if (!modalOverlay) return;

    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  document.addEventListener('DOMContentLoaded', loadProjects);
})();
