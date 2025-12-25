import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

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

        if (response.ok || response.status === 202) {
          const data = await response.json().catch(() => ({}));
          
          name.value = '';
          message.value = '';
          color.value = '#4a90e2';
          isExpanded.value = false;
          
          // If entry was queued (202), don't refresh immediately
          // The service worker will trigger refresh when synced
          if (!data.queued) {
            // Dispatch custom event for guestbook list to refresh
            window.dispatchEvent(new CustomEvent('guestbook-updated'));
          }
        } else {
          throw new Error('Failed to submit entry');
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
          marginTop: '1rem',
          textAlign: 'right'
        }}>
          ${!isExpanded.value ? html`
            <button
              onClick=${handleToggle}
              aria-expanded="${isExpanded.value}"
              aria-label="Open guestbook sign form"
              style=${{
                padding: '0.75rem 1.5rem',
                display: 'inline-block',
                backgroundColor: 'rgba(255, 176, 0, 0.2)',
                color: '#ffb000',
                border: '2px solid #ffb000',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 0 10px rgba(255, 176, 0, 0.5)',
                textShadow: '0 0 5px #ffb000',
                fontFamily: '\'Courier New\', monospace'
              }}

            >
              ✏️ Sign the Guestbook
            </button>
          ` : html`
            <form onSubmit=${handleSubmit} aria-label="Sign the guestbook form" style=${{ 
              padding: '1.5rem',
              border: '2px solid #ffb000',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 176, 0, 0.05)',
              fontFamily: '\'Courier New\', monospace',
              boxShadow: '0 0 20px rgba(255, 176, 0, 0.3)'
            }}>
              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style=${{ margin: 0, color: '#ffb000', textShadow: '0 0 5px #ffb000' }}>Sign the Guestbook</h3>
                <button
                  type="button"
                  onClick=${handleToggle}
                  aria-label="Close form"
                  style=${{
                    padding: '0.5rem 1rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    color: '#0f0',
                    border: '1px solid #0f0',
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
                <label for="guestbook-name" style=${{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#0f0' }}>
                  Your Name:
                </label>
                <input
                  id="guestbook-name"
                  type="text"
                  value=${name.value}
                  onInput=${(e: any) => name.value = e.target.value}
                  placeholder="Enter your name"
                  disabled=${isSubmitting.value}
                  required
                  aria-required="true"
                  style=${{ 
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #0f0',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    backgroundColor: 'rgba(0, 255, 255, 0.05)',
                    color: '#0f0',
                    fontFamily: '\'Courier New\', monospace'
                  }}
                />
              </div>

              <div style=${{ marginBottom: '1rem' }}>
                <label for="guestbook-message" style=${{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#0f0' }}>
                  Your Message:
                </label>
                <textarea
                  id="guestbook-message"
                  value=${message.value}
                  onInput=${(e: any) => message.value = e.target.value}
                  placeholder="Leave a message..."
                  disabled=${isSubmitting.value}
                  rows="4"
                  required
                  aria-required="true"
                  style=${{ 
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #0f0',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontFamily: '\'Courier New\', monospace',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    backgroundColor: 'rgba(0, 255, 255, 0.05)',
                    color: '#0f0'
                  }}
                />
              </div>

              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  disabled=${isSubmitting.value}
                  aria-label="Submit guestbook entry"
                  aria-busy=${isSubmitting.value}
                  style=${{ 
                    padding: '0.75rem 2rem',
                    backgroundColor: isSubmitting.value ? 'rgba(100, 100, 100, 0.3)' : 'rgba(255, 176, 0, 0.2)',
                    color: isSubmitting.value ? '#666' : '#ffb000',
                    border: `2px solid ${isSubmitting.value ? '#666' : '#ffb000'}`,
                    textShadow: isSubmitting.value ? 'none' : '0 0 5px #ffb000',
                    boxShadow: isSubmitting.value ? 'none' : '0 0 10px rgba(255, 176, 0, 0.5)',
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
                  <label for="guestbook-color" style=${{ fontWeight: 'bold', color: '#0f0', fontSize: '0.9rem' }}>
                    Color:
                  </label>
                  <input
                    id="guestbook-color"
                    type="color"
                    value=${color.value}
                    onInput=${(e: any) => color.value = e.target.value}
                    disabled=${isSubmitting.value}
                    aria-label="Choose entry border color"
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
