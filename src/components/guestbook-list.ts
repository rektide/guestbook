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
  private container: HTMLElement;
  
  connectedCallback() {
    this.fetchEntries();
    
    // Listen for new entries
    window.addEventListener('guestbook-updated', () => {
      this.fetchEntries();
    });
    
    // Create container for the list
    this.container = document.createElement('div');
    // Insert at the beginning so form slot stays at the end
    this.insertBefore(this.container, this.firstChild);

    const Component = () => {
      if (isLoading.value) {
        return html`<div>Loading entries...</div>`;
      }

      return html`
        <div role="feed" aria-label="Guestbook entries" style=${{ fontFamily: '\'Courier New\', monospace' }}>
          <h2 style=${{ margin: '0 0 1rem 0', color: '#0f0', textShadow: '0 0 10px #0f0' }}>Guestbook Entries</h2>
          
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
                <div key=${entry.id} role="article" aria-label="Entry by ${entry.name}" style=${{ 
                  padding: '1rem',
                  marginBottom: '1rem',
                  border: `2px solid ${entry.color || '#0f0'}`,
                  borderRadius: '8px',
                  backgroundColor: 'rgba(10, 14, 39, 0.6)',
                  boxShadow: `0 0 10px ${entry.color || '#0ff'}40`
                }}>
                  <div style=${{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem'
                  }}>
                    <strong style=${{ color: entry.color || '#4a90e2' }}>${entry.name}</strong>
                    <span style=${{ color: '#aaa', fontSize: '0.9rem' }}>
                      ${new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style=${{ color: '#ccc', lineHeight: '1.5' }}>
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
      render(Component(), this.container);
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
