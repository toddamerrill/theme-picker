import { WPTheme } from '../api/themes';

export const MOCK_THEMES: WPTheme[] = [
  {
    slug: 'astra',
    name: 'Astra',
    version: '4.6.4',
    author: 'Brainstorm Force',
    rating: 96,
    num_ratings: 7892,
    active_installs: 2000000,
    downloaded: 45000000,
    short_description: 'Astra is fast, fully customizable & beautiful WordPress theme suitable for blogs, personal portfolios, business websites & WooCommerce.',
    description: 'Astra is fast, fully customizable...',
    preview_url: 'https://wp-themes.com/astra/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/astra/screenshot.png',
    tags: { 'e-commerce': 'E-Commerce', blog: 'Blog', 'custom-colors': 'Custom Colors' },
    homepage: 'https://wordpress.org/themes/astra/',
  },
  {
    slug: 'kadence',
    name: 'Kadence WP',
    version: '1.1.36',
    author: 'Kadence WP',
    rating: 94,
    num_ratings: 3214,
    active_installs: 500000,
    downloaded: 8500000,
    short_description: 'Kadence is a fast, lightweight and customizable theme that lets you build and design your site.',
    description: 'Kadence is a fast, lightweight...',
    preview_url: 'https://wp-themes.com/kadence/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/kadence/screenshot.png',
    tags: { business: 'Business', portfolio: 'Portfolio' },
    homepage: 'https://wordpress.org/themes/kadence/',
  },
  {
    slug: 'generatepress',
    name: 'GeneratePress',
    version: '3.4.0',
    author: 'Tom Usborne',
    rating: 98,
    num_ratings: 4512,
    active_installs: 400000,
    downloaded: 6000000,
    short_description: 'GeneratePress is a fast, lightweight (less than 30kb of CSS), mobile responsive WordPress theme built with speed, SEO and usability in mind.',
    description: 'GeneratePress is a fast, lightweight...',
    preview_url: 'https://wp-themes.com/generatepress/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/generatepress/screenshot.png',
    tags: { blog: 'Blog', business: 'Business', 'custom-colors': 'Custom Colors' },
    homepage: 'https://wordpress.org/themes/generatepress/',
  },
  {
    slug: 'oceanwp',
    name: 'OceanWP',
    version: '3.5.2',
    author: 'OceanWP',
    rating: 94,
    num_ratings: 5678,
    active_installs: 700000,
    downloaded: 9000000,
    short_description: 'The Ocean theme is highly extendable and easy to use. Perfect for blog, portfolio or business website.',
    description: 'The Ocean theme is highly extendable...',
    preview_url: 'https://wp-themes.com/oceanwp/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/oceanwp/screenshot.png',
    tags: { 'e-commerce': 'E-Commerce', portfolio: 'Portfolio', business: 'Business' },
    homepage: 'https://wordpress.org/themes/oceanwp/',
  },
  {
    slug: 'twentytwentyfour',
    name: 'Twenty Twenty-Four',
    version: '1.2',
    author: 'the WordPress team',
    rating: 88,
    num_ratings: 892,
    active_installs: 300000,
    downloaded: 2000000,
    short_description: 'Twenty Twenty-Four is designed to be flexible, versatile and applicable to any website.',
    description: 'Twenty Twenty-Four is designed to be flexible...',
    preview_url: 'https://wp-themes.com/twentytwentyfour/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/twentytwentyfour/screenshot.png',
    tags: { blog: 'Blog', 'full-site-editing': 'Full Site Editing' },
    homepage: 'https://wordpress.org/themes/twentytwentyfour/',
  },
  {
    slug: 'hestia',
    name: 'Hestia',
    version: '3.1.0',
    author: 'Themeisle',
    rating: 90,
    num_ratings: 1234,
    active_installs: 100000,
    downloaded: 2500000,
    short_description: 'Hestia is a modern WordPress theme for professionals. It fits creative business, small businesses, startups, corporate, portfolio, and e-commerce.',
    description: 'Hestia is a modern WordPress theme...',
    preview_url: 'https://wp-themes.com/hestia/',
    screenshot_url: 'https://wp-themes.com/wp-content/themes/hestia/screenshot.png',
    tags: { business: 'Business', 'one-page': 'One Page', portfolio: 'Portfolio' },
    homepage: 'https://wordpress.org/themes/hestia/',
  },
];

