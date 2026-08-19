export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-app-accent animate-spin shadow-skeuoGlow" />
    </div>
  )
}
