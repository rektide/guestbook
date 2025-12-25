import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

const name = signal('');
const message = signal('');
const color = signal('#4a90e2');
const isSubmitting = signal(false);

const colorOptions = [
  { name: 'Blue', value: '#4a90e2' },
  { name: 'Green', value: '#4ae2a0' },
  { name: 'Orange', value: '#e27a4a' },
  { name: 'Purple', value: '#9b4ae2' },
  { name: 'Pink', value: '#e24a9b' },
  { name: 'Red', value: '#e24a4a' },
  { name: 'Teal', value: '#4ae2e2' },
  { name: 'Yellow', value: '#e2c24a' },
];

class GuestbookForm extends HTMLElement {
  connectedCallback() {
    const shadow = this.attachShadow({ mode: 'open' });
    const container = document.createElement('div');
    shadow.appendChild(container);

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

    const Component = () => html`
      <form onSubmit=${handleSubmit} style=${{ 
        padding: '1.5rem',
        border: '2px solid #4ae2a0',
        borderRadius: '8px',
        backgroundColor: '#f0fff8',
        fontFamily: 'system-ui, sans-serif',
        marginBottom: '2rem'
      }}>
        <h2 style=${{ margin: '0 0 1rem 0', color: '#333' }}>Sign the Guestbook</h2>
        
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

        <div style=${{ marginBottom: '1rem' }}>
          <label style=${{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#555' }}>
            Pick a Color:
          </label>
          <div style=${{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: '0.5rem' 
          }}>
            ${colorOptions.map(opt => html`
              <button
                type="button"
                onClick=${() => color.value = opt.value}
                disabled=${isSubmitting.value}
                style=${{ 
                  padding: '0.75rem',
                  backgroundColor: opt.value,
                  color: '#fff',
                  border: color.value === opt.value ? '3px solid #333' : '3px solid transparent',
                  borderRadius: '4px',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  cursor: isSubmitting.value ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                }}
              >
                ${opt.name}
              </button>
            `)}
          </div>
        </div>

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
      </form>
    `;

    const update = () => {
      render(Component(), container);
    };

    name.subscribe(update);
    message.subscribe(update);
    color.subscribe(update);
    isSubmitting.subscribe(update);
    update();
  }
}

customElements.define('guestbook-form', GuestbookForm);
