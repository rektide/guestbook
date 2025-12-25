import{signal as e}from"@preact/signals";import{render as t}from"preact";import{html as n}from"htm/preact";const r=e(0);var i=class extends HTMLElement{connectedCallback(){this.fetchCount(),this.incrementCount();let e=this.attachShadow({mode:`open`}),i=document.createElement(`div`);e.appendChild(i);let a=()=>n`
      <div style=${{padding:`1rem`,border:`2px solid #4a90e2`,borderRadius:`8px`,textAlign:`center`,backgroundColor:`#f0f8ff`,fontFamily:`system-ui, sans-serif`}}>
        <h3 style=${{margin:`0 0 0.5rem 0`,color:`#333`}}>Total Visitors</h3>
        <div style=${{fontSize:`2rem`,fontWeight:`bold`,color:`#4a90e2`}}>
          ${r.value.toLocaleString()}
        </div>
      </div>
    `,o=()=>{t(a(),i)};r.subscribe(o),o()}async fetchCount(){try{r.value=(await(await fetch(`/api/visitor-count`)).json()).count}catch(e){console.error(`Failed to fetch visitor count:`,e)}}async incrementCount(){try{r.value=(await(await fetch(`/api/visitor-count`,{method:`POST`})).json()).count}catch(e){console.error(`Failed to increment visitor count:`,e)}}};customElements.define(`visitor-counter`,i);const a=e(0),o=e(!0);var s=class extends HTMLElement{connectedCallback(){let e=this.getUserId();this.trackVisit(e);let r=this.attachShadow({mode:`open`}),i=document.createElement(`div`);r.appendChild(i);let s=()=>o.value?n`<div>Loading...</div>`:n`
        <div style=${{padding:`1rem`,border:`2px solid #e27a4a`,borderRadius:`8px`,textAlign:`center`,backgroundColor:`#fff8f0`,fontFamily:`system-ui, sans-serif`,marginBottom:`1rem`}}>
          <div style=${{fontSize:`1.2rem`,fontWeight:`bold`,color:`#e27a4a`}}>
            ${a.value===1?`Welcome to our guestbook! 👋`:`Welcome back! This is visit #${a.value} 🎉`}
          </div>
        </div>
      `,c=()=>{t(s(),i)};a.subscribe(c),o.subscribe(c),c()}getUserId(){let e=localStorage.getItem(`guestbook_user_id`);return e||(e=`user_`+Math.random().toString(36).substring(2,15),localStorage.setItem(`guestbook_user_id`,e)),e}async trackVisit(e){try{a.value=(await(await fetch(`/api/user-visit`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({userId:e})})).json()).count}catch(e){console.error(`Failed to track visit:`,e)}finally{o.value=!1}}};customElements.define(`welcome-back`,s);const c=e(``),l=e(``),u=e(!1);var d=class extends HTMLElement{connectedCallback(){let e=this.attachShadow({mode:`open`}),r=document.createElement(`div`);e.appendChild(r);let i=async e=>{if(e.preventDefault(),!c.value.trim()||!l.value.trim()){alert(`Please fill in both fields`);return}u.value=!0;try{(await fetch(`/api/entries`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({name:c.value,message:l.value})})).ok&&(c.value=``,l.value=``,window.dispatchEvent(new CustomEvent(`guestbook-updated`)))}catch(e){console.error(`Failed to submit entry:`,e),alert(`Failed to submit entry. Please try again.`)}finally{u.value=!1}},a=()=>n`
      <form onSubmit=${i} style=${{padding:`1.5rem`,border:`2px solid #4ae2a0`,borderRadius:`8px`,backgroundColor:`#f0fff8`,fontFamily:`system-ui, sans-serif`,marginBottom:`2rem`}}>
        <h2 style=${{margin:`0 0 1rem 0`,color:`#333`}}>Sign the Guestbook</h2>
        
        <div style=${{marginBottom:`1rem`}}>
          <label style=${{display:`block`,marginBottom:`0.5rem`,fontWeight:`bold`,color:`#555`}}>
            Your Name:
          </label>
          <input
            type="text"
            value=${c.value}
            onInput=${e=>c.value=e.target.value}
            placeholder="Enter your name"
            disabled=${u.value}
            style=${{width:`100%`,padding:`0.5rem`,border:`1px solid #ccc`,borderRadius:`4px`,fontSize:`1rem`,boxSizing:`border-box`}}
          />
        </div>

        <div style=${{marginBottom:`1rem`}}>
          <label style=${{display:`block`,marginBottom:`0.5rem`,fontWeight:`bold`,color:`#555`}}>
            Your Message:
          </label>
          <textarea
            value=${l.value}
            onInput=${e=>l.value=e.target.value}
            placeholder="Leave a message..."
            disabled=${u.value}
            rows="4"
            style=${{width:`100%`,padding:`0.5rem`,border:`1px solid #ccc`,borderRadius:`4px`,fontSize:`1rem`,fontFamily:`system-ui, sans-serif`,boxSizing:`border-box`,resize:`vertical`}}
          />
        </div>

        <button
          type="submit"
          disabled=${u.value}
          style=${{padding:`0.75rem 2rem`,backgroundColor:u.value?`#ccc`:`#4ae2a0`,color:`#fff`,border:`none`,borderRadius:`4px`,fontSize:`1rem`,fontWeight:`bold`,cursor:u.value?`not-allowed`:`pointer`,transition:`background-color 0.2s`}}
        >
          ${u.value?`Submitting...`:`Sign Guestbook`}
        </button>
      </form>
    `,o=()=>{t(a(),r)};c.subscribe(o),l.subscribe(o),u.subscribe(o),o()}};customElements.define(`guestbook-form`,d);const f=e([]),p=e(!0);var m=class extends HTMLElement{connectedCallback(){this.fetchEntries(),window.addEventListener(`guestbook-updated`,()=>{this.fetchEntries()});let e=this.attachShadow({mode:`open`}),r=document.createElement(`div`);e.appendChild(r);let i=()=>p.value?n`<div>Loading entries...</div>`:f.value.length===0?n`
          <div style=${{padding:`2rem`,textAlign:`center`,color:`#888`,fontFamily:`system-ui, sans-serif`}}>
            No entries yet. Be the first to sign!
          </div>
        `:n`
        <div style=${{fontFamily:`system-ui, sans-serif`}}>
          <h2 style=${{margin:`0 0 1rem 0`,color:`#333`}}>Guestbook Entries</h2>
          <div>
            ${f.value.map(e=>n`
              <div key=${e.id} style=${{padding:`1rem`,marginBottom:`1rem`,border:`1px solid #ddd`,borderRadius:`8px`,backgroundColor:`#fff`}}>
                <div style=${{display:`flex`,justifyContent:`space-between`,marginBottom:`0.5rem`}}>
                  <strong style=${{color:`#4a90e2`}}>${e.name}</strong>
                  <span style=${{color:`#888`,fontSize:`0.9rem`}}>
                    ${new Date(e.timestamp).toLocaleString()}
                  </span>
                </div>
                <div style=${{color:`#555`,lineHeight:`1.5`}}>
                  ${e.message}
                </div>
              </div>
            `)}
          </div>
        </div>
      `,a=()=>{t(i(),r)};f.subscribe(a),p.subscribe(a),a()}async fetchEntries(){try{f.value=await(await fetch(`/api/entries`)).json()}catch(e){console.error(`Failed to fetch entries:`,e)}finally{p.value=!1}}};customElements.define(`guestbook-list`,m),console.log(`📖 Guestbook app loaded!`);export{};