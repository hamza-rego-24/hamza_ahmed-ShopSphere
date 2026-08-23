import { useState, useEffect, useCallback } from "react";

const typeStyles = {
  success: {
    container: "bg-primary-container border-l-4 border-primary",
    icon: "check_circle",
    iconColor: "text-primary",
    titleColor: "text-on-primary-container",
  },
  error: {
    container: "bg-error-container border-l-4 border-error",
    icon: "error",
    iconColor: "text-error",
    titleColor: "text-on-error-container",
  },
  info: {
    container: "bg-surface-container-high border-l-4 border-primary",
    icon: "info",
    iconColor: "text-primary",
    titleColor: "text-on-surface",
  },
};

export default function Toast({
  id,
  message,
  type = "info",
  duration = 4000,
  onRemove,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const styles = typeStyles[type] || typeStyles.info;

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onRemove(id);
    }, 300);
  }, [id, onRemove]);

  useEffect(() => {
    // Trigger slide-in animation
    requestAnimationFrame(() => {
      setIsVisible(true);
    });

    // Auto-dismiss after duration
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, handleClose]);

  return (
    <div
      className={`
        flex items-start gap-3 w-full max-w-sm 
        rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.12)] 
        px-4 py-3 
        ${styles.container}
        transition-all duration-300 ease-in-out
        ${
          isExiting
            ? "opacity-0 translate-x-full scale-95"
            : isVisible
            ? "opacity-100 translate-x-0 scale-100"
            : "opacity-0 translate-x-full scale-95"
        }
      `}
      role="alert"
    >
      <span
        className={`material-symbols-outlined text-[22px] mt-0.5 flex-shrink-0 ${styles.iconColor}`}
      >
        {styles.icon}
      </span>
      <div className="flex-1 min-w-0">
        <p
          className={`font-body-md text-body-md font-medium ${styles.titleColor}`}
        >
          {message}
        </p>
      </div>
      <button
        onClick={handleClose}
        className={`flex-shrink-0 p-0.5 rounded-full hover:bg-black/10 transition-colors ${styles.titleColor}`}
        aria-label="Close"
      >
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  );
}

