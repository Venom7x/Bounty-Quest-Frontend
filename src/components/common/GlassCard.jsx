export default function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <div className={`${hover ? 'glass-card-hover' : 'glass-card'} p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}