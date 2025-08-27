// Supabase Configuration
const supabaseUrl = 'https://ocgkpztalvlwdvyjmyrv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jZ2twenRhbHZsd2R2eWpteXJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE4MzU0MjgsImV4cCI6MjA2NzQxMTQyOH0.pgVwZ8u5pQDw7EYjLP3SJ1DXlX0luP8Q9n4mbRDKaRI';
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

// Agent configurations
const agents = {
    ezrai: {
        name: 'EZRAI',
        endpoint: '/api/ezrai',
        initialMessage: "Hey, Nick is currently building this out i will be online soon"
    },
    seb: {
        name: 'SEB',
        endpoint: '/api/seb',
        initialMessage: "Hey, Nick is currently building this out i will be online soon"
    },
    recruiter: {
        name: 'THE RECRUITER',
        endpoint: '/api/recruiter',
        initialMessage: "Hey, Nick is currently building this out i will be online soon"
    }
};

// Current active agent
let currentAgent = null;

// Smooth scroll function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Open agent chat
function openAgentChat(agentId) {
    currentAgent = agents[agentId];
    const modal = document.getElementById('chat-modal');
    const agentNameEl = document.getElementById('chat-agent-name');
    const messagesEl = document.getElementById('chat-messages');
    
    // Set agent name
    agentNameEl.textContent = currentAgent.name;
    
    // Clear previous messages and add initial message
    messagesEl.innerHTML = `
        <div class="message agent-message">
            <p>${currentAgent.initialMessage}</p>
        </div>
    `;
    
    // Show modal
    modal.classList.add('active');
    
    // Disable input and send button since agents are offline
    const chatInput = document.getElementById('chat-input');
    const chatForm = document.getElementById('chat-form');
    const sendButton = chatForm.querySelector('.chat-send');
    
    chatInput.disabled = true;
    chatInput.placeholder = 'Agent is offline...';
    sendButton.disabled = true;
}

// Close agent chat
function closeAgentChat() {
    const modal = document.getElementById('chat-modal');
    modal.classList.remove('active');
    currentAgent = null;
}

