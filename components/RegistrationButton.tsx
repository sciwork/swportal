import React from "react";

interface RegistrationButtonProps {
  url: string;
  text?: string;
  className?: string;
}

export default function RegistrationButton({
  url,
  text = "Register now",
  className = "",
}: RegistrationButtonProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`action bg-green-700 hover:bg-green-800 md:text-base ${className}`}
    >
      {text}
    </a>
  );
}
