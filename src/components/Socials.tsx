import { Github, Instagram, Linkedin } from "lucide-react";

const profiles = [
  { label: "GitHub", href: "https://github.com/Uncleiked", icon: <Github /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/daniel-ikediashi-052952251/", icon: <Linkedin /> },
  { label: "X", href: "https://x.com/danyik3d", icon: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-7.3 8.4L23.3 22h-6.7l-5.2-6.9L5.3 22H2.1l7.8-8.9L1.7 2h6.9l4.8 6.3L18.9 2Zm-1.2 18h1.9L7.5 3.9H5.4L17.7 20Z" />
    </svg>
  ) },
  { label: "Instagram", href: "https://instagram.com/uncleiked", icon: <Instagram /> },
];

export default function Socials() {
  return (
    <div className="socials">
      {profiles.map(({ label, href, icon }) => (
        <a key={label} aria-label={label} title={label} target="_blank" rel="noreferrer" href={href}>{icon}</a>
      ))}
    </div>
  );
}
