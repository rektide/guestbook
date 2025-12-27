import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

const visitCount = signal(0);
const userEmail = signal<string | null>(null);
const isLoading = signal(true);

class WelcomeBack extends HTMLElement {
  connectedCallback() {
    const userId = this.getUserId();
    // Get email from data attribute if present
    const emailAttr = this.getAttribute('data-email');
    if (emailAttr) {
      userEmail.value = emailAttr;
    }
    this.trackVisit(userId);

    const Component = () => {
      if (isLoading.value) {
        return html`<div>Loading...</div>`;
      }

      let message = visitCount.value === 1
        ? 'Welcome to our guestbook! 👋'
        : `Welcome back! This is visit #${visitCount.value} 🎉`;
      
      if (userEmail.value) {
        message = visitCount.value === 1
          ? `Welcome ${userEmail.value}! 👋`
          : `Welcome back ${userEmail.value}! Visit #${visitCount.value} 🎉`;
      }

      return html`
        <div role="status" aria-live="polite" aria-label="Visit counter" style=${{ 
          padding: '1rem',
          border: '2px solid #ffb000',
          borderRadius: '8px',
          textAlign: 'center',
          backgroundColor: 'rgba(255, 176, 0, 0.05)',
          fontFamily: '\'Courier New\', monospace',
          boxShadow: '0 0 10px rgba(255, 176, 0, 0.3)',
          height: '100%',
          boxSizing: 'border-box'
        }}>
          <div style=${{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ffb000', textShadow: '0 0 5px #ffb000' }} aria-label="${message}">
            ${message}
          </div>
        </div>
      `;
    };

    const update = () => {
      render(Component(), this);
    };

    visitCount.subscribe(update);
    isLoading.subscribe(update);
    update();
  }

  getUserId(): string {
    let userId = localStorage.getItem('guestbook_user_id');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('guestbook_user_id', userId);
    }
    return userId;
  }

  async trackVisit(userId: string) {
    try {
      const response = await fetch('/api/welcome-back/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      const data = await response.json();
      visitCount.value = data.count;
      // Only set email from API if not already set from attribute
      if (!userEmail.value && data.email) {
        userEmail.value = data.email;
      }
    } catch (err) {
      console.error('Failed to track visit:', err);
    } finally {
      isLoading.value = false;
    }
  }
}

customElements.define('welcome-back', WelcomeBack);
