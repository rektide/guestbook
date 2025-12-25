import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';





const visitorCount = signal(0);

class VisitorCounter extends HTMLElement {
  connectedCallback() {
    this.fetchCount();
    this.incrementCount();

    const Component = () => html`
      <div style=${{ 
        padding: '1rem',
        border: '2px solid #4a90e2',
        borderRadius: '8px',
        textAlign: 'center',
        backgroundColor: '#f0f8ff',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <h3 style=${{ margin: '0 0 0.5rem 0', color: '#333' }}>Total Visitors</h3>
        <div style=${{ fontSize: '2rem', fontWeight: 'bold', color: '#4a90e2' }}>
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






const visitCount = signal(0);
const isLoading = signal(true);

class WelcomeBack extends HTMLElement {
  connectedCallback() {
    const userId = this.getUserId();
    this.trackVisit(userId);

    const Component = () => {
      if (isLoading.value) {
        return html`<div>Loading...</div>`;
      }

      const message = visitCount.value === 1
        ? 'Welcome to our guestbook! 👋'
        : `Welcome back! This is visit #${visitCount.value} 🎉`;

      return html`
        <div style=${{ 
          padding: '1rem',
          border: '2px solid #e27a4a',
          borderRadius: '8px',
          textAlign: 'center',
          backgroundColor: '#fff8f0',
          fontFamily: 'system-ui, sans-serif',
          marginBottom: '1rem'
        }}>
          <div style=${{ fontSize: '1.2rem', fontWeight: 'bold', color: '#e27a4a' }}>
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
    } catch (err) {
      console.error('Failed to track visit:', err);
    } finally {
      isLoading.value = false;
    }
  }
}

customElements.define('welcome-back', WelcomeBack);






const name = signal('');
const message = signal('');
const color = signal('#4a90e2');
const isSubmitting = signal(false);
const isExpanded = signal(false);

class GuestbookForm extends HTMLElement {
  connectedCallback() {
    // Add animation styles to document head (only once)
    if (!document.getElementById('guestbook-form-styles')) {
      const style = document.createElement('style');
      style.id = 'guestbook-form-styles';
      style.textContent = `
        @keyframes expandForm {
          from {
            max-height: 60px;
            opacity: 0.8;
          }
          to {
            max-height: 600px;
            opacity: 1;
          }
        }
        
        @keyframes collapseForm {
          from {
            max-height: 600px;
            opacity: 1;
          }
          to {
            max-height: 60px;
            opacity: 0.8;
          }
        }
        
        .form-wrapper {
          overflow: hidden;
          transition: all 0.3s ease-out;
        }
        
        .form-wrapper.expanded {
          animation: expandForm 0.3s ease-out forwards;
        }
        
        .form-wrapper.collapsed {
          animation: collapseForm 0.3s ease-out forwards;
        }
      `;
      document.head.appendChild(style);
    }

    const handleSubmit = async (e: Event) => {
      e.preventDefault();
      
      if (!name.value.trim() || !message.value.trim()) {
        alert('Please fill in both fields');
        return;
      }

      isSubmitting.value = true;

      try {
        const response = await fetch('/api/guestbook/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.value,
            message: message.value,
            color: color.value
          })
        });

        if (response.ok) {
          name.value = '';
          message.value = '';
          color.value = '#4a90e2';
          isExpanded.value = false;
          // Dispatch custom event for guestbook list to refresh
          window.dispatchEvent(new CustomEvent('guestbook-updated'));
        }
      } catch (err) {
        console.error('Failed to submit entry:', err);
        alert('Failed to submit entry. Please try again.');
      } finally {
        isSubmitting.value = false;
      }
    };

    const handleToggle = () => {
      isExpanded.value = !isExpanded.value;
      if (!isExpanded.value) {
        name.value = '';
        message.value = '';
        color.value = '#4a90e2';
      }
    };

    const Component = () => {
      return html`
        <div class="form-wrapper ${isExpanded.value ? 'expanded' : 'collapsed'}" style=${{
          marginTop: '1rem'
        }}>
          ${!isExpanded.value ? html`
            <button
              onClick=${handleToggle}
              style=${{
                width: '100%',
                padding: '1rem',
                backgroundColor: '#4ae2a0',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
              onmouseover="this.style.backgroundColor='#3dd190'"
              onmouseout="this.style.backgroundColor='#4ae2a0'"
            >
              ✏️ Sign the Guestbook
            </button>
          ` : html`
            <form onSubmit=${handleSubmit} style=${{ 
              padding: '1.5rem',
              border: '2px solid #4ae2a0',
              borderRadius: '8px',
              backgroundColor: '#f0fff8',
              fontFamily: 'system-ui, sans-serif'
            }}>
              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style=${{ margin: 0, color: '#333' }}>Sign the Guestbook</h3>
                <button
                  type="button"
                  onClick=${handleToggle}
                  style=${{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#e0e0e0',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Cancel
                </button>
              </div>
              
              <div style=${{ marginBottom: '1rem' }}>
                <label style=${{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#555' }}>
                  Your Name:
                </label>
                <input
                  type="text"
                  value=${name.value}
                  onInput=${(e: any) => name.value = e.target.value}
                  placeholder="Enter your name"
                  disabled=${isSubmitting.value}
                  style=${{ 
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style=${{ marginBottom: '1rem' }}>
                <label style=${{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#555' }}>
                  Your Message:
                </label>
                <textarea
                  value=${message.value}
                  onInput=${(e: any) => message.value = e.target.value}
                  placeholder="Leave a message..."
                  disabled=${isSubmitting.value}
                  rows="4"
                  style=${{ 
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontFamily: 'system-ui, sans-serif',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  disabled=${isSubmitting.value}
                  style=${{ 
                    padding: '0.75rem 2rem',
                    backgroundColor: isSubmitting.value ? '#ccc' : '#4ae2a0',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    cursor: isSubmitting.value ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                >
                  ${isSubmitting.value ? 'Submitting...' : 'Sign Guestbook'}
                </button>

                <div style=${{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <label style=${{ fontWeight: 'bold', color: '#555', fontSize: '0.9rem' }}>
                    Color:
                  </label>
                  <input
                    type="color"
                    value=${color.value}
                    onInput=${(e: any) => color.value = e.target.value}
                    disabled=${isSubmitting.value}
                    style=${{ 
                      width: '50px',
                      height: '35px',
                      border: '2px solid #ccc',
                      borderRadius: '4px',
                      cursor: isSubmitting.value ? 'not-allowed' : 'pointer'
                    }}
                  />
                  <span style=${{ 
                    padding: '0.4rem 0.8rem',
                    backgroundColor: color.value,
                    color: '#fff',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                  }}>
                    ${color.value}
                  </span>
                </div>
              </div>
            </form>
          `}
        </div>
      `;
    };

    const update = () => {
      render(Component(), this);
    };

    name.subscribe(update);
    message.subscribe(update);
    color.subscribe(update);
    isSubmitting.subscribe(update);
    isExpanded.subscribe(update);
    update();
  }
}

customElements.define('guestbook-form', GuestbookForm);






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



console.log('📖 Guestbook app loaded!');
