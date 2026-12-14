import React from "react";

interface RegistrationButtonProps {
  url: string;
  text?: string;
  className?: string;
}

export default function RegistrationButton({
  url,
  text = "Register Now",
  className = "",
}: RegistrationButtonProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`action bg-[#3BA55D] hover:bg-[#2d7a3f] ${className}`}
    >
      {text}
    </a>
  );
}
