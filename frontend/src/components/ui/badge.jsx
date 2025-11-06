import * as React from "react"

function Badge({ className = "", variant = "default", children, ...props }) {
  let baseClasses = "badge";
  
  // Add variant classes
  if (variant === "outline") {
    baseClasses += " badge-outline";
  } else if (variant === "secondary") {
    baseClasses += " badge-secondary";
  }
  
  const finalClassName = `${baseClasses} ${className}`.trim();
  
  return (
    <div className={finalClassName} {...props}>
      {children}
    </div>
  )
}

export { Badge }
