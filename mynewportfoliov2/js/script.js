document.addEventListener('DOMContentLoaded', () => {
    const contentArea = document.getElementById('content-area');
    const navLinks = document.querySelectorAll('#main-nav a');

    // Function to handle the AJAX loading
    function loadContent(pageName) {
        // Construct the file path
        const filePath = `content/${pageName}.html`;

        fetch(filePath)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.text(); // Get the response as plain text
            })
            .then(html => {
                // 1. Insert the loaded HTML into the content area
                contentArea.innerHTML = html;
                
                // 2. Update the URL
                history.pushState({ page: pageName }, '', `#${pageName}`);

                // 3. === IMPORTANT: Call the setup function for the Contact page ===
                if (pageName === 'contact') {
                    setupContactForm(); // Attach event listeners ONLY after the form exists
                }
            })
            .catch(error => {
                contentArea.innerHTML = `<section><h2>Error Loading Content</h2><p>Could not load the ${pageName} section. Please try again.</p></section>`;
                console.error('Fetch error:', error);
            });
    }

    // Event listeners for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {

            const pageName = e.target.getAttribute('data-page');

            if (pageName) {
                e.preventDefault();
                
                loadContent(pageName);

            } 
          
        });
    });

    // Handle initial load and browser back/forward buttons
    const initialPage = window.location.hash ? window.location.hash.substring(1) : 'about';
    loadContent(initialPage);

    window.addEventListener('popstate', (e) => {
        const page = e.state ? e.state.page : 'about';
        loadContent(page);
    });
});

// Function to serialize form data into the Netlify-required format
function encode(data) {
    return Object.keys(data)
        .map(key => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
        .join("&");
}

function setupContactForm() {
    const form = document.getElementById('contact-form');
    // Get the element where success/error messages will be displayed
    const formMessage = document.getElementById('form-message');

    if (!form) return; 

    form.addEventListener('submit', (e) => {
        e.preventDefault(); 
        
        const button = form.querySelector('.submit-button');
        button.textContent = 'Sending...';
        button.disabled = true;
        formMessage.textContent = ''; 

        // 1. Collect all form data
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => (data[key] = value));

        // 2. Send data to Netlify endpoint
        fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            // The body uses the encoded data, including the hidden 'form-name'
            body: encode(data) 
        })
        .then(response => {
            // Re-enable button
            button.disabled = false;
            button.textContent = 'Send Message';
            
            if (response.ok) {
                // Success
                formMessage.textContent = "✅ Message sent successfully! I will be in touch soon.";
                formMessage.style.color = 'var(--color-accent)'; 
                form.reset(); 
            } else {
                // Server-side Error
                formMessage.textContent = "❌ Submission failed. Check your Netlify settings.";
                formMessage.style.color = '#ff6b6b'; 
            }
        })
        .catch(error => {
            // Network Error
            console.error('Submission Error:', error);
            button.disabled = false;
            button.textContent = 'Send Message';
            formMessage.textContent = "❌ Network error. Please check your connection.";
            formMessage.style.color = '#ff6b6b';
        });
    });
}