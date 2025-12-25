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

    // Create wrapper div for Preact rendering
    const wrapper = document.createElement('div');
    this.appendChild(wrapper);
    
    const update = () => {
      render(Component(), wrapper);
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
