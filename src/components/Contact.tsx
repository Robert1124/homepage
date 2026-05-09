import { MdArrowOutward, MdCopyright } from "react-icons/md";
import { FaGithub, FaInstagram, FaRegIdBadge } from "react-icons/fa6";
import "./styles/Contact.css";

const socialLinks = [
  { href: "https://github.com/Robert1124", label: "GitHub", icon: <FaGithub /> },
  {
    href: "https://www.instagram.com/robert.yw",
    label: "Instagram",
    icon: <FaInstagram />,
  },
  {
    href: "https://cv.robertw.me",
    label: "Academic / Career",
    icon: <FaRegIdBadge />,
  },
];

const Contact = () => {
  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4>Email</h4>
            <p>
              <a href="mailto:contact@robertw.me">contact@robertw.me</a>
            </p>
          </div>
          <div className="contact-box">
            <h4>Social</h4>
            {socialLinks.map((link) => (
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="contact-social"
                key={link.label}
              >
                <span className="contact-social-icon">{link.icon}</span>
                {link.label}
                <MdArrowOutward />
              </a>
            ))}
          </div>
          <div className="contact-box">
            <h2>
              <span>Yiwen Wu</span>
            </h2>
            <h5>
              <MdCopyright /> 2026
            </h5>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
