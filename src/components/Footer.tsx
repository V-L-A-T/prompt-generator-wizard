import { Heart } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="container mx-auto px-6 py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 dark:text-gray-400">
        <a
          href="https://www.linkedin.com/in/valentino-la-terra/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <Heart className="w-4 h-4 text-red-500 fill-current" />
          <span>by La Terra Valentino</span>
        </a>
        <span className="mt-2 sm:mt-0">V_1.1</span>
      </div>
    </footer>
  );
};