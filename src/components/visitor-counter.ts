import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

const visitorCount = signal(0);

class VisitorCounter extends HTMLElement {
  connectedCallback() {
    this.fetchCount();
    this.incrementCount();

    const Component = () => html`
      <div role="status" aria-live="polite" aria-label="Total visitor count" style=${{ 
        padding: '1rem',
        border: '2px solid #0f0',
        borderRadius: '8px',
        textAlign: 'center',
        backgroundColor: 'rgba(0, 255, 0, 0.05)',
        fontFamily: '\'Courier New\', monospace',
        boxShadow: '0 0 10px rgba(0, 255, 0, 0.3)',
        height: '100%',
        boxSizing: 'border-box'
      }}>
        <h3 style=${{ margin: '0 0 0.5rem 0', color: '#0f0', textShadow: '0 0 5px #0f0' }}>Total Visitors</h3>
        <div style=${{ fontSize: '2rem', fontWeight: 'bold', color: '#0f0', textShadow: '0 0 10px #0f0' }} aria-label="${visitorCount.value} visitors">
          ${visitorCount.value.toLocaleString()}
        </div>
      </div>
    `;

    const update = () => {
      render(Component(), this);
    };

    visitorCount.subscribe(update);
    update();
  }

  async fetchCount() {
    try {
      const response = await fetch('/api/visitor-counter');
      const data = await response.json();
      visitorCount.value = data.count;
    } catch (err) {
      console.error('Failed to fetch visitor count:', err);
    }
  }

  async incrementCount() {
    try {
      const response = await fetch('/api/visitor-counter/increment', {
        method: 'POST'
      });
      const data = await response.json();
      visitorCount.value = data.count;
    } catch (err) {
      console.error('Failed to increment visitor count:', err);
    }
  }
}

customElements.define('visitor-counter', VisitorCounter);
