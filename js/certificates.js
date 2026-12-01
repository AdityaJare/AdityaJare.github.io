/**
 * Certificates engine: loads data/certificates.json, groups credentials by track,
 * and powers category filtering.
 */
(function () {
  'use strict';

  const CATEGORY_ORDER = ['Deep Learning', 'AI/ML', 'Cloud', 'Linux', 'Japanese'];
  let allCertificates = [];
  let currentFilter = 'All';

  async function loadCertificates() {
    const container = document.getElementById('certificates-grid');
    if (!container) return;

    try {
      const response = await fetch('data/certificates.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      allCertificates = await response.json();
      initCertificateFilters();
      renderCertificates(currentFilter);
    } catch (error) {
      console.error('Error loading certificates data:', error);
      container.innerHTML = `
        <div class="empty-state-card">
          <p><strong>Unable to load certificates.</strong></p>
        </div>
      `;
    }
  }

  function initCertificateFilters() {
    const filterButtons = document.querySelectorAll('.cert-filter-btn');
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        currentFilter = btn.getAttribute('data-filter') || 'All';
        renderCertificates(currentFilter);
      });
    });
  }

  function renderCertificates(filter) {
    const container = document.getElementById('certificates-grid');
    if (!container) return;

    const filtered = filter === 'All'
      ? allCertificates
      : allCertificates.filter((c) => c.category === filter);

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card">
          <h3>No certificates in "${escapeHtml(filter)}"</h3>
          <p>Add entries in <code>data/certificates.json</code> to display credentials here.</p>
        </div>
      `;
      return;
    }

    if (filter === 'All') {
      const groupsHTML = CATEGORY_ORDER.map((cat) => {
        const items = filtered.filter((c) => c.category === cat);
        if (items.length === 0) return '';
        return `
          <section class="cert-group" aria-label="${escapeHtml(cat)} credentials">
            <div class="cert-group__header">
              <h2>${escapeHtml(cat)}</h2>
              <span class="cert-group__count">${items.length} credential${items.length > 1 ? 's' : ''}</span>
            </div>
            <div class="cert-list">
              ${items.map(createCertItemHTML).join('')}
            </div>
          </section>
        `;
      }).join('');
      container.innerHTML = groupsHTML;
    } else {
      container.innerHTML = `
        <div class="cert-list">
          ${filtered.map(createCertItemHTML).join('')}
        </div>
      `;
    }
  }

  function createCertItemHTML(cert) {
    const skillsHTML = (cert.skillsCovered || [])
      .map((s) => `<span class="badge badge--tag">${escapeHtml(s)}</span>`)
      .join(' ');

    const verifyUrl = cert.verificationUrl || '#';
    const relatedLink = cert.relatedProjectId
      ? `<a href="projects.html" class="btn btn--secondary btn--sm">Related Project</a>`
      : '';

    const isPaperScan = cert.category === 'Japanese' || (cert.image && cert.image.includes('NAT'));
    const thumbClass = isPaperScan ? 'cert-item__thumb cert-item__thumb--paper' : 'cert-item__thumb';

    return `
      <article class="cert-item">
        <a href="${escapeHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer" class="${thumbClass}" title="Verify ${escapeHtml(cert.title)}">
          <img src="${escapeHtml(cert.image || 'assets/images/cert-placeholder.svg')}" alt="${escapeHtml(cert.title)} badge" width="96" height="72" loading="lazy">
        </a>
        <div class="cert-item__body">
          <div class="cert-item__top">
            <span class="badge badge--progress">${escapeHtml(cert.category)}</span>
            <span class="cert-item__date">${escapeHtml(cert.issueDate)}</span>
          </div>
          <h3 class="cert-item__title">
            <a href="${escapeHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(cert.title)}</a>
          </h3>
          <div class="cert-item__issuer">${escapeHtml(cert.issuer)}</div>
          <div class="cert-item__id">
            ${cert.credentialId ? `ID: ${escapeHtml(cert.credentialId)}` : 'Verified Credential'}
          </div>
          <div class="cert-item__skills">${skillsHTML}</div>
          ${cert.notes ? `<p class="cert-item__notes">${escapeHtml(cert.notes)}</p>` : ''}
          <div class="cert-item__actions">
            <a href="${escapeHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--ghost btn--sm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              Verify Credential
            </a>
            ${relatedLink}
          </div>
        </div>
      </article>
    `;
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

  document.addEventListener('DOMContentLoaded', loadCertificates);
})();
