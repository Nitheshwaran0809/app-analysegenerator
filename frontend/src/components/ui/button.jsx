import * as React from "react"

const Button = React.forwardRef(({ className = "", variant = "default", size = "default", children, ...props }, ref) => {
  // Simple button styling without external dependencies
  let baseClasses = "btn";
  
  // Add variant classes
  if (variant === "outline") {
    baseClasses += " btn-outline";
  }
  
  // Add size classes
  if (size === "lg") {
    baseClasses += " btn-lg";
  } else if (size === "sm") {
    baseClasses += " btn-sm";
  }
  
  const finalClassName = `${baseClasses} ${className}`.trim();
  
  return (
    <button
      className={finalClassName}
      ref={ref}
      {...props}
    >
      {children}
    </button>
  )
})
Button.displayName = "Button"

export { Button }