// Add message to chat
function addMessage(message, isUser = false) {
    const messagesEl = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'agent-message'}`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    messagesEl.appendChild(messageDiv);
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Simulate agent response (replace with actual API calls)
async function getAgentResponse(message) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Agent-specific responses (replace with actual API calls)
    const responses = {
        ezrai: "I'm analyzing the company structure. In a real implementation, I would connect to the LinkedIn API and return detailed team mapping data.",
        seb: "I'm reviewing the profile for red flags. In production, this would analyze the LinkedIn profile and return specific insights and interview questions.",
        recruiter: "I'm searching for relevant jobs and candidates. This would normally connect to Indeed and LinkedIn APIs to return real results."
    };
    
    return responses[Object.keys(agents).find(key => agents[key] === currentAgent)] || 
           "I'm processing your request. In production, this would make an actual API call.";
}

// Handle chat form submission
document.getElementById('chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message || !currentAgent) return;
    
    // Add user message
    addMessage(message, true);
    input.value = '';
    
    // Add loading message
    addMessage('Processing...', false);
    
    try {
        // Get agent response (replace with actual API call)
        const response = await getAgentResponse(message);
        
        // Remove loading message
        const messages = document.querySelector('.chat-messages');
        messages.removeChild(messages.lastChild);
        
        // Add agent response
        addMessage(response, false);
    } catch (error) {
        // Remove loading message
        const messages = document.querySelector('.chat-messages');
        messages.removeChild(messages.lastChild);
        
        // Add error message
        addMessage('Sorry, I encountered an error. Please try again.', false);
    }
});

// Handle contact form submission
document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Handle checkbox - FormData doesn't include unchecked checkboxes
    data.notify = document.getElementById('notify-checkbox').checked;
    
    // Show loading state
    const submitBtn = e.target.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    try {
        // Make.com webhook URL
        const webhookUrl = 'https://hook.eu2.make.com/n3ju28cpyenfs6cr7eyrotpe0oix8mod';
        
        // Send form data to webhook
        const response = await fetch(webhookUrl, {
            method: 'POST',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            // Success - hide form and show success message
            const formContainer = document.querySelector('.contact-form');
            const successMessage = document.getElementById('success-message');
            
            formContainer.style.display = 'none';
            successMessage.style.display = 'block';
            
            // Reset form for next time
            e.target.reset();
            
            // Reset button state
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        } else {
            throw new Error('Failed to send message');
        }
    } catch (error) {
        // Error handling
        console.error('Form submission error:', error);
        submitBtn.textContent = 'Error - Please try again';
        submitBtn.disabled = false;
        
        setTimeout(() => {
            submitBtn.textContent = originalText;
        }, 3000);
    }
});

// Load LinkedIn posts (placeholder - replace with actual API)
async function loadLinkedInPosts() {
    // This would be replaced with actual LinkedIn API integration
    const postsContainer = document.getElementById('linkedin-posts');
    
    // Placeholder posts are already in HTML
    // In production, you would fetch and render posts here
}

// Close modal on outside click
document.getElementById('chat-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeAgentChat();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('chat-modal').classList.contains('active')) {
        closeAgentChat();
    }
});

// Navbar scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > lastScroll && currentScroll > 100) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }
    
    lastScroll = currentScroll;
});

// Mobile menu functions
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburger = document.querySelector('.hamburger');
    mobileMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburger = document.querySelector('.hamburger');
    mobileMenu.classList.remove('active');
    hamburger.classList.remove('active');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    // Check auth state
    checkAuthState();
    
    // Set up Supabase auth state listener
    supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth state changed:', event, session);
        
        if (event === 'SIGNED_IN' && session) {
            const userInfo = {
                id: session.user.id,
                email: session.user.email,
                user_metadata: session.user.user_metadata || {}
            };
            localStorage.setItem('user', JSON.stringify(userInfo));
            updateLoginIcon(userInfo);
            showAdminDashboard();
        } else if (event === 'SIGNED_OUT') {
            localStorage.removeItem('user');
            // Reset UI to logged out state
            const loginIcons = document.querySelectorAll('.login-icon');
            loginIcons.forEach(loginIcon => {
                if (loginIcon) {
                    loginIcon.classList.remove('user-logged-in', 'dropdown-open');
                    loginIcon.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    `;
                    loginIcon.onclick = (e) => openLoginModal(e);
                }
            });
            removeDashboardLink();
            showMainSite();
        }
    });
    
    // Load LinkedIn posts
    loadLinkedInPosts();
    
    // Add smooth scroll to all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        const mobileMenu = document.getElementById('mobileMenu');
        const hamburger = document.querySelector('.hamburger');
        
        if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
            mobileMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
        
        // Close user dropdown when clicking outside
        const loginIcon = document.querySelector('.login-icon');
        if (loginIcon && loginIcon.classList.contains('user-logged-in') && 
            !loginIcon.contains(e.target)) {
            closeUserDropdown();
        }
    });
    
    // AI Typewriter effect for credibility section
    const typewriterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const typewriters = entry.target.querySelectorAll('.typewriter');
                let currentElement = 0;
                let cursor = null;
                
                // Create cursor element
                function createCursor() {
                    cursor = document.createElement('span');
                    cursor.className = 'typing-cursor';
                    cursor.innerHTML = '|';
                    return cursor;
                }
                
                async function typeText(element, text) {
                    element.textContent = '';
                    
                    // Add cursor to current element
                    if (!cursor) cursor = createCursor();
                    element.appendChild(cursor);
                    
                    for (let i = 0; i < text.length; i++) {
                        // Insert character before cursor
                        const textNode = document.createTextNode(text[i]);
                        element.insertBefore(textNode, cursor);
                        
                        // Timing variations - faster speeds
                        let delay = currentElement === 0 ? 20 : 28; // Even faster: first line (20ms), then 28ms for rest
                        
                        // Pause at punctuation - reduced delays
                        if ('.!?'.includes(text[i])) {
                            delay = 64; // 20% faster than 80
                        } else if (',;:'.includes(text[i])) {
                            delay = 48; // 20% faster than 60
                        }
                        
                        // Add slight randomness for natural feel
                        delay += Math.random() * 8 - 4; // Less variation
                        
                        await new Promise(resolve => setTimeout(resolve, delay));
                    }
                    
                    // Remove cursor from current element when done
                    if (currentElement < typewriters.length - 1) {
                        element.removeChild(cursor);
                    }
                }
                
                async function typeNextElement() {
                    if (currentElement < typewriters.length) {
                        const element = typewriters[currentElement];
                        const text = element.getAttribute('data-text');
                        
                        await typeText(element, text);
                        
                        currentElement++;
                        
                        // Pause between paragraphs
                        if (currentElement < typewriters.length) {
                            const nextDelay = currentElement === 4 ? 160 : 240; // 20% faster delays between paragraphs
                            await new Promise(resolve => setTimeout(resolve, nextDelay));
                            typeNextElement();
                        }
                    }
                }
                
                // Start typing effect
                typeNextElement();
                typewriterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    
    const typingContainer = document.querySelector('.typing-container');
    if (typingContainer) {
        typewriterObserver.observe(typingContainer);
    }
    
    // Add animation on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all cards
    document.querySelectorAll('.agent-card, .post-card, .episode-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(card);
    });
    
    // Close login modal on outside click
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                closeLoginModal();
            }
        });
    }
    
    // Glowing edge effect mouse tracking for agent cards
    const agentCards = document.querySelectorAll('.agent-card');
    
    agentCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const deltaX = x - centerX;
            const deltaY = y - centerY;
            
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
            const distancePercent = (distance / maxDistance) * 100;
            
            const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
            
            card.style.setProperty('--pointer-d', distancePercent);
            card.style.setProperty('--pointer-°', angle + 'deg');
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.setProperty('--pointer-d', '0');
        });
    });
});

