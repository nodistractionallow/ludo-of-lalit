interface RulesModalProps {
  onClose: () => void;
}

export default function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-t-2xl px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-white">📜 Game Rules</h2>
            <p className="text-purple-200 text-sm">Ludo Of Lalit (LOL)</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-2xl font-bold leading-none"
          >
            ✕
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto p-6 space-y-4 text-sm text-gray-700">
          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">🎯 Objective</h3>
            <p>Be the first player to move all 4 of your tokens from the home base to the center of the board.</p>
          </section>

          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">🎲 Dice Rolling</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Click the dice on your turn to roll.</li>
              <li>Roll a <strong>6</strong> to bring a token out of home base.</li>
              <li>Rolling a <strong>6</strong> gives you an extra turn.</li>
              <li>Three consecutive 6s forfeits your turn.</li>
              <li><strong>100% fair random roll</strong> — no manipulation!</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">🏃 Moving Tokens</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Tokens move clockwise around the board.</li>
              <li>After a full loop, tokens enter their colored home stretch.</li>
              <li>You must roll the exact number to reach home.</li>
              <li>Glowing tokens are available to move — click them!</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">⭐ Safe Zones</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Squares marked with ★ are <strong>safe zones</strong>.</li>
              <li>Tokens on safe zones cannot be captured.</li>
              <li>The home stretch is always safe.</li>
              <li>Each player's starting square is also safe.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">🎯 Capturing</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>Land on an opponent's token to send it back to base!</li>
              <li>Capturing gives you an extra turn.</li>
              <li>A <strong>block</strong> (2 same-color tokens on one square) cannot be captured.</li>
              <li>Safe squares protect tokens from capture.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-gray-900 mb-2 text-base">🏠 Home Stretch</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li>The colored path leading to the center is the home stretch.</li>
              <li>Only your own tokens can use your home stretch.</li>
              <li>Tokens reaching the center are permanently home.</li>
              <li>Getting a token home gives you an extra turn!</li>
            </ul>
          </section>

          <section className="bg-green-50 rounded-xl p-4 border border-green-200">
            <h3 className="font-bold text-green-800 mb-2 text-base">✅ LOL Fair Play Guarantee</h3>
            <p className="text-green-700">
              Unlike other Ludo apps, <strong>Ludo Of Lalit (LOL)</strong> uses a purely random dice roll with
              zero manipulation. No suspense engineering, no intent to favor any player,
              no secret win/lose mechanisms. Every roll is genuinely random.
              <strong> What you roll is what you get.</strong>
            </p>
          </section>
        </div>

        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl hover:opacity-90 transition"
          >
            Got it! Let's Play 🎲
          </button>
        </div>
      </div>
    </div>
  );
}
