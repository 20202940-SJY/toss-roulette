import { PrimaryButton } from "./PrimaryButton";

export function InteractionControls({
  spinning,
  ready,
}: {
  spinning: boolean;
  ready: boolean;
}) {
  return (
    <footer>
      <PrimaryButton
        type="submit"
        form="roulette-round"
        disabled={!ready}
      >
        {spinning ? "결과 확인 중" : "결과 확인하기"}
      </PrimaryButton>
    </footer>
  );
}