export const MOCK_HTML = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Astra - Business WordPress Theme</title>
  <link rel="stylesheet" href="style.css">
</head>
<body class="home page-template-default">

  <!-- Site Header -->
  <header id="masthead" class="site-header" role="banner">
    <div class="container">
      <div class="site-branding">
        <a href="/" class="custom-logo-link">
          <img src="/assets/logo.svg" alt="Company Logo" class="custom-logo" width="200" height="60">
        </a>
      </div>
      <nav id="site-navigation" class="main-navigation" role="navigation" aria-label="Primary Menu">
        <ul class="nav-menu">
          <li class="menu-item current-menu-item"><a href="/">Home</a></li>
          <li class="menu-item menu-item-has-children">
            <a href="/about">About</a>
            <ul class="sub-menu">
              <li><a href="/about/team">Our Team</a></li>
              <li><a href="/about/story">Our Story</a></li>
            </ul>
          </li>
          <li class="menu-item"><a href="/services">Services</a></li>
          <li class="menu-item"><a href="/blog">Blog</a></li>
          <li class="menu-item"><a href="/contact">Contact</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="hero-section" id="hero" style="background-color: #2563eb;">
    <div class="container">
      <div class="hero-content">
        <h1 class="hero-title">Build Something Amazing</h1>
        <p class="hero-subtitle">A powerful, fast and fully customizable theme for modern businesses.</p>
        <div class="hero-buttons">
          <a href="/get-started" class="btn btn-primary">Get Started</a>
          <a href="/learn-more" class="btn btn-secondary">Learn More</a>
        </div>
      </div>
      <div class="hero-image">
        <img src="/assets/hero-image.png" alt="Hero illustration" width="600" height="400">
      </div>
    </div>
  </section>

  <!-- Features Section -->
  <section class="features-section" id="features">
    <div class="container">
      <h2 class="section-title">Why Choose Us</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon"><img src="/assets/icon-fast.svg" alt="Fast" width="48" height="48"></div>
          <h3>Lightning Fast</h3>
          <p>Optimized for performance with a perfect Lighthouse score out of the box.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><img src="/assets/icon-design.svg" alt="Design" width="48" height="48"></div>
          <h3>Beautiful Design</h3>
          <p>Professionally designed templates that look great on every device.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><img src="/assets/icon-support.svg" alt="Support" width="48" height="48"></div>
          <h3>Expert Support</h3>
          <p>Dedicated support team available 24/7 to help you succeed.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section class="testimonials-section" id="testimonials" style="background-color: #f8fafc;">
    <div class="container">
      <h2 class="section-title">What Our Clients Say</h2>
      <div class="testimonials-grid">
        <div class="testimonial-card">
          <blockquote>"This theme transformed our online presence. Sales increased by 40% in just 3 months."</blockquote>
          <cite>— Jane Smith, CEO of TechCorp</cite>
        </div>
        <div class="testimonial-card">
          <blockquote>"The best investment we made for our business. Incredibly fast and easy to customize."</blockquote>
          <cite>— John Doe, Founder of StartupXYZ</cite>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA Section -->
  <section class="cta-section" style="background-color: #1e40af;">
    <div class="container">
      <h2>Ready to Get Started?</h2>
      <p>Join over 1 million websites powered by this theme.</p>
      <a href="/pricing" class="btn btn-white">View Pricing</a>
    </div>
  </section>

  <!-- Footer -->
  <footer id="colophon" class="site-footer" role="contentinfo">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>Company</h4>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/careers">Careers</a></li>
            <li><a href="/press">Press</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Product</h4>
          <ul>
            <li><a href="/features">Features</a></li>
            <li><a href="/pricing">Pricing</a></li>
            <li><a href="/changelog">Changelog</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Support</h4>
          <ul>
            <li><a href="/docs">Documentation</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/status">Status</a></li>
          </ul>
        </div>
        <div class="footer-col footer-newsletter">
          <h4>Stay Updated</h4>
          <form class="newsletter-form">
            <input type="email" placeholder="Enter your email" required>
            <button type="submit" class="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 Company Name. All rights reserved.</p>
        <nav class="footer-nav">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
        </nav>
      </div>
    </div>
  </footer>

