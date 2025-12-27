import { signal } from "@preact/signals";
import { render } from "preact";
import { html } from "htm/preact";

//#region src/components/visitor-counter.ts
const visitorCount = signal(0);
var VisitorCounter = class extends HTMLElement {
	connectedCallback() {
		this.fetchCount();
		this.incrementCount();
		const Component = () => html`
      <div role="status" aria-live="polite" aria-label="Total visitor count" style=${{
			padding: "1rem",
			border: "2px solid #0f0",
			borderRadius: "8px",
			textAlign: "center",
			backgroundColor: "rgba(0, 255, 0, 0.05)",
			fontFamily: "'Courier New', monospace",
			boxShadow: "0 0 10px rgba(0, 255, 0, 0.3)",
			height: "100%",
			boxSizing: "border-box"
		}}>
        <h3 style=${{
			margin: "0 0 0.5rem 0",
			color: "#0f0",
			textShadow: "0 0 5px #0f0"
		}}>Total Visitors</h3>
        <div style=${{
			fontSize: "2rem",
			fontWeight: "bold",
			color: "#0f0",
			textShadow: "0 0 10px #0f0"
		}} aria-label="${visitorCount.value} visitors">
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
const userEmail = signal(null);
const isLoading$1 = signal(true);
var WelcomeBack = class extends HTMLElement {
	connectedCallback() {
		const userId = this.getUserId();
		const emailAttr = this.getAttribute("data-email");
		if (emailAttr) userEmail.value = emailAttr;
		this.trackVisit(userId);
		const Component = () => {
			if (isLoading$1.value) return html`<div>Loading...</div>`;
			let message$1 = visitCount.value === 1 ? "Welcome to our guestbook! 👋" : `Welcome back! This is visit #${visitCount.value} 🎉`;
			if (userEmail.value) message$1 = visitCount.value === 1 ? `Welcome ${userEmail.value}! 👋` : `Welcome back ${userEmail.value}! Visit #${visitCount.value} 🎉`;
			return html`
        <div role="status" aria-live="polite" aria-label="Visit counter" style=${{
				padding: "1rem",
				border: "2px solid #ffb000",
				borderRadius: "8px",
				textAlign: "center",
				backgroundColor: "rgba(255, 176, 0, 0.05)",
				fontFamily: "'Courier New', monospace",
				boxShadow: "0 0 10px rgba(255, 176, 0, 0.3)",
				height: "100%",
				boxSizing: "border-box"
			}}>
          <div style=${{
				fontSize: "1.2rem",
				fontWeight: "bold",
				color: "#ffb000",
				textShadow: "0 0 5px #ffb000"
			}} aria-label="${message$1}">
            ${message$1}
          </div>
        </div>
      `;
		};
		const update = () => {
			render(Component(), this);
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
			const data = await (await fetch("/api/welcome-back/track", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ userId })
			})).json();
			visitCount.value = data.count;
			if (!userEmail.value && data.email) userEmail.value = data.email;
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
const isExpanded = signal(false);
var GuestbookForm = class extends HTMLElement {
	connectedCallback() {
		if (!document.getElementById("guestbook-form-styles")) {
			const style = document.createElement("style");
			style.id = "guestbook-form-styles";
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
		const handleSubmit = async (e) => {
			e.preventDefault();
			if (!name.value.trim() || !message.value.trim()) {
				alert("Please fill in both fields");
				return;
			}
			isSubmitting.value = true;
			try {
				const response = await fetch("/api/guestbook/entries", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						name: name.value,
						message: message.value,
						color: color.value
					})
				});
				if (response.ok || response.status === 202) {
					const data = await response.json().catch(() => ({}));
					name.value = "";
					message.value = "";
					color.value = "#4a90e2";
					isExpanded.value = false;
					if (!data.queued) window.dispatchEvent(new CustomEvent("guestbook-updated"));
				} else throw new Error("Failed to submit entry");
			} catch (err) {
				console.error("Failed to submit entry:", err);
				alert("Failed to submit entry. Please try again.");
			} finally {
				isSubmitting.value = false;
			}
		};
		const handleToggle = () => {
			isExpanded.value = !isExpanded.value;
			if (!isExpanded.value) {
				name.value = "";
				message.value = "";
				color.value = "#4a90e2";
			}
		};
		const Component = () => {
			return html`
        <div class="form-wrapper ${isExpanded.value ? "expanded" : "collapsed"}" style=${{
				marginTop: "1rem",
				textAlign: "right"
			}}>
          ${!isExpanded.value ? html`
            <button
              onClick=${handleToggle}
              aria-expanded="${isExpanded.value}"
              aria-label="Open guestbook sign form"
              style=${{
				padding: "0.75rem 1.5rem",
				display: "inline-block",
				backgroundColor: "rgba(255, 176, 0, 0.2)",
				color: "#ffb000",
				border: "2px solid #ffb000",
				borderRadius: "8px",
				fontSize: "1rem",
				fontWeight: "bold",
				cursor: "pointer",
				transition: "all 0.2s",
				boxShadow: "0 0 10px rgba(255, 176, 0, 0.5)",
				textShadow: "0 0 5px #ffb000",
				fontFamily: "'Courier New', monospace"
			}}

            >
              ✏️ Sign the Guestbook
            </button>
          ` : html`
            <form onSubmit=${handleSubmit} aria-label="Sign the guestbook form" style=${{
				padding: "1.5rem",
				border: "2px solid #ffb000",
				borderRadius: "8px",
				backgroundColor: "rgba(255, 176, 0, 0.05)",
				fontFamily: "'Courier New', monospace",
				boxShadow: "0 0 20px rgba(255, 176, 0, 0.3)"
			}}>
              <div style=${{
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center",
				marginBottom: "1rem"
			}}>
                <h3 style=${{
				margin: 0,
				color: "#ffb000",
				textShadow: "0 0 5px #ffb000"
			}}>Sign the Guestbook</h3>
                <button
                  type="button"
                  onClick=${handleToggle}
                  aria-label="Close form"
                  style=${{
				padding: "0.5rem 1rem",
				backgroundColor: "rgba(0, 0, 0, 0.3)",
				color: "#0f0",
				border: "1px solid #0f0",
				border: "none",
				borderRadius: "4px",
				cursor: "pointer",
				fontWeight: "bold"
			}}
                >
                  Cancel
                </button>
              </div>
              
              <div style=${{ marginBottom: "1rem" }}>
                <label for="guestbook-name" style=${{
				display: "block",
				marginBottom: "0.5rem",
				fontWeight: "bold",
				color: "#0f0"
			}}>
                  Your Name:
                </label>
                <input
                  id="guestbook-name"
                  type="text"
                  value=${name.value}
                  onInput=${(e) => name.value = e.target.value}
                  placeholder="Enter your name"
                  disabled=${isSubmitting.value}
                  required
                  aria-required="true"
                  style=${{
				width: "100%",
				padding: "0.5rem",
				border: "1px solid #0f0",
				borderRadius: "4px",
				fontSize: "1rem",
				boxSizing: "border-box",
				backgroundColor: "rgba(0, 255, 255, 0.05)",
				color: "#0f0",
				fontFamily: "'Courier New', monospace"
			}}
                />
              </div>

              <div style=${{ marginBottom: "1rem" }}>
                <label for="guestbook-message" style=${{
				display: "block",
				marginBottom: "0.5rem",
				fontWeight: "bold",
				color: "#0f0"
			}}>
                  Your Message:
                </label>
                <textarea
                  id="guestbook-message"
                  value=${message.value}
                  onInput=${(e) => message.value = e.target.value}
                  placeholder="Leave a message..."
                  disabled=${isSubmitting.value}
                  rows="4"
                  required
                  aria-required="true"
                  style=${{
				width: "100%",
				padding: "0.5rem",
				border: "1px solid #0f0",
				borderRadius: "4px",
				fontSize: "1rem",
				fontFamily: "'Courier New', monospace",
				boxSizing: "border-box",
				resize: "vertical",
				backgroundColor: "rgba(0, 255, 255, 0.05)",
				color: "#0f0"
			}}
                />
              </div>

              <div style=${{
				display: "flex",
				justifyContent: "space-between",
				alignItems: "flex-end"
			}}>
                <button
                  type="submit"
                  disabled=${isSubmitting.value}
                  aria-label="Submit guestbook entry"
                  aria-busy=${isSubmitting.value}
                  style=${{
				padding: "0.75rem 2rem",
				backgroundColor: isSubmitting.value ? "rgba(100, 100, 100, 0.3)" : "rgba(255, 176, 0, 0.2)",
				color: isSubmitting.value ? "#666" : "#ffb000",
				border: `2px solid ${isSubmitting.value ? "#666" : "#ffb000"}`,
				textShadow: isSubmitting.value ? "none" : "0 0 5px #ffb000",
				boxShadow: isSubmitting.value ? "none" : "0 0 10px rgba(255, 176, 0, 0.5)",
				borderRadius: "4px",
				fontSize: "1rem",
				fontWeight: "bold",
				cursor: isSubmitting.value ? "not-allowed" : "pointer",
				transition: "background-color 0.2s"
			}}
                >
                  ${isSubmitting.value ? "Submitting..." : "Sign Guestbook"}
                </button>

                <div style=${{
				display: "flex",
				alignItems: "center",
				gap: "0.75rem"
			}}>
                  <label for="guestbook-color" style=${{
				fontWeight: "bold",
				color: "#0f0",
				fontSize: "0.9rem"
			}}>
                    Color:
                  </label>
                  <input
                    id="guestbook-color"
                    type="color"
                    value=${color.value}
                    onInput=${(e) => color.value = e.target.value}
                    disabled=${isSubmitting.value}
                    aria-label="Choose entry border color"
                    style=${{
				width: "50px",
				height: "35px",
				border: "2px solid #ccc",
				borderRadius: "4px",
				cursor: isSubmitting.value ? "not-allowed" : "pointer"
			}}
                  />
                  <span style=${{
				padding: "0.4rem 0.8rem",
				backgroundColor: color.value,
				color: "#fff",
				borderRadius: "4px",
				fontSize: "0.85rem",
				fontWeight: "bold",
				textShadow: "1px 1px 2px rgba(0,0,0,0.3)"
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
};
customElements.define("guestbook-form", GuestbookForm);

//#endregion
//#region src/components/guestbook-list.ts
const entries = signal([]);
const isLoading = signal(true);
var GuestbookList = class extends HTMLElement {
	container;
	connectedCallback() {
		this.fetchEntries();
		window.addEventListener("guestbook-updated", () => {
			this.fetchEntries();
		});
		this.container = document.createElement("div");
		this.insertBefore(this.container, this.firstChild);
		const Component = () => {
			if (isLoading.value) return html`<div>Loading entries...</div>`;
			return html`
        <div role="feed" aria-label="Guestbook entries" style=${{ fontFamily: "'Courier New', monospace" }}>
          <h2 style=${{
				margin: "0 0 1rem 0",
				color: "#0f0",
				textShadow: "0 0 10px #0f0"
			}}>Guestbook Entries</h2>
          
          ${entries.value.length === 0 ? html`
            <div style=${{
				padding: "2rem",
				textAlign: "center",
				color: "#888"
			}}>
              No entries yet. Be the first to sign!
            </div>
          ` : html`
            <div>
              ${entries.value.map((entry) => html`
                <div key=${entry.id} role="article" aria-label="Entry by ${entry.name}" style=${{
				padding: "1rem",
				marginBottom: "1rem",
				border: `2px solid ${entry.color || "#0f0"}`,
				borderRadius: "8px",
				backgroundColor: "rgba(10, 14, 39, 0.6)",
				boxShadow: `0 0 10px ${entry.color || "#0ff"}40`
			}}>
                  <div style=${{
				display: "flex",
				justifyContent: "space-between",
				marginBottom: "0.5rem"
			}}>
                    <strong style=${{ color: entry.color || "#4a90e2" }}>${entry.name}</strong>
                    <span style=${{
				color: "#aaa",
				fontSize: "0.9rem"
			}}>
                      ${new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style=${{
				color: "#ccc",
				lineHeight: "1.5"
			}}>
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
//#region src/components/offline-indicator.ts
const isOnline = signal(navigator.onLine);
const queueCount = signal(0);
var OfflineIndicator = class extends HTMLElement {
	connectedCallback() {
		const updateOnlineStatus = () => {
			isOnline.value = navigator.onLine;
		};
		window.addEventListener("online", updateOnlineStatus);
		window.addEventListener("offline", updateOnlineStatus);
		navigator.serviceWorker?.addEventListener("message", (event) => {
			if (event.data.type === "queue-updated") queueCount.value = event.data.count;
		});
		this.checkQueueCount();
		const Component = () => {
			return html`
        <div style=${{
				position: "fixed",
				top: "20px",
				right: "20px",
				padding: "0.75rem 1rem",
				borderRadius: "8px",
				display: "flex",
				alignItems: "center",
				gap: "0.5rem",
				fontSize: "0.9rem",
				fontWeight: "bold",
				fontFamily: "'Courier New', monospace",
				zIndex: 9999,
				backgroundColor: isOnline.value ? "rgba(0, 255, 0, 0.1)" : "rgba(255, 165, 0, 0.1)",
				border: `2px solid ${isOnline.value ? "#0f0" : "#ffa500"}`,
				boxShadow: `0 0 15px ${isOnline.value ? "rgba(0, 255, 0, 0.3)" : "rgba(255, 165, 0, 0.3)"}`,
				color: isOnline.value ? "#0f0" : "#ffa500",
				transition: "all 0.3s ease"
			}}>
          <span style=${{ fontSize: "1.2rem" }}>
            ${isOnline.value ? "🞶" : "📴"}
          </span>
          <span>
            ${isOnline.value ? "Online" : "Offline"}
          </span>
          ${queueCount.value > 0 ? html`
            <span style=${{
				marginLeft: "0.5rem",
				padding: "0.25rem 0.5rem",
				backgroundColor: "rgba(255, 165, 0, 0.3)",
				borderRadius: "4px",
				fontSize: "0.8rem"
			}}>
              ${queueCount.value} queued
            </span>
          ` : null}
        </div>
      `;
		};
		const update = () => {
			render(Component(), this);
		};
		isOnline.subscribe(update);
		queueCount.subscribe(update);
		update();
		this.cleanup = () => {
			window.removeEventListener("online", updateOnlineStatus);
			window.removeEventListener("offline", updateOnlineStatus);
		};
	}
	disconnectedCallback() {
		if (this.cleanup) this.cleanup();
	}
	async checkQueueCount() {
		try {
			const store = (await this.openDB()).transaction("offline-queue", "readonly").objectStore("offline-queue");
			queueCount.value = await new Promise((resolve) => {
				const countRequest = store.count();
				countRequest.onsuccess = () => resolve(countRequest.result);
				countRequest.onerror = () => resolve(0);
			});
		} catch (err) {
			queueCount.value = 0;
		}
	}
	openDB() {
		return new Promise((resolve, reject) => {
			const request = indexedDB.open("guestbook-offline", 1);
			request.onerror = () => reject(request.error);
			request.onsuccess = () => resolve(request.result);
			request.onupgradeneeded = (event) => {
				const db = event.target.result;
				if (!db.objectStoreNames.contains("offline-queue")) {
					const store = db.createObjectStore("offline-queue", {
						keyPath: "id",
						autoIncrement: true
					});
					store.createIndex("timestamp", "timestamp");
					store.createIndex("synced", "synced");
				}
			};
		});
	}
};
customElements.define("offline-indicator", OfflineIndicator);

//#endregion
//#region src/service-worker-manager.ts
/**
* Service Worker Manager
* Handles registration, offline detection, and sync coordination
*/
var ServiceWorkerManager = class {
	registration = null;
	async register() {
		if (!("serviceWorker" in navigator)) {
			console.warn("Service Workers not supported");
			return;
		}
		try {
			this.registration = await navigator.serviceWorker.register("/service-worker.js");
			console.log("✅ Service Worker registered:", this.registration.scope);
			this.registration.addEventListener("updatefound", () => {
				const newWorker = this.registration?.installing;
				console.log("🔄 Service Worker update found");
				newWorker?.addEventListener("statechange", () => {
					if (newWorker.state === "activated") {
						console.log("✨ Service Worker updated and activated");
						this.notifyUpdate();
					}
				});
			});
			navigator.serviceWorker.addEventListener("message", (event) => {
				this.handleServiceWorkerMessage(event.data);
			});
			if ("sync" in this.registration) console.log("✅ Background Sync API available");
			this.setupNetworkListeners();
		} catch (error) {
			console.error("❌ Service Worker registration failed:", error);
		}
	}
	setupNetworkListeners() {
		window.addEventListener("online", () => {
			console.log("🌐 Back online - syncing queued entries");
			this.showNotification("Back online! Syncing your entries...", "success");
			this.syncNow();
		});
		window.addEventListener("offline", () => {
			console.log("📴 Offline - entries will be queued");
			this.showNotification("You're offline. Your entries will be saved and synced when you're back online.", "warning");
		});
		if (!navigator.onLine) this.showNotification("You're currently offline. Your entries will be saved and synced later.", "warning");
	}
	handleServiceWorkerMessage(data) {
		switch (data.type) {
			case "entry-queued":
				console.log("📦 Entry queued for sync:", data.data);
				this.showNotification("Entry saved! Will sync when online.", "info");
				break;
			case "entry-synced":
				console.log("✅ Entry synced:", data.data);
				this.showNotification("Entry synced successfully!", "success");
				window.dispatchEvent(new CustomEvent("guestbook-updated"));
				break;
		}
	}
	async syncNow() {
		if (!this.registration) return;
		if ("sync" in this.registration) try {
			await this.registration.sync.register("sync-guestbook");
			console.log("🔄 Background sync registered");
			return;
		} catch (error) {
			console.warn("Background sync failed, using manual sync:", error);
		}
		if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: "SYNC_NOW" });
	}
	notifyUpdate() {
		this.showNotification("App updated! Refresh to get the latest version.", "info");
	}
	showNotification(message$1, type) {
		let notification = document.getElementById("sw-notification");
		if (!notification) {
			notification = document.createElement("div");
			notification.id = "sw-notification";
			document.body.appendChild(notification);
		}
		const colors = {
			success: "#0f0",
			info: "#4a90e2",
			warning: "#ffb000",
			error: "#ff0000"
		};
		notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: rgba(0, 0, 0, 0.9);
      color: ${colors[type]};
      border: 2px solid ${colors[type]};
      border-radius: 8px;
      box-shadow: 0 0 20px ${colors[type]};
      z-index: 10000;
      font-family: 'Courier New', monospace;
      font-size: 0.9rem;
      max-width: 300px;
      animation: slideIn 0.3s ease-out;
    `;
		notification.textContent = message$1;
		if (!document.getElementById("sw-notification-styles")) {
			const style = document.createElement("style");
			style.id = "sw-notification-styles";
			style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
			document.head.appendChild(style);
		}
		setTimeout(() => {
			if (notification && notification.parentElement) {
				notification.style.animation = "slideIn 0.3s ease-out reverse";
				setTimeout(() => notification?.remove(), 300);
			}
		}, 5e3);
	}
};
const swManager = new ServiceWorkerManager();

//#endregion
//#region src/client.ts
console.log("📖 Guestbook app loaded!");
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => {
	swManager.register();
});
else swManager.register();

//#endregion
export {  };