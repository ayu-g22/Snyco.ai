import './footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <nav className="footer-nav" aria-label="Footer">
          <div className="footer-nav-columns">
            <div className="footer-nav-column">
              <h3 className="footer-nav-heading">Product</h3>
              <ul className="footer-nav-list">
                <li><a href="#">Download</a></li>
                <li><a href="#">Product</a></li>
                <li><a href="#">Docs</a></li>
                <li><a href="#">Changelog</a></li>
              </ul>
            </div>
            <div className="footer-nav-column">
              <h3 className="footer-nav-heading">Resources</h3>
              <ul className="footer-nav-list">
                <li><a href="#">Blog</a></li>
                <li><a href="#">Pricing</a></li>
                <li><a href="#">Use Cases</a></li>
              </ul>
            </div>
          </div>
        </nav>
      </div>
      
      <div className="footer-hero" aria-hidden="true">
        Stealth
      </div>
    </footer>
  );
};

export default Footer;