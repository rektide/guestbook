import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

interface Entry {
  id: number;
  name: string;
  message: string;
  color: string;
  timestamp: number;
}

const entries = signal<Entry[]>([]);
const isLoading = signal(true);

class GuestbookList extends HTMLElement {
  private formSlot: HTMLElement | null = null;

  connectedCallback() {
    this.fetchEntries();
    
    // Listen for new entries
    window.addEventListener('guestbook-updated', () => {
      this.fetchEntries();
    });
    
    // Save reference to any child elements (like the form)
    this.formSlot = this.querySelector('[slot="form-slot"]');

    const Component = () => {
      if (isLoading.value) {
        return html`<div>Loading entries...</div>`;
      }

      return html`
        <div style=${{ fontFamily: 'system-ui, sans-serif' }}>
          <h2 style=${{ margin: '0 0 1rem 0', color: '#333' }}>Guestbook Entries</h2>
          
          ${entries.value.length === 0 ? html`
            <div style=${{ 
              padding: '2rem',
              textAlign: 'center',
              color: '#888'
            }}>
              No entries yet. Be the first to sign!
            </div>
          ` : html`
            <div>
              ${entries.value.map(entry => html`
                <div key=${entry.id} style=${{ 
                  padding: '1rem',
                  marginBottom: '1rem',
                  border: `3px solid ${entry.color || '#4a90e2'}`,
                  borderRadius: '8px',
                  backgroundColor: '#fff'
                }}>
                  <div style=${{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem'
                  }}>
                    <strong style=${{ color: entry.color || '#4a90e2' }}>${entry.name}</strong>
                    <span style=${{ color: '#888', fontSize: '0.9rem' }}>
                      ${new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style=${{ color: '#555', lineHeight: '1.5' }}>
                    ${entry.message}
                  </div>
                </div>
              `)}
            </div>
          `}
        </div>
      `;
    };

    const update = () => {
      // Clear and re-render
      this.innerHTML = '';
      const container = document.createElement('div');
      this.appendChild(container);
      render(Component(), container);
      
      // Re-append the form slot if it exists
      if (this.formSlot) {
        this.appendChild(this.formSlot);
      }
    };

    entries.subscribe(update);
    isLoading.subscribe(update);
    update();
  }

  async fetchEntries() {
    try {
      const response = await fetch('/api/guestbook/entries');
      const data = await response.json();
      entries.value = data;
    } catch (err) {
      console.error('Failed to fetch entries:', err);
    } finally {
      isLoading.value = false;
    }
  }
}

customElements.define('guestbook-list', GuestbookList);