// API Configuration (to be implemented)
const API_CONFIG = {
    ezrai: {
        endpoint: '/api/ezrai/analyze',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
        }
    },
    seb: {
        endpoint: '/api/seb/analyze',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
        }
    },
    recruiter: {
        endpoint: '/api/recruiter/search',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
        }
    },
    linkedin: {
        endpoint: '/api/linkedin/posts',
        method: 'GET',
        headers: {
            'Authorization': 'Bearer YOUR_API_KEY'
        }
    },
    webhook: {
        contact: 'YOUR_CONTACT_WEBHOOK_URL'
    }
};

// Login Modal Functions
function openLoginModal(event) {
    if (event) {
        event.preventDefault();
    }
    const modal = document.getElementById('login-modal');
    modal.classList.add('active');
    
    // Add escape key listener
    document.addEventListener('keydown', handleLoginEscape);
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.classList.remove('active');
    
    // Remove escape key listener
    document.removeEventListener('keydown', handleLoginEscape);
}

function handleLoginEscape(e) {
    if (e.key === 'Escape') {
        closeLoginModal();
    }
}

// Handle login form submission
async function handleLoginSubmit(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Show loading state
    const submitBtn = event.target.querySelector('.btn-login-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing in...';
    submitBtn.disabled = true;
    
    try {
        // Attempt to sign in with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });
        
        if (error) {
            throw error;
        }
        
        // Successful login
        console.log('Login successful:', data.user);
        handleLoginSuccess({
            id: data.user.id,
            email: data.user.email,
            user_metadata: data.user.user_metadata || {}
        });
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.message || 'Login failed. Please check your credentials.', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Handle successful login
function handleLoginSuccess(userInfo) {
    console.log('Login successful:', userInfo);
    
    // Close the login modal
    closeLoginModal();
    
    // Update the login icon to show user is logged in
    updateLoginIcon(userInfo);
    
    // Show admin dashboard
    showAdminDashboard();
    
    // Show success message
    showNotification(`Welcome back, ${userInfo.email}!`, 'success');
}

// Show admin dashboard and hide main site
function showAdminDashboard() {
    document.getElementById('main-site').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    
    // Update login icon in admin dashboard
    const adminLoginIcon = document.querySelector('#admin-dashboard .login-icon');
    const mainLoginIcon = document.querySelector('#main-site .login-icon');
    if (adminLoginIcon && mainLoginIcon) {
        adminLoginIcon.innerHTML = mainLoginIcon.innerHTML;
        adminLoginIcon.className = mainLoginIcon.className;
        adminLoginIcon.onclick = mainLoginIcon.onclick;
    }
    
    // Initialize first mode if not already set
    if (!chatModes[currentChatMode].messages) {
        const messagesContainer = document.getElementById('admin-chat-messages');
        if (messagesContainer) {
            messagesContainer.innerHTML = `
                <div class="chat-message system-message">
                    <span class="message-prefix">The Recruiter:</span>
                    <span class="message-content">${getWelcomeMessage(currentChatMode)}</span>
                </div>
            `;
        }
    }
    
    // Check API key status
    checkApiKey();
    
    // Always focus on chat input (webhook doesn't need API key)
    setTimeout(() => {
        const chatInput = document.getElementById('admin-chat-input');
        if (chatInput) chatInput.focus();
    }, 100);
}

// Show main site and hide admin dashboard
function showMainSite() {
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('main-site').style.display = 'block';
    
    // Add dashboard link if user is logged in
    const user = localStorage.getItem('user');
    if (user) {
        addDashboardLink();
    }
}

// Add dashboard link to navigation when logged in
function addDashboardLink() {
    // Check if dashboard link already exists
    if (document.getElementById('dashboard-link')) return;
    
    // Find the nav-links container
    const navLinks = document.querySelector('#main-site .nav-links');
    if (!navLinks) return;
    
    // Create dashboard link
    const dashboardLi = document.createElement('li');
    dashboardLi.id = 'dashboard-link-container';
    dashboardLi.innerHTML = `
        <a href="#" id="dashboard-link" class="dashboard-link" onclick="showAdminDashboard(); return false;" title="Dashboard">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
        </a>
    `;
    
    // Insert before the login icon
    const loginIconLi = navLinks.querySelector('li:last-child');
    navLinks.insertBefore(dashboardLi, loginIconLi);
    
    // Also add to mobile menu
    const mobileNavLinks = document.querySelector('#main-site .mobile-nav-links');
    if (mobileNavLinks) {
        const mobileDashboardLi = document.createElement('li');
        mobileDashboardLi.innerHTML = `
            <a href="#" onclick="closeMobileMenu(); showAdminDashboard(); return false;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 0.5rem;">
                    <rect x="3" y="3" width="7" height="7"></rect>
                    <rect x="14" y="3" width="7" height="7"></rect>
                    <rect x="14" y="14" width="7" height="7"></rect>
                    <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
                Dashboard
            </a>
        `;
        // Insert after Contact
        const contactLi = mobileNavLinks.querySelector('li:nth-child(4)');
        contactLi.parentNode.insertBefore(mobileDashboardLi, contactLi.nextSibling);
    }
}

// Remove dashboard link when logging out
function removeDashboardLink() {
    const dashboardLink = document.getElementById('dashboard-link-container');
    if (dashboardLink) {
        dashboardLink.remove();
    }
    
    // Also remove from mobile menu
    const mobileDashboardLink = document.querySelector('.mobile-nav-links a[onclick*="showAdminDashboard"]');
    if (mobileDashboardLink) {
        mobileDashboardLink.parentElement.remove();
    }
}

// Update login icon to show logged in state
function updateLoginIcon(userInfo) {
    const loginIcons = document.querySelectorAll('.login-icon');
    
    loginIcons.forEach(loginIcon => {
    if (loginIcon) {
        // Get initials (first two letters of email username)
        const username = userInfo.email.split('@')[0];
        const initials = username.length > 1 ? 
            (username.charAt(0) + username.charAt(1)).toUpperCase() : 
            username.charAt(0).toUpperCase();
        
        loginIcon.innerHTML = `
            <div class="user-avatar">
                ${initials}
            </div>
            <div class="user-dropdown">
                <div class="dropdown-arrow"></div>
                <div class="dropdown-header">
                    <span class="dropdown-user-name">${username}</span>
                    <span class="dropdown-user-email">${userInfo.email}</span>
                </div>
                <div class="dropdown-divider"></div>
                <button class="dropdown-item" onclick="signOut()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    Sign out
                </button>
            </div>
        `;
        loginIcon.classList.add('user-logged-in');
        loginIcon.setAttribute('title', userInfo.email);
        
        // Change click handler to toggle dropdown
        loginIcon.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleUserDropdown();
        };
    }
    });
}

// Toggle user dropdown menu
function toggleUserDropdown() {
    const loginIcon = document.querySelector('.login-icon');
    console.log('Toggle dropdown called, loginIcon:', loginIcon);
    if (loginIcon) {
        loginIcon.classList.toggle('dropdown-open');
        console.log('Dropdown open?', loginIcon.classList.contains('dropdown-open'));
    }
}

// Close dropdown when clicking outside
function closeUserDropdown() {
    const loginIcon = document.querySelector('.login-icon');
    if (loginIcon && loginIcon.classList.contains('dropdown-open')) {
        loginIcon.classList.remove('dropdown-open');
    }
}

// Sign out function
async function signOut() {
    try {
        // Sign out from Supabase
        const { error } = await supabase.auth.signOut();
        
        if (error) {
            throw error;
        }
        
        // Clear stored user data
        localStorage.removeItem('user');
        
        // Reset all login icons
        const loginIcons = document.querySelectorAll('.login-icon');
        loginIcons.forEach(loginIcon => {
            if (loginIcon) {
                loginIcon.classList.remove('user-logged-in', 'dropdown-open');
                loginIcon.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                `;
                loginIcon.onclick = (e) => openLoginModal(e);
            }
        });
        
        showNotification('You have been signed out', 'info');
        
        // Remove dashboard link
        removeDashboardLink();
        
        // Show main site
        showMainSite();
        
    } catch (error) {
        console.error('Sign out error:', error);
        showNotification('Error signing out', 'error');
    }
}

// Show notification (helper function)
function showNotification(message, type = 'info') {
    // Create notification container
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // Format message in code style
    const prefix = type === 'success' ? '✓' : type === 'error' ? '✗' : '→';
    const codePrefix = type === 'success' ? 'success' : type === 'error' ? 'error' : 'info';
    
    notification.innerHTML = `
        <div class="notification-header">
            <span class="notification-prefix">// ${codePrefix}</span>
            <button class="notification-close">×</button>
        </div>
        <div class="notification-content">
            <span class="notification-icon">${prefix}</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger entrance animation
    setTimeout(() => {
        notification.classList.add('active');
    }, 10);
    
    // Auto-remove after 4 seconds
    const autoRemoveTimeout = setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
    
    // Allow manual close to cancel auto-remove
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        clearTimeout(autoRemoveTimeout);
        notification.classList.remove('active');
        setTimeout(() => notification.remove(), 300);
    });
}



// API Key Management (disabled for webhook)
function checkApiKey() {
    // Using webhook now, no API key needed
    const apiKeyContainer = document.getElementById('api-key-container');
    const chatMessages = document.getElementById('admin-chat-messages');
    const updateBtn = document.getElementById('update-api-key-btn');
    
    // Always show chat, hide API key input
    apiKeyContainer.style.display = 'none';
    chatMessages.style.display = 'block';
    updateBtn.style.display = 'none';
}

function saveApiKey() {
    const apiKeyInput = document.getElementById('api-key-input');
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
        showNotification('Please enter a valid API key', 'error');
        return;
    }
    
    if (!apiKey.startsWith('sk-ant-')) {
        showNotification('Invalid API key format. Claude API keys start with "sk-ant-"', 'error');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem('claude_api_key', apiKey);
    
    // Clear input
    apiKeyInput.value = '';
    
    // Update UI
    checkApiKey();
    
    showNotification('API key saved successfully', 'success');
}

function showApiKeyInput() {
    const apiKeyContainer = document.getElementById('api-key-container');
    const chatMessages = document.getElementById('admin-chat-messages');
    
    apiKeyContainer.style.display = 'block';
    chatMessages.style.display = 'none';
}

// N8N Webhook Integration
async function callClaudeAPI(messages) {
    const response = await fetch('https://recruitmentagenthub.app.n8n.cloud/webhook-test/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messages: [
                {role: "system", content: "You are 'The Recruiter', Nick's AI recruitment specialist. Be professional but friendly. Address Nick directly."},
                ...messages
            ]
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Webhook request failed');
    }
    
    const data = await response.json();
    return data.response || data.message || data;
}

// Mode-specific Claude API call
async function callClaudeAPIWithMode(messages, mode) {
    const systemPrompt = chatModes[mode].systemPrompt;
    
    const response = await fetch('https://recruitmentagenthub.app.n8n.cloud/webhook-test/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messages: [
                {role: "system", content: systemPrompt},
                ...messages
            ]
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Webhook request failed');
    }
    
    const data = await response.json();
    return data.response || data.message || data;
}

// Store conversation history for each mode
let chatModes = {
    candidates: {
        title: 'Candidate Specialist',
        systemPrompt: "You are 'The Recruiter - Candidate Specialist', Nick's AI recruitment assistant focused on candidate management. Help Nick search, qualify, and manage candidates. Be professional but friendly.",
        history: [],
        messages: []
    },
    bizdev: {
        title: 'Business Development',
        systemPrompt: "You are 'The Recruiter - Business Development', Nick's AI assistant for finding new clients and opportunities. Focus on lead generation, client outreach, and business growth strategies.",
        history: [],
        messages: []
    },
    ops: {
        title: 'Operations Manager',
        systemPrompt: "You are 'The Recruiter - Operations Manager', Nick's AI assistant for workflows and processes. Help with automation, efficiency improvements, and operational excellence.",
        history: [],
        messages: []
    },
    data: {
        title: 'Data Analyst',
        systemPrompt: "You are 'The Recruiter - Data Analyst', Nick's AI assistant for metrics and insights. Analyze recruitment data, provide insights, and help with data-driven decisions.",
        history: [],
        messages: []
    }
};

// Current active mode
let currentChatMode = 'candidates';

// Switch chat mode
function switchChatMode(mode) {
    // Save current chat messages to history
    const currentMessages = document.getElementById('admin-chat-messages').innerHTML;
    chatModes[currentChatMode].messages = currentMessages;
    
    // Update active button
    document.querySelectorAll('.chat-mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
    
    // Update current mode
    currentChatMode = mode;
    
    // Update title
    document.getElementById('active-mode-title').textContent = chatModes[mode].title;
    
    // Load chat history for new mode
    const messagesContainer = document.getElementById('admin-chat-messages');
    if (chatModes[mode].messages) {
        messagesContainer.innerHTML = chatModes[mode].messages;
    } else {
        // Initialize with welcome message for this mode
        messagesContainer.innerHTML = `
            <div class="chat-message system-message">
                <span class="message-prefix">The Recruiter:</span>
                <span class="message-content">${getWelcomeMessage(mode)}</span>
            </div>
        `;
    }
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Focus input
    document.getElementById('admin-chat-input').focus();
}

// Get welcome message for each mode
function getWelcomeMessage(mode) {
    const messages = {
        candidates: "Welcome back, Nick. I'm ready to help you search, qualify, and manage candidates. What do you need?",
        bizdev: "Let's find new clients and opportunities. What business development task can I help with today?",
        ops: "I'll help you streamline workflows and processes. What operational challenge are we solving?",
        data: "Ready to analyze your metrics and provide insights. What data would you like to explore?"
    };
    return messages[mode] || "How can I help you today?";
}

// Store conversation history (now mode-specific)
let conversationHistory = [];

// Admin chat functionality
async function sendAdminMessage(event) {
    event.preventDefault();
    
    const input = document.getElementById('admin-chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // No API key needed for webhook
    
    // Add user message to chat
    addAdminMessage(message, 'user');
    
    // Clear input
    input.value = '';
    
    // Add to mode-specific conversation history
    chatModes[currentChatMode].history.push({ role: 'user', content: message });
    
    // Keep only last 10 messages (5 exchanges) per mode
    if (chatModes[currentChatMode].history.length > 10) {
        chatModes[currentChatMode].history = chatModes[currentChatMode].history.slice(-10);
    }
    
    // Show typing indicator
    const typingMessage = addAdminMessage('<span class="typing-indicator"></span>', 'system');
    
    try {
        // Call Claude API with mode-specific system prompt
        const response = await callClaudeAPIWithMode(chatModes[currentChatMode].history, currentChatMode);
        
        // Remove typing indicator
        typingMessage.remove();
        
        // Add assistant response
        addAdminMessage(response, 'system');
        
        // Add to mode-specific conversation history
        chatModes[currentChatMode].history.push({ role: 'assistant', content: response });
        
    } catch (error) {
        // Remove typing indicator
        typingMessage.remove();
        
        // Show error message
        addAdminMessage(`Error: ${error.message}. Please try again.`, 'system');
        
        // Remove the failed user message from history
        chatModes[currentChatMode].history.pop();
        
        console.error('Claude API error:', error);
    }
}

// Add message to admin chat
function addAdminMessage(message, type) {
    const messagesContainer = document.getElementById('admin-chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;
    
    const prefix = type === 'user' ? 'Nick' : 'The Recruiter';
    messageDiv.innerHTML = `
        <span class="message-prefix">${prefix}:</span>
        <span class="message-content">${message}</span>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Return the message element for manipulation (e.g., removing typing indicator)
    return messageDiv;
}

// Check auth state and show appropriate view
async function checkAuthState() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
            // User is logged in
            const userInfo = {
                id: user.id,
                email: user.email,
                user_metadata: user.user_metadata || {}
            };
            
            // Store in localStorage for quick access
            localStorage.setItem('user', JSON.stringify(userInfo));
            
            // Update UI
            updateLoginIcon(userInfo);
            
            // Show admin dashboard if logged in
            showAdminDashboard();
        } else {
            // User is not logged in
            localStorage.removeItem('user');
            showMainSite();
        }
    } catch (error) {
        console.error('Error checking auth state:', error);
        localStorage.removeItem('user');
        showMainSite();
    }
}


// Export for use in other modules if needed
window.RecruitmentAgentHub = {
    agents,
    API_CONFIG,
    openAgentChat,
    closeAgentChat
};