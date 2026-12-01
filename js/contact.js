/**
 * Direct mailto composer with client-side validation and clipboard copy.
 */
(function () {
  'use strict';

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const feedbackBanner = document.getElementById('form-feedback-banner');

    function showError(input, errorId, message) {
      input.classList.add('error');
      const errElem = document.getElementById(errorId);
      if (errElem) {
        errElem.textContent = message;
        errElem.classList.add('visible');
      }
    }

    function clearError(input, errorId) {
      input.classList.remove('error');
      const errElem = document.getElementById(errorId);
      if (errElem) {
        errElem.textContent = '';
        errElem.classList.remove('visible');
      }
    }

    [
      { input: nameInput, id: 'name-error' },
      { input: emailInput, id: 'email-error' },
      { input: subjectInput, id: 'subject-error' },
      { input: messageInput, id: 'message-error' }
    ].forEach(({ input, id }) => {
      if (input) {
        input.addEventListener('input', () => clearError(input, id));
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      if (nameVal.length < 2) {
        showError(nameInput, 'name-error', 'Please enter your name (at least 2 characters).');
        isValid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showError(emailInput, 'email-error', 'Please provide a valid email address.');
        isValid = false;
      }

      if (subjectVal.length < 3) {
        showError(subjectInput, 'subject-error', 'Please specify a subject for your message.');
        isValid = false;
      }

      if (messageVal.length < 10) {
        showError(messageInput, 'message-error', 'Please enter your message (at least 10 characters).');
        isValid = false;
      }

      if (!isValid) return;

      const recipient = 'adityajare2004@gmail.com';
      const subject = encodeURIComponent(`[Portfolio Contact] ${subjectVal}`);
      const body = encodeURIComponent(
        `Hi Aditya,\n\n${messageVal}\n\nFrom: ${nameVal}\nEmail: ${emailVal}`
      );
      const mailtoHref = `mailto:${recipient}?subject=${subject}&body=${body}`;

      feedbackBanner.className = 'form-feedback-banner success';
      feedbackBanner.innerHTML = `
        <strong>Composing message...</strong> Opening your default mail client. If it does not launch automatically, <a href="${mailtoHref}">click here to email ${recipient}</a>.
      `;
      feedbackBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      window.location.href = mailtoHref;
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetText = btn.getAttribute('data-copy');
        if (!targetText) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(targetText).then(() => {
            const original = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => {
              btn.textContent = original;
            }, 2000);
          }).catch(() => {
            window.prompt('Copy to clipboard:', targetText);
          });
        } else {
          window.prompt('Copy to clipboard:', targetText);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initContactForm();
    initCopyButtons();
  });
})();
