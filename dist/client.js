import { signal } from "@preact/signals";
import { render } from "preact";
import { html } from "htm/preact";

//#region src/components/visitor-counter.ts
const visitorCount = signal(0);
var VisitorCounter = class extends HTMLElement {
	connectedCallback() {
		this.fetchCount();
		this.incrementCount();
		const shadow = this.attachShadow({ mode: "open" });
		const container = document.createElement("div");
		shadow.appendChild(container);
		const Component = () => html`
      <div style=${{
			padding: "1rem",
			border: "2px solid #4a90e2",
			borderRadius: "8px",
			textAlign: "center",
			backgroundColor: "#f0f8ff",
			fontFamily: "system-ui, sans-serif"
		}}>
        <h3 style=${{
			margin: "0 0 0.5rem 0",
			color: "#333"
		}}>Total Visitors</h3>
        <div style=${{
			fontSize: "2rem",
			fontWeight: "bold",
			color: "#4a90e2"
		}}>
          ${visitorCount.value.toLocaleString()}
        </div>
      </div>
    `;
		const update = () => {
			render(Component(), container);
		};
		visitorCount.subscribe(update);
		update();
	}
	async fetchCount() {
		try {
			visitorCount.value = (await (await fetch("/api/visitor-counter")).json()).count;
		} catch (err) {
			console.error("Failed to fetch visitor count:", err);
		}
	}
	async incrementCount() {
		try {
			visitorCount.value = (await (await fetch("/api/visitor-counter/increment", { method: "POST" })).json()).count;
		} catch (err) {
			console.error("Failed to increment visitor count:", err);
		}
	}
};
customElements.define("visitor-counter", VisitorCounter);

