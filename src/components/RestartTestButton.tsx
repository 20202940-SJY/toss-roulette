export function RestartTestButton({ onRestart, label = "테스트 다시 시작하기" }: { onRestart: () => void; label?: string }) {
  return (
    <button type="button" onClick={onRestart}
      className="min-h-12 w-full cursor-pointer rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-app hover:bg-selection">
      {label}
    </button>
  );
}