</body>
</html>`;

export const MOCK_CSS = `/* Astra Theme - Main Stylesheet */
:root {
  --color-primary: #2563eb;
  --color-primary-dark: #1e40af;
  --color-secondary: #64748b;
  --color-text: #1e293b;
  --color-text-muted: #64748b;
  --color-bg: #ffffff;
  --color-bg-muted: #f8fafc;
  --color-border: #e2e8f0;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-heading: 'Poppins', var(--font-sans);
  --radius: 8px;
  --shadow: 0 1px 3px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 25px rgba(0,0,0,0.15);
}

*, *::before, *::after { box-sizing: border-box; }
body { font-family: var(--font-sans); color: var(--color-text); line-height: 1.6; margin: 0; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }

/* Header */
.site-header { position: sticky; top: 0; background: white; border-bottom: 1px solid var(--color-border); z-index: 100; }
.site-header .container { display: flex; align-items: center; justify-content: space-between; padding-top: 16px; padding-bottom: 16px; }
.main-navigation .nav-menu { display: flex; list-style: none; gap: 32px; margin: 0; padding: 0; }
.nav-menu a { text-decoration: none; color: var(--color-text); font-weight: 500; }
.nav-menu a:hover { color: var(--color-primary); }

/* Hero */
.hero-section { padding: 96px 0; color: white; }
.hero-section .container { display: flex; align-items: center; gap: 64px; }
.hero-content { flex: 1; }
.hero-title { font-family: var(--font-heading); font-size: 60px; font-weight: 700; line-height: 1.1; margin: 0 0 24px; }
.hero-subtitle { font-size: 20px; opacity: 0.9; margin: 0 0 40px; }
.hero-buttons { display: flex; gap: 16px; }

/* Buttons */
.btn { display: inline-flex; align-items: center; padding: 12px 28px; border-radius: var(--radius); font-weight: 600; text-decoration: none; transition: all 0.2s; cursor: pointer; border: none; }
.btn-primary { background: var(--color-primary); color: white; }
.btn-primary:hover { background: var(--color-primary-dark); }
.btn-secondary { background: rgba(255,255,255,0.15); color: white; border: 2px solid rgba(255,255,255,0.4); }
.btn-secondary:hover { background: rgba(255,255,255,0.25); }
.btn-white { background: white; color: var(--color-primary); }

/* Features */
.features-section { padding: 96px 0; }
.section-title { font-family: var(--font-heading); font-size: 36px; font-weight: 700; text-align: center; margin-bottom: 64px; }
.features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
.feature-card { padding: 40px 32px; border-radius: var(--radius); border: 1px solid var(--color-border); }
.feature-card h3 { font-size: 20px; font-weight: 600; margin: 16px 0 12px; }

/* Testimonials */
.testimonials-section { padding: 96px 0; }
.testimonials-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px; }
.testimonial-card { background: white; padding: 40px; border-radius: var(--radius); box-shadow: var(--shadow); }
.testimonial-card blockquote { font-size: 18px; font-style: italic; margin: 0 0 16px; }
.testimonial-card cite { color: var(--color-text-muted); font-style: normal; }

/* CTA */
.cta-section { padding: 96px 0; color: white; text-align: center; }
.cta-section h2 { font-size: 40px; font-weight: 700; margin-bottom: 16px; }

/* Footer */
.site-footer { background: var(--color-text); color: rgba(255,255,255,0.7); padding: 64px 0 32px; }
.footer-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; margin-bottom: 48px; }
.footer-col h4 { color: white; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px; }
.footer-col ul { list-style: none; padding: 0; margin: 0; }
.footer-col li { margin-bottom: 8px; }
.footer-col a { color: rgba(255,255,255,0.6); text-decoration: none; }
.footer-col a:hover { color: white; }
.footer-bottom { border-top: 1px solid rgba(255,255,255,0.1); padding-top: 32px; display: flex; justify-content: space-between; align-items: center; }
.footer-nav { display: flex; gap: 24px; }
.footer-nav a { color: rgba(255,255,255,0.5); text-decoration: none; }

/* Newsletter */
.newsletter-form { display: flex; gap: 8px; }
.newsletter-form input { flex: 1; padding: 10px 16px; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.05); color: white; }

/* Responsive */
@media (max-width: 768px) {
  .hero-section .container { flex-direction: column; }
  .hero-title { font-size: 36px; }
  .features-grid { grid-template-columns: 1fr; }
  .testimonials-grid { grid-template-columns: 1fr; }
  .footer-grid { grid-template-columns: repeat(2, 1fr); }
}`;
