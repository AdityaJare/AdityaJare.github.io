/**
 * Japanese page engine: Bunkasai 2026 gallery slider and accessible photo lightbox.
 */
(function () {
  'use strict';

  let japaneseData = null;
  let currentSlideIndex = 0;
  let autoSlideTimer = null;
  let isHovered = false;
  let lastTrigger = null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  async function loadJapaneseData() {
    try {
      const response = await fetch('data/japanese.json');
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      japaneseData = await response.json();

      renderBunkasaiSlider();
      initBunkasaiSliderControls();
      initLightbox();
    } catch (error) {
      console.error('Error loading Japanese data:', error);
    }
  }

  function renderBunkasaiSlider() {
    const track = document.getElementById('bunkasai-slides-track');
    const dotsContainer = document.getElementById('bunkasai-dots');
    if (!track || !japaneseData || !japaneseData.gallery) return;

    const items = japaneseData.gallery;
    if (items.length === 0) return;

    track.innerHTML = items.map((item, index) => `
      <div class="bunkasai-slide" data-slide-index="${index}">
        <div class="bunkasai-slide-img-box" role="button" tabindex="0" aria-label="Enlarge photo: ${escapeHtml(item.title)}">
          <span class="bunkasai-slide-badge">${escapeHtml(item.category)}</span>
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt || item.title)}" width="1280" height="800" loading="${index === 0 ? 'eager' : 'lazy'}">
        </div>
        <div class="bunkasai-slide-info">
          <h3 class="bunkasai-slide-title">${escapeHtml(item.title)}</h3>
          <p class="bunkasai-slide-desc">${escapeHtml(item.description || item.alt)}</p>
        </div>
      </div>
    `).join('');

    if (dotsContainer) {
      dotsContainer.innerHTML = items.map((item, index) => `
        <button type="button" class="bunkasai-dot ${index === 0 ? 'active' : ''}" data-target-slide="${index}" aria-label="Go to slide ${index + 1}: ${escapeHtml(item.title)}" role="tab" aria-selected="${index === 0}"></button>
      `).join('');
    }

    updateSliderUI();
  }

  function initBunkasaiSliderControls() {
    const wrapper = document.getElementById('bunkasai-slider');
    const prevBtn = document.getElementById('bunkasai-prev-btn');
    const nextBtn = document.getElementById('bunkasai-next-btn');
    const dotsContainer = document.getElementById('bunkasai-dots');
    const track = document.getElementById('bunkasai-slides-track');
    if (!wrapper || !japaneseData || !japaneseData.gallery) return;

    const totalSlides = japaneseData.gallery.length;
    if (totalSlides <= 1) return;

    function goToSlide(index) {
      currentSlideIndex = (index + totalSlides) % totalSlides;
      updateSliderUI();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlideIndex - 1);
        resetAutoSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlideIndex + 1);
        resetAutoSlide();
      });
    }

    if (dotsContainer) {
      dotsContainer.addEventListener('click', (e) => {
        const dot = e.target.closest('.bunkasai-dot');
        if (!dot) return;
        const target = parseInt(dot.getAttribute('data-target-slide'), 10);
        if (!isNaN(target)) {
          goToSlide(target);
          resetAutoSlide();
        }
      });
    }

    if (track) {
      track.addEventListener('click', (e) => {
        const imgBox = e.target.closest('.bunkasai-slide-img-box');
        if (!imgBox) return;
        const slide = imgBox.closest('.bunkasai-slide');
        const idx = slide ? parseInt(slide.getAttribute('data-slide-index'), 10) : currentSlideIndex;
        openLightbox(idx, imgBox);
      });

      track.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const imgBox = e.target.closest('.bunkasai-slide-img-box');
          if (imgBox) {
            e.preventDefault();
            const slide = imgBox.closest('.bunkasai-slide');
            const idx = slide ? parseInt(slide.getAttribute('data-slide-index'), 10) : currentSlideIndex;
            openLightbox(idx, imgBox);
          }
        }
      });
    }

    wrapper.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoSlide();
    });
    wrapper.addEventListener('mouseleave', () => {
      isHovered = false;
      startAutoSlide();
    });
    wrapper.addEventListener('focusin', () => {
      isHovered = true;
      stopAutoSlide();
    });
    wrapper.addEventListener('focusout', () => {
      isHovered = false;
      startAutoSlide();
    });

    let touchStartX = 0;
    wrapper.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    wrapper.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) {
        goToSlide(diff < 0 ? currentSlideIndex + 1 : currentSlideIndex - 1);
        resetAutoSlide();
      }
    }, { passive: true });

    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        goToSlide(currentSlideIndex - 1);
        resetAutoSlide();
      } else if (e.key === 'ArrowRight') {
        goToSlide(currentSlideIndex + 1);
        resetAutoSlide();
      }
    });

    startAutoSlide();
    reducedMotion.addEventListener('change', (e) => {
      if (e.matches) {
        stopAutoSlide();
      } else if (!isHovered) {
        startAutoSlide();
      }
    });
  }

  function updateSliderUI() {
    const track = document.getElementById('bunkasai-slides-track');
    const counter = document.getElementById('bunkasai-slide-counter');
    const dots = document.querySelectorAll('.bunkasai-dot');
    if (!track || !japaneseData || !japaneseData.gallery) return;

    const total = japaneseData.gallery.length;
    track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;

    if (counter) {
      counter.textContent = `${currentSlideIndex + 1} / ${total}`;
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlideIndex);
      dot.setAttribute('aria-selected', idx === currentSlideIndex ? 'true' : 'false');
    });
  }

  function startAutoSlide() {
    stopAutoSlide();
    if (reducedMotion.matches) return;
    autoSlideTimer = setInterval(() => {
      if (!isHovered && japaneseData && japaneseData.gallery) {
        currentSlideIndex = (currentSlideIndex + 1) % japaneseData.gallery.length;
        updateSliderUI();
      }
    }, 4000);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  function resetAutoSlide() {
    stopAutoSlide();
    if (!isHovered) {
      startAutoSlide();
    }
  }

  function initLightbox() {
    const backdrop = document.getElementById('jp-lightbox');
    const closeBtn = document.getElementById('jp-lightbox-close');
    if (!backdrop) return;

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  function openLightbox(index, trigger) {
    if (!japaneseData || !japaneseData.gallery || !japaneseData.gallery[index]) return;
    const item = japaneseData.gallery[index];
    lastTrigger = trigger || null;

    const backdrop = document.getElementById('jp-lightbox');
    const imgElem = document.getElementById('jp-lightbox-img');
    const titleElem = document.getElementById('jp-lightbox-title');
    const descElem = document.getElementById('jp-lightbox-desc');
    const closeBtn = document.getElementById('jp-lightbox-close');

    if (imgElem) {
      imgElem.src = item.image;
      imgElem.alt = item.alt || item.title;
    }
    if (titleElem) titleElem.textContent = item.title;
    if (descElem) descElem.textContent = item.description || item.alt;

    if (backdrop) {
      backdrop.classList.add('active');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }
  }

  function closeLightbox() {
    const backdrop = document.getElementById('jp-lightbox');
    if (backdrop) {
      backdrop.classList.remove('active');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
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

  document.addEventListener('DOMContentLoaded', loadJapaneseData);
})();