//#endregion
//#region src/components/welcome-back.ts
const visitCount = signal(0);
const isLoading$1 = signal(true);
var WelcomeBack = class extends HTMLElement {
	connectedCallback() {
		const userId = this.getUserId();
		this.trackVisit(userId);
		const shadow = this.attachShadow({ mode: "open" });
		const container = document.createElement("div");
		shadow.appendChild(container);
		const Component = () => {
			if (isLoading$1.value) return html`<div>Loading...</div>`;
			return html`
        <div style=${{
				padding: "1rem",
				border: "2px solid #e27a4a",
				borderRadius: "8px",
				textAlign: "center",
				backgroundColor: "#fff8f0",
				fontFamily: "system-ui, sans-serif",
				marginBottom: "1rem"
			}}>
          <div style=${{
				fontSize: "1.2rem",
				fontWeight: "bold",
				color: "#e27a4a"
			}}>
            ${visitCount.value === 1 ? "Welcome to our guestbook! 👋" : `Welcome back! This is visit #${visitCount.value} 🎉`}
          </div>
        </div>
      `;
		};
		const update = () => {
			render(Component(), container);
		};
		visitCount.subscribe(update);
		isLoading$1.subscribe(update);
		update();
	}
	getUserId() {
		let userId = localStorage.getItem("guestbook_user_id");
		if (!userId) {
			userId = "user_" + Math.random().toString(36).substring(2, 15);
			localStorage.setItem("guestbook_user_id", userId);
		}
		return userId;
	}
	async trackVisit(userId) {
		try {
			visitCount.value = (await (await fetch("/api/welcome-back/track", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ userId })
			})).json()).count;
		} catch (err) {
			console.error("Failed to track visit:", err);
		} finally {
			isLoading$1.value = false;
		}
	}
};
customElements.define("welcome-back", WelcomeBack);

//#endregion
//#region src/components/guestbook-form.ts
const name = signal("");
const message = signal("");
const color = signal("#4a90e2");
const isSubmitting = signal(false);
const colorOptions = [
	{
		name: "Blue",
		value: "#4a90e2"
	},
	{
		name: "Green",
		value: "#4ae2a0"
	},
	{
		name: "Orange",
		value: "#e27a4a"
	},
	{
		name: "Purple",
		value: "#9b4ae2"
	},
	{
		name: "Pink",
		value: "#e24a9b"
	},
	{
		name: "Red",
		value: "#e24a4a"
	},
	{
		name: "Teal",
		value: "#4ae2e2"
	},
	{
		name: "Yellow",
		value: "#e2c24a"
	}
];
var GuestbookForm = class extends HTMLElement {
	connectedCallback() {
		const shadow = this.attachShadow({ mode: "open" });
		const container = document.createElement("div");
		shadow.appendChild(container);
		const handleSubmit = async (e) => {
			e.preventDefault();
			if (!name.value.trim() || !message.value.trim()) {
				alert("Please fill in both fields");
				return;
			}
			isSubmitting.value = true;
			try {
				if ((await fetch("/api/guestbook/entries", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						name: name.value,
						message: message.value,
						color: color.value
					})
				})).ok) {
					name.value = "";
					message.value = "";
					color.value = "#4a90e2";
					window.dispatchEvent(new CustomEvent("guestbook-updated"));
				}
			} catch (err) {
				console.error("Failed to submit entry:", err);
				alert("Failed to submit entry. Please try again.");
			} finally {
				isSubmitting.value = false;
			}
		};
		const Component = () => html`
      <form onSubmit=${handleSubmit} style=${{
			padding: "1.5rem",
			border: "2px solid #4ae2a0",
			borderRadius: "8px",
			backgroundColor: "#f0fff8",
			fontFamily: "system-ui, sans-serif",
			marginBottom: "2rem"
		}}>
        <h2 style=${{
			margin: "0 0 1rem 0",
			color: "#333"
		}}>Sign the Guestbook</h2>
        
        <div style=${{ marginBottom: "1rem" }}>
          <label style=${{
			display: "block",
			marginBottom: "0.5rem",
			fontWeight: "bold",
			color: "#555"
		}}>
            Your Name:
          </label>
          <input
            type="text"
            value=${name.value}
            onInput=${(e) => name.value = e.target.value}
            placeholder="Enter your name"
            disabled=${isSubmitting.value}
            style=${{
			width: "100%",
			padding: "0.5rem",
			border: "1px solid #ccc",
			borderRadius: "4px",
			fontSize: "1rem",
			boxSizing: "border-box"
		}}
          />
        </div>

        <div style=${{ marginBottom: "1rem" }}>
          <label style=${{
			display: "block",
			marginBottom: "0.5rem",
			fontWeight: "bold",
			color: "#555"
		}}>
            Your Message:
          </label>
          <textarea
            value=${message.value}
            onInput=${(e) => message.value = e.target.value}
            placeholder="Leave a message..."
            disabled=${isSubmitting.value}
            rows="4"
            style=${{
			width: "100%",
			padding: "0.5rem",
			border: "1px solid #ccc",
			borderRadius: "4px",
			fontSize: "1rem",
			fontFamily: "system-ui, sans-serif",
			boxSizing: "border-box",
			resize: "vertical"
		}}
          />
        </div>

        <div style=${{ marginBottom: "1rem" }}>
          <label style=${{
			display: "block",
			marginBottom: "0.5rem",
			fontWeight: "bold",
			color: "#555"
		}}>
            Pick a Color:
          </label>
          <div style=${{
			display: "grid",
			gridTemplateColumns: "repeat(4, 1fr)",
			gap: "0.5rem"
		}}>
            ${colorOptions.map((opt) => html`
              <button
                type="button"
                onClick=${() => color.value = opt.value}
                disabled=${isSubmitting.value}
                style=${{
			padding: "0.75rem",
			backgroundColor: opt.value,
			color: "#fff",
			border: color.value === opt.value ? "3px solid #333" : "3px solid transparent",
			borderRadius: "4px",
			fontSize: "0.9rem",
			fontWeight: "bold",
			cursor: isSubmitting.value ? "not-allowed" : "pointer",
			transition: "all 0.2s",
			textShadow: "1px 1px 2px rgba(0,0,0,0.3)"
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
			padding: "0.75rem 2rem",
			backgroundColor: isSubmitting.value ? "#ccc" : "#4ae2a0",
			color: "#fff",
			border: "none",
			borderRadius: "4px",
			fontSize: "1rem",
			fontWeight: "bold",
			cursor: isSubmitting.value ? "not-allowed" : "pointer",
			transition: "background-color 0.2s"
		}}
        >
          ${isSubmitting.value ? "Submitting..." : "Sign Guestbook"}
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
};
customElements.define("guestbook-form", GuestbookForm);

//#endregion
//#region src/components/guestbook-list.ts
const entries = signal([]);
const isLoading = signal(true);
var GuestbookList = class extends HTMLElement {
	connectedCallback() {
		this.fetchEntries();
		window.addEventListener("guestbook-updated", () => {
			this.fetchEntries();
		});
		const shadow = this.attachShadow({ mode: "open" });
		const container = document.createElement("div");
		shadow.appendChild(container);
		const Component = () => {
			if (isLoading.value) return html`<div>Loading entries...</div>`;
			if (entries.value.length === 0) return html`
          <div style=${{
				padding: "2rem",
				textAlign: "center",
				color: "#888",
				fontFamily: "system-ui, sans-serif"
			}}>
            No entries yet. Be the first to sign!
          </div>
        `;
			return html`
        <div style=${{ fontFamily: "system-ui, sans-serif" }}>
          <h2 style=${{
				margin: "0 0 1rem 0",
				color: "#333"
			}}>Guestbook Entries</h2>
          <div>
            ${entries.value.map((entry) => html`
              <div key=${entry.id} style=${{
				padding: "1rem",
				marginBottom: "1rem",
				border: `3px solid ${entry.color || "#4a90e2"}`,
				borderRadius: "8px",
				backgroundColor: "#fff"
			}}>
                <div style=${{
				display: "flex",
				justifyContent: "space-between",
				marginBottom: "0.5rem"
			}}>
                  <strong style=${{ color: entry.color || "#4a90e2" }}>${entry.name}</strong>
                  <span style=${{
				color: "#888",
				fontSize: "0.9rem"
			}}>
                    ${new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
                <div style=${{
				color: "#555",
				lineHeight: "1.5"
			}}>
                  ${entry.message}
                </div>
              </div>
            `)}
          </div>
        </div>
      `;
		};
		const update = () => {
			render(Component(), container);
		};
		entries.subscribe(update);
		isLoading.subscribe(update);
		update();
	}
	async fetchEntries() {
		try {
			entries.value = await (await fetch("/api/guestbook/entries")).json();
		} catch (err) {
			console.error("Failed to fetch entries:", err);
		} finally {
			isLoading.value = false;
		}
	}
};
customElements.define("guestbook-list", GuestbookList);

//#endregion
//#region src/client.ts
console.log("📖 Guestbook app loaded!");

//#endregion
export {  };